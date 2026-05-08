'use client';

import type { CSSProperties } from 'react';
import { useEffect, useRef } from 'react';
import Image from 'next/image';
import { Button } from '@/components/ui/Button';
import { generateCopyForPick } from '@/components/prompt/PromptBar';
import { estimateUsd } from '@/lib/ai/cost';
import { useStudio } from '@/lib/state/studio-store';
import type { Pick as StudioPick } from '@/lib/state/studio-store';
import type { Platform } from '@/lib/types';
import { templatesForPlatform } from '@/templates/_registry';

interface TemplatePickerProps {
  platform: Platform;
  onClose: () => void;
  onError: (message: string | null) => void;
}

const overlayStyle: CSSProperties = {
  alignItems: 'center',
  background: 'rgba(10, 10, 10, 0.62)',
  display: 'flex',
  inset: 0,
  justifyContent: 'center',
  padding: 24,
  position: 'fixed',
  zIndex: 50,
};

const dialogStyle: CSSProperties = {
  background: 'var(--white)',
  border: 'var(--border)',
  borderRadius: 0,
  boxShadow: 'var(--shadow-lg)',
  display: 'grid',
  gap: 16,
  maxHeight: 'calc(100vh - 48px)',
  maxWidth: 1080,
  overflow: 'auto',
  padding: 20,
};

const headerStyle: CSSProperties = {
  alignItems: 'center',
  display: 'flex',
  gap: 16,
  justifyContent: 'space-between',
};

const titleStyle: CSSProperties = {
  fontFamily: 'var(--font-mono)',
  fontSize: 14,
  fontWeight: 700,
  letterSpacing: 0,
  lineHeight: 1.2,
  margin: 0,
  textTransform: 'uppercase',
};

const closeStyle: CSSProperties = {
  fontFamily: 'var(--font-mono)',
  fontSize: 10,
  padding: '8px 10px',
};

const gridStyle: CSSProperties = {
  display: 'grid',
  gap: 16,
  gridTemplateColumns: 'repeat(auto-fit, 320px)',
  justifyContent: 'center',
};

const templateButtonStyle: CSSProperties = {
  background: 'var(--white)',
  border: 'var(--border)',
  borderRadius: 0,
  boxShadow: 'var(--shadow)',
  cursor: 'pointer',
  display: 'grid',
  height: 320,
  overflow: 'hidden',
  padding: 0,
  width: 320,
};

const thumbnailStyle: CSSProperties = {
  display: 'block',
  height: 320,
  objectFit: 'cover',
  width: 320,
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

function replacePlatformPick(picks: StudioPick[], nextPick: StudioPick): StudioPick[] {
  return picks.map((pick) => (pick.platform === nextPick.platform ? nextPick : pick));
}

export function TemplatePicker({ platform, onClose, onError }: TemplatePickerProps) {
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);
  const picks = useStudio((state) => state.picks);
  const prompt = useStudio((state) => state.prompt);
  const scenarioId = useStudio((state) => state.scenarioId);
  const isGenerating = useStudio((state) => state.isGenerating);
  const setGenerating = useStudio((state) => state.setGenerating);
  const setSlotValues = useStudio((state) => state.setSlotValues);
  const addCost = useStudio((state) => state.addCost);
  const templates = templatesForPlatform(platform);
  const label = platformLabel(platform);
  const titleId = `template-picker-title-${platform}`;

  useEffect(() => {
    returnFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    dialogRef.current?.focus();

    return () => {
      returnFocusRef.current?.focus();
    };
  }, []);

  async function selectTemplate(templateId: string): Promise<void> {
    if (isGenerating) return;

    const currentPick = picks.find((pick) => pick.platform === platform);
    if (!currentPick) {
      onClose();
      return;
    }

    const nextPick: StudioPick = {
      ...currentPick,
      templateId,
      reasoning: 'Manual template override',
    };

    useStudio.setState({
      picks: replacePlatformPick(picks, nextPick),
      selected: platform,
    });
    onClose();

    if (!prompt.trim() || isGenerating) return;

    onError(null);
    setGenerating(true);
    try {
      await generateCopyForPick({
        pick: nextPick,
        prompt,
        scenarioId,
        onValues: setSlotValues,
        onUsage: (usage) => addCost(estimateUsd(usage)),
      });
    } catch (caught) {
      onError(caught instanceof Error ? caught.message : 'Regeneration failed.');
    } finally {
      setGenerating(false);
    }
  }

  return (
    <div style={overlayStyle}>
      <div
        aria-labelledby={titleId}
        aria-modal="true"
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            event.stopPropagation();
            onClose();
          }
        }}
        ref={dialogRef}
        role="dialog"
        style={dialogStyle}
        tabIndex={-1}
      >
        <div style={headerStyle}>
          <h2 id={titleId} style={titleStyle}>
            Pick {label} template
          </h2>
          <Button
            aria-label="Close template picker"
            onClick={onClose}
            style={closeStyle}
            type="button"
            variant="ghost"
          >
            Close
          </Button>
        </div>
        <div style={gridStyle}>
          {templates.map((template) => (
            <button
              aria-label={`${label} / ${template.meta.label}`}
              disabled={isGenerating}
              key={template.meta.id}
              onClick={() => {
                void selectTemplate(template.meta.id);
              }}
              style={{
                ...templateButtonStyle,
                cursor: isGenerating ? 'not-allowed' : templateButtonStyle.cursor,
              }}
              type="button"
            >
              <Image alt="" height={320} src={template.previewSrc} style={thumbnailStyle} width={320} />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
