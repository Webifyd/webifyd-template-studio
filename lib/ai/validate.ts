import type { KeyValueSlot, Slot, SlotMap, SlotValues } from '@/lib/types';
import { BANNED_WORDS } from '@/lib/ai/voice';
import { hasOnlyAllowedTags } from '@/lib/ai/sanitize';

export type SlotErrors = Record<string, string[]>;
export interface ValidationResult {
  ok: boolean;
  errors: SlotErrors;
}

const BANNED_RE = new RegExp(`\\b(${BANNED_WORDS.join('|')})\\b`, 'i');

function hasBannedWord(value: string): RegExpMatchArray | null {
  return value.match(BANNED_RE);
}

function isKeyValue(value: unknown): value is { label: string; value: string } {
  return (
    typeof value === 'object' &&
    value !== null &&
    'label' in value &&
    'value' in value &&
    typeof value.label === 'string' &&
    typeof value.value === 'string'
  );
}

function validateKeyValueItem(id: string, slot: KeyValueSlot, value: unknown, index: number): string[] {
  if (!isKeyValue(value)) return [`${id}[${index}] must be {label:string,value:string}`];

  const errs: string[] = [];
  if (value.label.length > slot.labelMaxChars) errs.push(`${id}[${index}].label too long`);
  if (value.value.length > slot.valueMaxChars) errs.push(`${id}[${index}].value too long`);
  if (hasBannedWord(value.label) || hasBannedWord(value.value)) {
    errs.push(`${id}[${index}] contains a banned word`);
  }
  return errs;
}

function validateOne(id: string, slot: Slot, value: unknown): string[] {
  const errs: string[] = [];

  switch (slot.type) {
    case 'text':
    case 'richText':
    case 'paragraph': {
      if (typeof value !== 'string') return [`${id} must be a string`];
      if (value.length > slot.maxChars) {
        errs.push(`${id} was ${value.length} chars, must be ≤${slot.maxChars} (maxChars)`);
      }
      const banned = hasBannedWord(value);
      if (banned) errs.push(`${id} contains banned word "${banned[0]}"`);
      if (slot.type === 'richText' && !hasOnlyAllowedTags(value)) {
        errs.push(`${id} richText may only contain <br> and <em> tags`);
      }
      break;
    }
    case 'list': {
      if (!Array.isArray(value)) return [`${id} must be an array of strings`];
      if (value.length < slot.minItems || value.length > slot.maxItems) {
        errs.push(`${id} must contain ${
          slot.minItems === slot.maxItems ? `exactly ${slot.minItems}` : `${slot.minItems}-${slot.maxItems}`
        } items, got ${value.length}`);
      }
      value.forEach((item, index) => {
        if (typeof item !== 'string') errs.push(`${id}[${index}] must be a string`);
        else if (item.length > slot.itemMaxChars) {
          errs.push(`${id}[${index}] was ${item.length} chars, must be ≤${slot.itemMaxChars}`);
        } else if (hasBannedWord(item)) {
          errs.push(`${id}[${index}] contains a banned word`);
        }
      });
      break;
    }
    case 'keyValue': {
      if (!Array.isArray(value)) return [`${id} must be an array of {label,value}`];
      if (value.length < slot.minItems || value.length > slot.maxItems) {
        errs.push(`${id} must contain ${slot.minItems}-${slot.maxItems} items, got ${value.length}`);
      }
      value.forEach((item, index) => {
        errs.push(...validateKeyValueItem(id, slot, item, index));
      });
      break;
    }
    case 'image': {
      if (value !== null) errs.push(`${id} must be null (AI does not fill images in MVP)`);
      break;
    }
  }
  return errs;
}

export function validateSlots(schema: SlotMap, values: SlotValues): ValidationResult {
  const errors: SlotErrors = {};
  for (const id in schema) {
    const slot = schema[id];
    if (!slot) continue;
    const value = values[id];
    const slotErrors = validateOne(id, slot, value);
    if (slotErrors.length) errors[id] = slotErrors;
  }
  return { ok: Object.keys(errors).length === 0, errors };
}

export function formatRetryFeedback(errors: SlotErrors): string {
  const lines = Object.entries(errors).map(([slot, messages]) => `- ${slot}: ${messages.join('; ')}`);
  return `Your previous output failed validation. Fix ALL of the following and return the full slots object again:\n${lines.join('\n')}`;
}
