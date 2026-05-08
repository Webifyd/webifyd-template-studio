'use client';

import { useState } from 'react';
import type { CSSProperties } from 'react';
import { Button } from '@/components/ui/Button';
import { InputLabel, Textarea } from '@/components/ui/Input';
import { estimateUsd } from '@/lib/ai/cost';
import type { UsageForCost } from '@/lib/ai/cost';
import { useStudio } from '@/lib/state/studio-store';
import type { Pick as StudioPick } from '@/lib/state/studio-store';
import { appendHistory } from '@/lib/storage/local';
import type { Platform, SlotValue, SlotValues } from '@/lib/types';
import { allScenarios } from '@/scenarios/_registry';

const PLATFORMS: Platform[] = ['instagram', 'linkedin', 'twitter', 'story'];

const barStyle: CSSProperties = {
  alignItems: 'end',
  background: 'var(--orange)',
  borderBottom: '4px solid var(--black)',
  display: 'grid',
  gap: 16,
  gridTemplateColumns: 'minmax(280px, 1fr) 220px auto auto',
  padding: 20,
};

const fieldStyle: CSSProperties = {
  display: 'grid',
  gap: 6,
};

const selectStyle: CSSProperties = {
  background: 'var(--white)',
  border: 'var(--border)',
  borderRadius: 0,
  boxShadow: 'var(--shadow)',
  color: 'var(--black)',
  fontFamily: 'var(--font-mono)',
  fontSize: 14,
  height: 50,
  padding: '0 14px',
};

const platformGroupStyle: CSSProperties = {
  display: 'grid',
  gap: 6,
};

const chipsStyle: CSSProperties = {
  display: 'grid',
  gap: 8,
  gridTemplateColumns: 'repeat(2, minmax(96px, 1fr))',
};

const chipStyle: CSSProperties = {
  border: '2px solid var(--black)',
  borderRadius: 0,
  cursor: 'pointer',
  fontFamily: 'var(--font-mono)',
  fontSize: 10,
  fontWeight: 700,
  height: 26,
  letterSpacing: 0,
  textTransform: 'uppercase',
};

const errorStyle: CSSProperties = {
  color: 'var(--black)',
  fontFamily: 'var(--font-mono)',
  fontSize: 12,
  fontWeight: 700,
  gridColumn: '1 / -1',
  margin: 0,
};

function platformLabel(platform: Platform): string {
  const labels: Record<Platform, string> = {
    instagram: 'Instagram',
    linkedin: 'LinkedIn',
    story: 'Story',
    twitter: 'Twitter',
  };

  return labels[platform];
}

function isKeyValueArray(value: unknown): value is Array<{ label: string; value: string }> {
  return (
    Array.isArray(value) &&
    value.every(
      (item) =>
        typeof item === 'object' &&
        item !== null &&
        'label' in item &&
        'value' in item &&
        typeof item.label === 'string' &&
        typeof item.value === 'string',
    )
  );
}

function isImageValue(value: unknown): value is { src: string; alt?: string } {
  return (
    typeof value === 'object' &&
    value !== null &&
    'src' in value &&
    typeof value.src === 'string' &&
    (!('alt' in value) || typeof value.alt === 'string')
  );
}

function isSlotValue(value: unknown): value is SlotValue {
  return (
    value === null ||
    typeof value === 'string' ||
    (Array.isArray(value) && value.every((item) => typeof item === 'string')) ||
    isKeyValueArray(value) ||
    isImageValue(value)
  );
}

function isSlotValues(value: unknown): value is SlotValues {
  return (
    typeof value === 'object' &&
    value !== null &&
    !Array.isArray(value) &&
    Object.values(value).every(isSlotValue)
  );
}

function isPick(value: unknown): value is StudioPick {
  return (
    typeof value === 'object' &&
    value !== null &&
    'platform' in value &&
    PLATFORMS.includes(value.platform as Platform) &&
    'templateId' in value &&
    typeof value.templateId === 'string' &&
    'reasoning' in value &&
    typeof value.reasoning === 'string'
  );
}

function isUsageForCost(value: unknown): value is UsageForCost {
  return (
    typeof value === 'object' &&
    value !== null &&
    (!('inputTokens' in value) || typeof value.inputTokens === 'number') &&
    (!('outputTokens' in value) || typeof value.outputTokens === 'number') &&
    (!('cachedInputTokens' in value) || typeof value.cachedInputTokens === 'number')
  );
}

function isPickResponse(value: unknown): value is { picks: StudioPick[]; usage?: UsageForCost } {
  return (
    typeof value === 'object' &&
    value !== null &&
    'picks' in value &&
    Array.isArray(value.picks) &&
    value.picks.every(isPick) &&
    (!('usage' in value) || isUsageForCost(value.usage))
  );
}

export async function readCopyStream(
  response: Response,
  onValues: (values: SlotValues) => void,
  onUsage?: (usage: UsageForCost) => void,
): Promise<void> {
  if (!response.body) {
    throw new Error('Generation response did not include a stream.');
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() ?? '';

    for (const line of lines) {
      if (!line.trim()) continue;
      const parsed: unknown = JSON.parse(line);

      if (
        typeof parsed === 'object' &&
        parsed !== null &&
        'type' in parsed &&
        parsed.type === 'delta' &&
        'values' in parsed &&
        isSlotValues(parsed.values)
      ) {
        onValues(parsed.values);
      }

      if (
        typeof parsed === 'object' &&
        parsed !== null &&
        'type' in parsed &&
        parsed.type === 'error' &&
        'message' in parsed &&
        typeof parsed.message === 'string'
      ) {
        throw new Error(parsed.message);
      }

      if (
        typeof parsed === 'object' &&
        parsed !== null &&
        'type' in parsed &&
        parsed.type === 'done' &&
        'usage' in parsed &&
        isUsageForCost(parsed.usage)
      ) {
        onUsage?.(parsed.usage);
      }
    }
  }
}

