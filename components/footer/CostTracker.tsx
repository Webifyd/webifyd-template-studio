'use client';

import type { CSSProperties } from 'react';
import { useStudio } from '@/lib/state/studio-store';

const footerStyle: CSSProperties = {
  alignItems: 'center',
  background: 'var(--black)',
  borderTop: '4px solid var(--black)',
  color: 'var(--white)',
  display: 'flex',
  fontFamily: 'var(--font-mono)',
  fontSize: 12,
  fontWeight: 700,
  justifyContent: 'flex-end',
  letterSpacing: 0,
  minHeight: 44,
  padding: '10px 20px',
  textTransform: 'uppercase',
};

function formatUsd(value: number): string {
  return new Intl.NumberFormat('en-US', {
    currency: 'USD',
    maximumFractionDigits: 2,
    minimumFractionDigits: 2,
    style: 'currency',
  }).format(value);
}

export function CostTracker() {
  const costThisGen = useStudio((state) => state.costThisGen);
  const costToday = useStudio((state) => state.costToday);

  return (
    <footer aria-label="Generation cost" style={footerStyle}>
      {formatUsd(costThisGen)} this generation | {formatUsd(costToday)} today
    </footer>
  );
}
