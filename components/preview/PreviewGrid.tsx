'use client';

import type { CSSProperties } from 'react';
import type { KeyboardEvent } from 'react';
import { useRef, useState } from 'react';
import { TemplatePicker } from '@/components/library/TemplatePicker';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { generateCopyForPick } from '@/components/prompt/PromptBar';
import { estimateUsd } from '@/lib/ai/cost';
import { useStudio } from '@/lib/state/studio-store';
import { snapshotPlatform } from '@/lib/render/snapshot';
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

const gridHeaderStyle: CSSProperties = {
  alignItems: 'center',
  display: 'flex',
  gap: 12,
  gridColumn: '1 / -1',
  justifyContent: 'flex-end',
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

const hiddenMirrorStyle: CSSProperties = {
  left: -10000,
  position: 'absolute',
  top: 0,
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
  const values = useStudio((state) => state.values);
  const colors = useStudio((state) => state.colors);
  const setSelected = useStudio((state) => state.setSelected);
  const setGenerating = useStudio((state) => state.setGenerating);
  const setSlotValues = useStudio((state) => state.setSlotValues);
  const addCost = useStudio((state) => state.addCost);
  const [pickerPlatform, setPickerPlatform] = useState<Platform | null>(null);
  const [regenerating, setRegenerating] = useState<Platform | null>(null);
  const [downloading, setDownloading] = useState<Platform | null>(null);
  const [error, setError] = useState<string | null>(null);
  const snapshotRefs = useRef<Partial<Record<Platform, HTMLDivElement | null>>>({});
  const isBusy = isGenerating || Boolean(regenerating);

  if (!picks.length) {
    return <div style={emptyStyle}>Generate a set to preview platform templates.</div>;
  }

  return (
    <section aria-label="Template previews" style={gridStyle}>
      <div style={gridHeaderStyle}>
        <Button disabled style={actionButtonStyle} type="button" variant="ghost">
          Export All - ZIP
        </Button>
        <Badge variant="black">Phase 2</Badge>
      </div>
      {error ? (
        <p aria-live="polite" role="alert" style={{ ...emptyStyle, gridColumn: '1 / -1' }}>
          {error}
        </p>
      ) : null}
      {picks.map((pick) => {
        const template = getTemplate(pick.templateId);
        const isSelected = selected === pick.platform;
        const selectPlatform = () => setSelected(pick.platform);
        const openTemplatePicker = () => {
          if (isBusy) return;

          setSelected(pick.platform);
          setPickerPlatform(pick.platform);
        };
        const canRegenerate = prompt.trim().length > 0 && !isGenerating && !regenerating;
        const canDownload = Boolean(template) && !downloading;
        const colorVars = {
          '--orange': colors.primary ?? 'var(--orange)',
          '--cyan': colors.accent ?? 'var(--cyan)',
        } as CSSProperties;
        const download = async () => {
          const target = snapshotRefs.current[pick.platform];
          if (!target || !canDownload) return;

          setError(null);
          setDownloading(pick.platform);

          try {
            await snapshotPlatform(target, pick.platform, `${pick.platform}-${pick.templateId}`);
          } catch (caught) {
            setError(caught instanceof Error ? caught.message : 'Download failed.');
          } finally {
            setDownloading(null);
          }
        };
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
              onUsage: (usage) => addCost(estimateUsd(usage)),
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
                  disabled={isBusy}
                  onClick={openTemplatePicker}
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
                  disabled={!canDownload}
                  onClick={download}
                  style={actionButtonStyle}
                  title={`Download ${platformLabel(pick.platform)} PNG`}
                  type="button"
                  variant="ghost"
                >
                  {downloading === pick.platform ? 'Saving' : 'Download'}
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
            {template ? (
              <div
                aria-hidden="true"
                ref={(node) => {
                  snapshotRefs.current[pick.platform] = node;
                }}
                style={{
                  ...hiddenMirrorStyle,
                  ...colorVars,
                  height: template.meta.dimensions.h,
                  width: template.meta.dimensions.w,
                }}
                data-snapshot-target
              >
                <template.Template slots={values[pick.platform] ?? {}} />
              </div>
            ) : null}
          </article>
        );
      })}
      {pickerPlatform ? (
        <TemplatePicker
          onClose={() => setPickerPlatform(null)}
          onError={setError}
          platform={pickerPlatform}
        />
      ) : null}
    </section>
  );
}
