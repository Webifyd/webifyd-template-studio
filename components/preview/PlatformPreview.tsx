'use client';

import type { CSSProperties } from 'react';
import { getTemplate } from '@/templates/_registry';
import { useStudio } from '@/lib/state/studio-store';
import type { Platform } from '@/lib/types';

interface PlatformPreviewProps {
  platform: Platform;
  templateId: string;
}

const cardW = 480;
const cardH = 480;

const previewCardStyle: CSSProperties = {
  width: cardW,
  height: cardH,
  background: 'var(--white)',
  border: 'var(--border)',
  borderRadius: 0,
  boxShadow: 'var(--shadow-lg)',
  overflow: 'hidden',
  position: 'relative',
};

const unknownStyle: CSSProperties = {
  alignItems: 'center',
  display: 'flex',
  fontFamily: 'var(--font-mono)',
  fontSize: 12,
  fontWeight: 700,
  height: '100%',
  justifyContent: 'center',
  padding: 24,
  textAlign: 'center',
  textTransform: 'uppercase',
};

export function PlatformPreview({ platform, templateId }: PlatformPreviewProps) {
  const template = getTemplate(templateId);
  const values = useStudio((state) => state.values[platform] ?? {});
  const colors = useStudio((state) => state.colors);

  if (!template) {
    return <div style={{ ...previewCardStyle, ...unknownStyle }}>Unknown template {templateId}</div>;
  }

  const { w, h } = template.meta.dimensions;
  const scale = Math.min(cardW / w, cardH / h);
  const offsetX = (cardW - w * scale) / 2;
  const offsetY = (cardH - h * scale) / 2;
  const Template = template.Template;

  return (
    <div
      style={{
        ...previewCardStyle,
        '--orange': colors.primary ?? 'var(--orange)',
        '--cyan': colors.accent ?? 'var(--cyan)',
      } as CSSProperties}
    >
      <div
        data-snapshot-target
        style={{
          height: h,
          left: offsetX,
          position: 'absolute',
          top: offsetY,
          transform: `scale(${scale})`,
          transformOrigin: 'top left',
          width: w,
        }}
      >
        <Template slots={values} />
      </div>
    </div>
  );
}