export async function generateCopyForPick({
  pick,
  prompt,
  scenarioId,
  onValues,
  onUsage,
}: {
  pick: StudioPick;
  prompt: string;
  scenarioId: string;
  onValues: (platform: Platform, values: SlotValues) => void;
  onUsage?: (usage: UsageForCost) => void;
}): Promise<void> {
  const copyResponse = await fetch('/api/generate-copy', {
    body: JSON.stringify({ templateId: pick.templateId, prompt, scenarioId }),
    headers: { 'Content-Type': 'application/json' },
    method: 'POST',
  });

  if (!copyResponse.ok) {
    throw new Error(`Copy generation failed for ${platformLabel(pick.platform)}.`);
  }

  await readCopyStream(copyResponse, (values) => onValues(pick.platform, values), onUsage);
}

export function PromptBar() {
  const prompt = useStudio((state) => state.prompt);
  const scenarioId = useStudio((state) => state.scenarioId);
  const platforms = useStudio((state) => state.platforms);
  const isGenerating = useStudio((state) => state.isGenerating);
  const setPrompt = useStudio((state) => state.setPrompt);
  const setScenarioId = useStudio((state) => state.setScenarioId);
  const togglePlatform = useStudio((state) => state.togglePlatform);
  const setPicks = useStudio((state) => state.setPicks);
  const setGenerating = useStudio((state) => state.setGenerating);
  const setSlotValues = useStudio((state) => state.setSlotValues);
  const addCost = useStudio((state) => state.addCost);
  const [error, setError] = useState<string | null>(null);
  const scenarios = allScenarios();
  const canGenerate = prompt.trim().length > 0 && platforms.length > 0 && !isGenerating;

  async function generate() {
    if (!canGenerate) return;

    setError(null);
    setGenerating(true);

    try {
      const pickResponse = await fetch('/api/pick-template', {
        body: JSON.stringify({ prompt, scenarioId, platforms }),
        headers: { 'Content-Type': 'application/json' },
        method: 'POST',
      });

      if (!pickResponse.ok) {
        throw new Error('Template selection failed.');
      }

      const pickJson: unknown = await pickResponse.json();
      if (!isPickResponse(pickJson)) {
        throw new Error('Template selection returned an invalid response.');
      }

      setPicks(pickJson.picks);
      let generationCost = 0;
      const generatedValues: Record<Platform, SlotValues> = {
        instagram: {},
        linkedin: {},
        story: {},
        twitter: {},
      };

      if (pickJson.usage) {
        const usd = estimateUsd(pickJson.usage);
        generationCost += usd;
        addCost(usd);
      }

      await Promise.all(
        pickJson.picks.map((pick) =>
          generateCopyForPick({
            pick,
            prompt,
            scenarioId,
            onValues: (platform, values) => {
              generatedValues[platform] = values;
              setSlotValues(platform, values);
            },
            onUsage: (usage) => {
              const usd = estimateUsd(usage);
              generationCost += usd;
              addCost(usd);
            },
          }),
        ),
      );

      try {
        appendHistory({
          id: crypto.randomUUID(),
          createdAt: Date.now(),
          prompt,
          scenarioId,
          platforms: [...platforms],
          selections: pickJson.picks.map((pick) => ({ ...pick })),
          values: generatedValues,
          costUsd: generationCost,
        });
        window.dispatchEvent(new Event('webifyd:history-updated'));
      } catch (caught) {
        console.warn('Failed to save generation history.', caught);
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Generation failed.');
    } finally {
      setGenerating(false);
    }
  }

  return (
    <section aria-label="Generate templates" style={barStyle}>
      <div style={fieldStyle}>
        <InputLabel htmlFor="studio-prompt">Prompt</InputLabel>
        <Textarea
          id="studio-prompt"
          onChange={(event) => setPrompt(event.currentTarget.value)}
          placeholder="Launch our new conversion-focused website service"
          value={prompt}
        />
      </div>

      <div style={fieldStyle}>
        <InputLabel htmlFor="studio-scenario">Scenario</InputLabel>
        <select
          id="studio-scenario"
          onChange={(event) => setScenarioId(event.currentTarget.value)}
          style={selectStyle}
          value={scenarioId}
        >
          {scenarios.map((scenario) => (
            <option key={scenario.id} value={scenario.id}>
              {scenario.label}
            </option>
          ))}
        </select>
      </div>

      <div style={platformGroupStyle}>
        <InputLabel>Platforms</InputLabel>
        <div aria-label="Platforms" style={chipsStyle}>
          {PLATFORMS.map((platform) => {
            const active = platforms.includes(platform);

            return (
              <button
                aria-pressed={active}
                key={platform}
                onClick={() => togglePlatform(platform)}
                style={{
                  ...chipStyle,
                  background: active ? 'var(--black)' : 'var(--white)',
                  boxShadow: active ? '2px 2px 0 var(--black)' : 'none',
                  color: active ? 'var(--white)' : 'var(--black)',
                }}
                type="button"
              >
                {platformLabel(platform)}
              </button>
            );
          })}
        </div>
      </div>

      <Button disabled={!canGenerate} onClick={generate} type="button" variant="dark">
        {isGenerating ? 'Generating' : 'Generate'}
      </Button>

      {error ? (
        <p aria-live="polite" role="alert" style={errorStyle}>
          {error}
        </p>
      ) : null}
    </section>
  );
}
