'use client';

import { useEffect, useRef, useState } from 'react';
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

export function resolveImageRead(
  readId: number,
  activeReadId: number,
  result: string | ArrayBuffer | null,
  alt: string,
): ImageValue | null {
  if (readId !== activeReadId || typeof result !== 'string') {
    return null;
  }

  return { src: result, alt };
}

export function ImageSlot({ id, slot, value, warnings, onChange }: ImageSlotProps) {
  const fileInputId = `slot-${id}-file`;
  const altInputId = `slot-${id}-alt`;
  const latestAltRef = useRef(value?.alt ?? '');
  const activeReadIdRef = useRef(0);
  const [draftAlt, setDraftAlt] = useState(value?.alt ?? '');

  useEffect(() => {
    if (value) {
      const nextAlt = value.alt ?? '';
      latestAltRef.current = nextAlt;
      setDraftAlt(nextAlt);
    }
  }, [value]);

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];

    if (!file) {
      activeReadIdRef.current += 1;
      onChange(null);
      return;
    }

    const readId = activeReadIdRef.current + 1;
    activeReadIdRef.current = readId;
    const reader = new FileReader();
    reader.onload = () => {
      const nextValue = resolveImageRead(
        readId,
        activeReadIdRef.current,
        reader.result,
        latestAltRef.current,
      );

      if (nextValue) {
        onChange(nextValue);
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
            value={draftAlt}
            onChange={(event) => {
              const nextAlt = event.currentTarget.value;
              latestAltRef.current = nextAlt;
              setDraftAlt(nextAlt);
              if (value) {
                onChange({ ...value, alt: nextAlt });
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
