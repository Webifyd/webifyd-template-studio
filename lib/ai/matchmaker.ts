import { z } from 'zod';
import { buildVoicePrompt } from '@/lib/ai/voice';
import type { Platform, TemplateMeta } from '@/lib/types';
import type { Usage } from '@/lib/ai/provider';
import { getScenario } from '@/scenarios/_registry';
import { allTemplates } from '@/templates/_registry';

const PLATFORMS = ['instagram', 'linkedin', 'twitter', 'story'] as const satisfies Platform[];

export const PickSchema = z.object({
  picks: z.array(
    z.object({
      platform: z.enum(PLATFORMS),
      templateId: z.string(),
      reasoning: z.string().max(200),
    }),
  ),
});

export type Pick = z.infer<typeof PickSchema>['picks'][number];

export function filterCandidates(
  metas: TemplateMeta[],
  platforms: Platform[],
  scenarioId: string,
): TemplateMeta[] {
  const requestedPlatforms = new Set(platforms);

  return metas.filter(
    (meta) =>
      meta.category === 'social' &&
      requestedPlatforms.has(meta.platform) &&
      (meta.compatibleScenarios.length === 0 || meta.compatibleScenarios.includes(scenarioId)),
  );
}

function metadataForModel(metas: TemplateMeta[]) {
  return metas.map((meta) => ({
    id: meta.id,
    platform: meta.platform,
    label: meta.label,
    intent: meta.intent,
    density: meta.density,
    tags: meta.tags,
    compatibleScenarios: meta.compatibleScenarios,
    slots: Object.entries(meta.slots).map(([id, slot]) => ({
      id,
      type: slot.type,
      label: slot.label,
    })),
  }));
}

function fallbackPick(platform: Platform, candidates: TemplateMeta[]): Pick {
  const fallback = candidates.find((candidate) => candidate.platform === platform);
  if (!fallback) {
    throw new Error(`No compatible templates for platform ${platform}`);
  }

  return {
    platform,
    templateId: fallback.id,
    reasoning: 'Fallback to first compatible template.',
  };
}

function validPickForPlatform(
  platform: Platform,
  picks: Pick[],
  candidates: TemplateMeta[],
): Pick | undefined {
  const validTemplateIds = new Set(
    candidates
      .filter((candidate) => candidate.platform === platform)
      .map((candidate) => candidate.id),
  );

  return picks.find(
    (pick) => pick.platform === platform && validTemplateIds.has(pick.templateId),
  );
}

export async function pickTemplates(input: {
  prompt: string;
  scenarioId: string;
  platforms: Platform[];
}): Promise<Pick[]> {
  const result = await pickTemplatesWithUsage(input);
  return result.picks;
}

export async function pickTemplatesWithUsage(input: {
  prompt: string;
  scenarioId: string;
  platforms: Platform[];
}): Promise<{ picks: Pick[]; usage: Usage }> {
  const requestedPlatforms = Array.from(new Set(input.platforms));
  const scenario = getScenario(input.scenarioId);
  const candidates = filterCandidates(
    allTemplates().map((template) => template.meta),
    requestedPlatforms,
    input.scenarioId,
  );
  const missingPlatforms = requestedPlatforms.filter(
    (platform) => !candidates.some((candidate) => candidate.platform === platform),
  );

  if (missingPlatforms.length > 0) {
    throw new Error(
      `No compatible templates for platform(s): ${missingPlatforms.join(', ')} ` +
        `scenario=${input.scenarioId}`,
    );
  }

  const system = `${buildVoicePrompt({ voiceOverride: scenario?.voiceOverride })}

You are choosing the best visual template for each requested platform.
Return exactly one pick for each requested platform. Only choose templateIds from the provided candidates.`;

  const prompt = JSON.stringify(
    {
      userPrompt: input.prompt,
      scenario: scenario
        ? {
            id: scenario.id,
            label: scenario.label,
            description: scenario.description,
            preferredTags: scenario.preferredTags,
          }
        : { id: input.scenarioId },
      requestedPlatforms,
      candidates: metadataForModel(candidates),
    },
    null,
    2,
  );

  const { generate } = await import('@/lib/ai/provider');
  const result = await generate({
    system,
    prompt,
    schema: PickSchema,
    cache: true,
  });

  return {
    picks: requestedPlatforms.map((platform) => {
      const validPick = validPickForPlatform(platform, result.object.picks, candidates);
      return validPick ?? fallbackPick(platform, candidates);
    }),
    usage: result.usage,
  };
}
