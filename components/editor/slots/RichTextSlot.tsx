'use client';

import type { RichTextSlot as RichTextSlotMeta } from '@/lib/types';
import { InputLabel, Textarea } from '@/components/ui/Input';
import { CharCounter } from '@/components/editor/CharCounter';
import type { CSSProperties, ReactNode } from 'react';

interface RichTextSlotProps {
  id: string;
  slot: RichTextSlotMeta;
  value: string | undefined;
  warnings?: string[];
  onChange(value: string): void;
}

const fieldStyle: CSSProperties = {
  border: 'var(--border)',
  borderRadius: 0,
  boxShadow: 'var(--shadow)',
  display: 'grid',
  gap: 10,
  padding: 16,
};

const hintStyle: CSSProperties = {
  color: 'var(--black)',
  fontFamily: 'var(--font-mono)',
  fontSize: 11,
  lineHeight: 1.5,
  margin: 0,
};

const warningStyle: CSSProperties = {
  color: 'var(--deep-orange)',
  fontFamily: 'var(--font-mono)',
  fontSize: 12,
  fontWeight: 700,
  lineHeight: 1.5,
  margin: 0,
};

const counterRowStyle: CSSProperties = {
  display: 'flex',
  justifyContent: 'flex-end',
  marginTop: 8,
};

function HintText({ children }: { children: ReactNode }) {
  return <p style={hintStyle}>{children}</p>;
}

function WarningText({ warnings }: { warnings?: string[] }) {
  return warnings?.length ? (
    <p role="alert" style={warningStyle}>
      {warnings.join(' ')}
    </p>
  ) : null;
}

export function RichTextSlot({ id, slot, value, warnings, onChange }: RichTextSlotProps) {
  const currentValue = value ?? '';
  const inputId = `slot-${id}`;
  const formattingHint = slot.hint?.includes('<br>') || slot.hint?.includes('<em>') ? slot.hint : undefined;

  return (
    <section style={fieldStyle}>
      <InputLabel htmlFor={inputId}>{slot.label}</InputLabel>
      <Textarea id={inputId} value={currentValue} onChange={(event) => onChange(event.currentTarget.value)} />
      {formattingHint ? <HintText>{formattingHint}</HintText> : slot.hint ? <HintText>{slot.hint}</HintText> : null}
      <div style={counterRowStyle}>
        <CharCounter current={currentValue.length} max={slot.maxChars} />
      </div>
      <WarningText warnings={warnings} />
    </section>
  );
}
