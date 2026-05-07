import type { CSSProperties } from 'react';

interface CharCounterProps {
  current: number;
  max: number;
}

const baseStyle: CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  border: 'var(--border)',
  borderRadius: 0,
  boxShadow: '3px 3px 0 var(--black)',
  fontFamily: 'var(--font-mono)',
  fontSize: 10,
  fontWeight: 700,
  letterSpacing: 0,
  lineHeight: 1,
  padding: '6px 8px',
  textTransform: 'uppercase',
};

export function CharCounter({ current, max }: CharCounterProps) {
  const ratio = max > 0 ? current / max : 0;
  const background = ratio > 1 ? 'var(--deep-orange)' : ratio >= 0.85 ? 'var(--orange)' : 'var(--white)';
  const color = ratio > 1 ? 'var(--white)' : 'var(--black)';

  return (
    <span aria-label={`${current} of ${max} characters`} style={{ ...baseStyle, background, color }}>
      {current} / {max}
    </span>
  );
}
