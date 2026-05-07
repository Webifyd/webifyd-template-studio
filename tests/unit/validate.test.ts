import { describe, it, expect } from 'vitest';
import { validateSlots, formatRetryFeedback } from '@/lib/ai/validate';
import type { SlotMap } from '@/lib/types';

const slots: SlotMap = {
  headline: { type: 'richText', label: 'H', maxChars: 60 },
  body: { type: 'paragraph', label: 'B', maxChars: 100 },
  services: { type: 'list', label: 'S', minItems: 4, maxItems: 4, itemMaxChars: 28 },
  hero: { type: 'image', label: 'Hero', aspectRatio: '1:1', aiFillable: false },
};

describe('validateSlots', () => {
  it('passes a valid payload', () => {
    const r = validateSlots(slots, {
      headline: 'We Build <em>Things.</em>',
      body: 'Short and sharp.',
      services: ['One', 'Two', 'Three', 'Four'],
      hero: null,
    });
    expect(r.ok).toBe(true);
  });

  it('flags maxChars violation', () => {
    const r = validateSlots(slots, {
      headline: 'a'.repeat(61),
      body: 'x',
      services: ['1', '2', '3', '4'],
      hero: null,
    });
    expect(r.ok).toBe(false);
    expect(r.errors.headline?.[0]).toMatch(/maxChars/i);
  });

  it('flags banned word case-insensitively, word-boundary', () => {
    const r = validateSlots(slots, {
      headline: 'We Leverage things.',
      body: 'x',
      services: ['1', '2', '3', '4'],
      hero: null,
    });
    expect(r.errors.headline?.[0]).toMatch(/banned/i);
  });

  it('does NOT flag substring of banned in compound (e.g. "leveraged-cable")', () => {
    const r = validateSlots(slots, {
      headline: 'overleveraging',
      body: 'x',
      services: ['1', '2', '3', '4'],
      hero: null,
    });
    expect(r.errors.headline).toBeUndefined();
  });

  it('flags richText with disallowed tag', () => {
    const r = validateSlots(slots, {
      headline: 'We <b>build</b>.',
      body: 'x',
      services: ['1', '2', '3', '4'],
      hero: null,
    });
    expect(r.errors.headline?.[0]).toMatch(/tags/i);
  });

  it('flags wrong list count', () => {
    const r = validateSlots(slots, {
      headline: 'ok',
      body: 'x',
      services: ['1', '2', '3'],
      hero: null,
    });
    expect(r.errors.services?.[0]).toMatch(/4/);
  });

  it('flags image not null', () => {
    const r = validateSlots(slots, {
      headline: 'ok',
      body: 'x',
      services: ['1', '2', '3', '4'],
      hero: { src: 'x' },
    });
    expect(r.errors.hero?.[0]).toMatch(/null/i);
  });
});

describe('formatRetryFeedback', () => {
  it('produces a precise, slot-by-slot message', () => {
    const msg = formatRetryFeedback({
      headline: ['headline was 78 chars, must be ≤60'],
      services: ['must contain exactly 4 items, got 3'],
    });
    expect(msg).toContain('headline');
    expect(msg).toContain('services');
    expect(msg).toContain('78');
  });
});
