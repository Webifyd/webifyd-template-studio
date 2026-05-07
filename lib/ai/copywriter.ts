import 'server-only';

import { z } from 'zod';
import { generate } from '@/lib/ai/provider';
import { formatRetryFeedback, validateSlots } from '@/lib/ai/validate';
import { buildVoicePrompt } from '@/lib/ai/voice';
import type { KeyValueSlot, Slot, SlotMap, SlotValue, SlotValues } from '@/lib/types';
import { getScenario } from '@/scenarios/_registry';
import { getTemplate } from '@/templates/_registry';

export interface CopywriterInput {
  templateId: string;
  prompt: string;
  scenarioId: string;
}

export interface CopywriterResult {
  values: SlotValues;
  warnings: Record<string, string[]>;
}

type SlotSchema = z.ZodType<SlotValue>;
type CopySchema = z.ZodObject<Record<string, SlotSchema>>;

function slotToZod(slot: Slot): SlotSchema {
  switch (slot.type) {
    case 'text':
    case 'paragraph':
    case 'richText':
      return z.string().max(slot.maxChars);
    case 'list':
      return z.array(z.string().max(slot.itemMaxChars)).min(slot.minItems).max(slot.maxItems);
    case 'keyValue':
      return z
        .array(
          z.object({
            label: z.string().max(slot.labelMaxChars),
            value: z.string().max(slot.valueMaxChars),
          }),
        )
        .min(slot.minItems)
        .max(slot.maxItems);
    case 'image':
      return z.null();
  }
}

function buildSchema(slots: SlotMap): CopySchema {
  const shape: Record<string, SlotSchema> = {};

  for (const [slotId, slot] of Object.entries(slots)) {
    shape[slotId] = slotToZod(slot);
  }

  return z.object(shape);
}

function itemRange(slot: { minItems: number; maxItems: number }): string {
  return slot.minItems === slot.maxItems
    ? `exactly ${slot.minItems} items`
    : `${slot.minItems}-${slot.maxItems} items`;
}

function describeKeyValue(slot: KeyValueSlot): string {
  return [
    `${itemRange(slot)}`,
    `label <= ${slot.labelMaxChars} chars`,
    `value <= ${slot.valueMaxChars} chars`,
  ].join(', ');
}

function describeConstraints(slots: SlotMap): string {
  return Object.entries(slots)
    .map(([slotId, slot]) => {
      const hint = slot.hint ? ` Hint: ${slot.hint}` : '';

      switch (slot.type) {
        case 'text':
          return `- ${slotId} (${slot.label}): text, plain string, <= ${slot.maxChars} chars.${hint}`;
        case 'paragraph':
          return `- ${slotId} (${slot.label}): paragraph, plain string, <= ${slot.maxChars} chars.${hint}`;
        case 'richText': {
          const tone = slot.tone ? ` tone=${slot.tone},` : '';
          return `- ${slotId} (${slot.label}): richText,${tone} <= ${slot.maxChars} chars, only <br> and <em> tags.${hint}`;
        }
        case 'list':
          return `- ${slotId} (${slot.label}): list, ${itemRange(slot)}, each item <= ${slot.itemMaxChars} chars.${hint}`;
        case 'keyValue':
          return `- ${slotId} (${slot.label}): keyValue, ${describeKeyValue(slot)}.${hint}`;
        case 'image':
          return `- ${slotId} (${slot.label}): image, return null. aspectRatio=${slot.aspectRatio}, aiFillable=${slot.aiFillable}.${hint}`;
      }
    })
    .join('\n');
}

function buildUserPrompt(input: CopywriterInput, slots: SlotMap): string {
  const scenario = getScenario(input.scenarioId);

  return JSON.stringify(
    {
      userPrompt: input.prompt,
      scenario: scenario
        ? {
            id: scenario.id,
            label: scenario.label,
            description: scenario.description,
          }
        : { id: input.scenarioId },
      slotConstraints: describeConstraints(slots),
    },
    null,
    2,
  );
}

function buildSystemPrompt(input: CopywriterInput, slots: SlotMap): string {
  const scenario = getScenario(input.scenarioId);

  return `${buildVoicePrompt({ voiceOverride: scenario?.voiceOverride })}

You are writing copy for a single visual template.
Return a complete object with exactly the requested slot ids.
Every value must satisfy the slot constraints below.
Do not include commentary or keys outside the schema.

Slot constraints:
${describeConstraints(slots)}`;
}

function getTemplateSlots(templateId: string): SlotMap {
  const template = getTemplate(templateId);

  if (!template) {
    throw new Error(`Unknown templateId: ${templateId}`);
  }

  return template.meta.slots;
}

function formatGenerationError(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

export async function generateCopy(input: CopywriterInput): Promise<CopywriterResult> {
  const slots = getTemplateSlots(input.templateId);
  const schema = buildSchema(slots);
  const system = buildSystemPrompt(input, slots);
  const baseUser = buildUserPrompt(input, slots);

  let first: { object: SlotValues };

  try {
    first = await generate({
      system,
      prompt: baseUser,
      schema,
      cache: true,
    });
  } catch (error) {
    const retry = await generate({
      system,
      prompt: `${baseUser}\n\nYour previous output could not be parsed against the required schema. Fix the JSON object and satisfy every slot constraint.\nSchema error: ${formatGenerationError(error)}`,
      schema,
      cache: true,
    });
    const retryValidation = validateSlots(slots, retry.object);

    return {
      values: retry.object,
      warnings: retryValidation.ok ? {} : retryValidation.errors,
    };
  }

  const firstValidation = validateSlots(slots, first.object);

  if (firstValidation.ok) {
    return { values: first.object, warnings: {} };
  }

  const retry = await generate({
    system,
    prompt: `${baseUser}\n\n${formatRetryFeedback(firstValidation.errors)}`,
    schema,
    cache: true,
  });
  const retryValidation = validateSlots(slots, retry.object);

  return {
    values: retry.object,
    warnings: retryValidation.ok ? {} : retryValidation.errors,
  };
}

export function streamCopy(input: CopywriterInput) {
  const slots = getTemplateSlots(input.templateId);
  const schema = buildSchema(slots);

  return generate({
    system: buildSystemPrompt(input, slots),
    prompt: buildUserPrompt(input, slots),
    schema,
    cache: true,
    stream: true,
  });
}
