import { describe, it, expect } from 'vitest';
import type { TemplateMeta, Slot, Platform } from '@/lib/types';

describe('types module', () => {
  it('TemplateMeta accepts a minimal valid object', () => {
    const meta: TemplateMeta = {
      id: 'x',
      category: 'social',
      platform: 'instagram',
      label: 'X',
      dimensions: { w: 1080, h: 1080 },
      intent: ['awareness'],
      density: 'medium',
      tags: [],
      compatibleScenarios: [],
      slots: { tag: { type: 'text', label: 'Tag', maxChars: 24 } },
    };
    expect(meta.id).toBe('x');
  });

  it('Slot discriminates by type', () => {
    const s: Slot = { type: 'list', label: 'L', minItems: 1, maxItems: 4, itemMaxChars: 20 };
    if (s.type === 'list') expect(s.maxItems).toBe(4);
  });

  it('Platform is one of four', () => {
    const p: Platform[] = ['instagram', 'linkedin', 'twitter', 'story'];
    expect(p).toHaveLength(4);
  });
});
