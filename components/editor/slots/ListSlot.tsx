'use client';

import type { ListSlot as ListSlotMeta } from '@/lib/types';
import { Input, InputLabel } from '@/components/ui/Input';
import { CharCounter } from '@/components/editor/CharCounter';
import type { CSSProperties, ReactNode } from 'react';

interface ListSlotProps {
  id: string;
  slot: ListSlotMeta;
  value: string[] | undefined;
  warnings?: string[];
  onChange(value: string[]): void;
}

const fieldStyle: CSSProperties = {
  border: 'var(--border)',
  borderRadius: 0,
  boxShadow: 'var(--shadow)',
  display: 'grid',
  gap: 10,
  padding: 16,
};

const stackStyle: CSSProperties = {
  display: 'grid',
  gap: 12,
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

export function ListSlot({ id, slot, value, warnings, onChange }: ListSlotProps) {
  const items = Array.from({ length: slot.maxItems }, (_, index) => value?.[index] ?? '');

  return (
    <section style={fieldStyle}>
      <InputLabel>{slot.label}</InputLabel>
      {slot.hint ? <HintText>{slot.hint}</HintText> : null}
      <div style={stackStyle}>
        {items.map((item, index) => {
          const inputId = `slot-${id}-${index}`;

          return (
            <div key={inputId}>
              <InputLabel htmlFor={inputId}>
                {slot.label} item {index + 1}
              </InputLabel>
              <Input
                id={inputId}
                value={item}
                onChange={(event) => {
                  const next = [...items];
                  next[index] = event.currentTarget.value;
                  onChange(next);
                }}
              />
              <div style={counterRowStyle}>
                <CharCounter current={item.length} max={slot.itemMaxChars} />
              </div>
            </div>
          );
        })}
      </div>
      <WarningText warnings={warnings} />
    </section>
  );
}
