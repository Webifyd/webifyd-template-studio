'use client';

import type { CSSProperties } from 'react';
import type { KeyboardEvent } from 'react';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { generateCopyForPick } from '@/components/prompt/PromptBar';
import { useStudio } from '@/lib/state/studio-store';
import { getTemplate } from '@/templates/_registry';
import { PlatformPreview } from './PlatformPreview';
import type { Platform } from '@/lib/types';

const gridStyle: CSSProperties = {
  display: 'grid',
  gap: 24,
  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
};

const cardShellStyle: CSSProperties = {
  display: 'grid',
  gap: 12,
  justifyItems: 'center',
  minWidth: 0,
};

const cardHeaderStyle: CSSProperties = {
  alignItems: 'center',
  display: 'flex',
  gap: 12,
  justifyContent: 'space-between',
  width: 480,
};

const titleStyle: CSSProperties = {
  fontFamily: 'var(--font-mono)',
  fontSize: 12,
  fontWeight: 700,
  letterSpacing: 0,
  lineHeight: 1.2,
  margin: 0,
  textTransform: 'uppercase',
};

const actionsStyle: CSSProperties = {
  display: 'flex',
  gap: 8,
};

const emptyStyle: CSSProperties = {
  border: 'var(--border)',
  borderRadius: 0,
  boxShadow: 'var(--shadow-lg)',
  fontFamily: 'var(--font-mono)',
  fontSize: 12,
  fontWeight: 700,
  padding: 32,
  textTransform: 'uppercase',
};

const actionButtonStyle: CSSProperties = {
  fontFamily: 'var(--font-mono)',
  fontSize: 10,
  padding: '8px 10px',
};

function platformLabel(platform: Platform) {
  const labels: Record<Platform, string> = {
    instagram: 'Instagram',
    linkedin: 'LinkedIn',
    story: 'Story',
    twitter: 'Twitter',
  };

  return labels[platform];
}

export function PreviewGrid() {
  const picks = useStudio((state) => state.picks);
  const selected = useStudio((state) => state.selected);
  const prompt = useStudio((state) => state.prompt);
  const scenarioId = useStudio((state) => state.scenarioId);
  const isGenerating = useStudio((state) => state.isGenerating);
  const setSelected = useStudio((state) => state.setSelected);
  const setGenerating = useStudio((state) => state.setGenerating);
  const setSlotValues = useStudio((state) => state.setSlotValues);
  const [regenerating, setRegenerating] = useState<Platform | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!picks.length) {
    return <div style={emptyStyle}>Generate a set to preview platform templates.</div>;
  }

  return (
    <section aria-label="Template previews" style={gridStyle}>
      {error ? (
        <p aria-live="polite" role="alert" style={{ ...emptyStyle, gridColumn: '1 / -1' }}>
          {error}
        </p>
      ) : null}
      {picks.map((pick) => {
        const template = getTemplate(pick.templateId);
        const isSelected = selected === pick.platform;
        const selectPlatform = () => setSelected(pick.platform);
        const canRegenerate = prompt.trim().length > 0 && !isGenerating && !regenerating;
        const regenerate = async () => {
          if (!canRegenerate) return;

          setError(null);
          setRegenerating(pick.platform);
          setGenerating(true);

          try {
            await generateCopyForPick({
              pick,
              prompt,
              scenarioId,
              onValues: setSlotValues,
            });
          } catch (caught) {
            setError(caught instanceof Error ? caught.message : 'Regeneration failed.');
          } finally {
            setRegenerating(null);
            setGenerating(false);
          }
        };
        const handlePreviewKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            selectPlatform();
          }
        };

        return (
          <article key={pick.platform} style={cardShellStyle}>
            <div style={cardHeaderStyle}>
              <h2 style={titleStyle}>
                {platformLabel(pick.platform)}
                {template ? ` / ${template.meta.label}` : ''}
              </h2>
              <div style={actionsStyle}>
                <Button
                  aria-label={`Pick template for ${platformLabel(pick.platform)}`}
                  onClick={selectPlatform}
                  style={actionButtonStyle}
                  type="button"
                  variant={isSelected ? 'cyan' : 'ghost'}
                >
                  Pick template
                </Button>
                <Button
                  aria-label={`Regenerate ${platformLabel(pick.platform)}`}
                  disabled={!canRegenerate}
                  onClick={regenerate}
                  style={actionButtonStyle}
                  title={`Regenerate ${platformLabel(pick.platform)}`}
                  type="button"
                  variant="ghost"
                >
                  {regenerating === pick.platform ? 'Working' : 'Regenerate'}
                </Button>
                <Button
                  aria-label={`Download ${platformLabel(pick.platform)} PNG`}
                  disabled
                  style={actionButtonStyle}
                  title="Download arrives in the PNG export task"
                  type="button"
                  variant="ghost"
                >
                  Download
                </Button>
              </div>
            </div>
            <div
              aria-label={`Select ${platformLabel(pick.platform)} preview`}
              onClick={selectPlatform}
              onKeyDown={handlePreviewKeyDown}
              role="button"
              style={{
                background: 'transparent',
                border: 0,
                borderRadius: 0,
                boxShadow: isSelected ? '6px 6px 0 #0A0A0A' : 'none',
                cursor: 'pointer',
                padding: 0,
              }}
              tabIndex={0}
            >
              <PlatformPreview platform={pick.platform} templateId={pick.templateId} />
            </div>
          </article>
        );
      })}
    </section>
  );
}
