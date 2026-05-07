'use client';

import { useEffect, useRef } from 'react';
import type { ChangeEvent } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import type { ImageSlot as ImageSlotMeta } from '@/lib/types';
import { Input, InputLabel } from '@/components/ui/Input';

interface ImageValue {
  src: string;
  alt?: string;
}

interface ImageSlotProps {
  id: string;
  slot: ImageSlotMeta;
  value: ImageValue | null | undefined;
  warnings?: string[];
  onChange(value: ImageValue | null): void;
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

export function ImageSlot({ id, slot, value, warnings, onChange }: ImageSlotProps) {
  const fileInputId = `slot-${id}-file`;
  const altInputId = `slot-${id}-alt`;
  const latestAltRef = useRef(value?.alt ?? '');

  useEffect(() => {
    latestAltRef.current = value?.alt ?? '';
  }, [value?.alt]);

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];

    if (!file) {
      onChange(null);
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onChange({ src: reader.result, alt: latestAltRef.current });
      }
    };
    reader.readAsDataURL(file);
  }

  return (
    <section style={fieldStyle}>
      <InputLabel htmlFor={fileInputId}>{slot.label}</InputLabel>
      <div style={stackStyle}>
        <Input id={fileInputId} type="file" accept="image/*" onChange={handleFileChange} />
        <div>
          <InputLabel htmlFor={altInputId}>{slot.label} alt text</InputLabel>
          <Input
            id={altInputId}
            value={value?.alt ?? ''}
            onChange={(event) => {
              latestAltRef.current = event.currentTarget.value;
              if (value) {
                onChange({ ...value, alt: event.currentTarget.value });
              }
            }}
          />
        </div>
      </div>
      {slot.hint ? <HintText>{slot.hint}</HintText> : null}
      <WarningText warnings={warnings} />
    </section>
  );
}
