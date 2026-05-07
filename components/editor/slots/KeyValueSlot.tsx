'use client';

import type { KeyValueSlot as KeyValueSlotMeta } from '@/lib/types';
import { Input, InputLabel } from '@/components/ui/Input';
import { CharCounter } from '@/components/editor/CharCounter';
import type { CSSProperties, ReactNode } from 'react';

interface KeyValueSlotProps {
  id: string;
  slot: KeyValueSlotMeta;
  value: Array<{ label: string; value: string }> | undefined;
  warnings?: string[];
  onChange(value: Array<{ label: string; value: string }>): void;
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

const gridStyle: CSSProperties = {
  display: 'grid',
  gap: 12,
  gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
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

export function KeyValueSlot({ id, slot, value, warnings, onChange }: KeyValueSlotProps) {
  const pairs = Array.from({ length: slot.maxItems }, (_, index) => value?.[index] ?? { label: '', value: '' });

  return (
    <section style={fieldStyle}>
      <InputLabel>{slot.label}</InputLabel>
      {slot.hint ? <HintText>{slot.hint}</HintText> : null}
      <div style={stackStyle}>
        {pairs.map((pair, index) => {
          const labelId = `slot-${id}-${index}-label`;
          const valueId = `slot-${id}-${index}-value`;

          return (
            <div key={`${labelId}-${valueId}`} style={gridStyle}>
              <div>
                <InputLabel htmlFor={labelId}>
                  {slot.label} label {index + 1}
                </InputLabel>
                <Input
                  id={labelId}
                  value={pair.label}
                  onChange={(event) => {
                    const next = [...pairs];
                    next[index] = { ...pair, label: event.currentTarget.value };
                    onChange(next);
                  }}
                />
                <div style={counterRowStyle}>
                  <CharCounter current={pair.label.length} max={slot.labelMaxChars} />
                </div>
              </div>
              <div>
                <InputLabel htmlFor={valueId}>
                  {slot.label} value {index + 1}
                </InputLabel>
                <Input
                  id={valueId}
                  value={pair.value}
                  onChange={(event) => {
                    const next = [...pairs];
                    next[index] = { ...pair, value: event.currentTarget.value };
                    onChange(next);
                  }}
                />
                <div style={counterRowStyle}>
                  <CharCounter current={pair.value.length} max={slot.valueMaxChars} />
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <WarningText warnings={warnings} />
    </section>
  );
}
