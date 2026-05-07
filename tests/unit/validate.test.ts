import { describe, it, expect } from 'vitest';
import { validateSlots, formatRetryFeedback } from '@/lib/ai/validate';
import type { SlotMap, SlotValues } from '@/lib/types';

const slots: SlotMap = {
  headline: { type: 'richText', label: 'H', maxChars: 60 },
  body: { type: 'paragraph', label: 'B', maxChars: 100 },
  services: { type: 'list', label: 'S', minItems: 4, maxItems: 4, itemMaxChars: 28 },
  stats: { type: 'keyValue', label: 'Stats', minItems: 2, maxItems: 4, labelMaxChars: 12, valueMaxChars: 8 },
  hero: { type: 'image', label: 'Hero', aspectRatio: '1:1', aiFillable: false },
};

const validValues = {
  headline: 'We Build <em>Things.</em>',
  body: 'Short and sharp.',
  services: ['One', 'Two', 'Three', 'Four'],
  stats: [
    { label: 'CAC', value: '-38%' },
    { label: 'Speed', value: '2x' },
  ],
  hero: null,
};

describe('validateSlots', () => {
  it('passes a valid payload', () => {
    const r = validateSlots(slots, validValues);
    expect(r.ok).toBe(true);
  });

  it('flags maxChars violation', () => {
    const r = validateSlots(slots, {
      ...validValues,
      headline: 'a'.repeat(61),
    });
    expect(r.ok).toBe(false);
    expect(r.errors.headline?.[0]).toMatch(/maxChars/i);
  });

  it('flags banned word case-insensitively, word-boundary', () => {
    const r = validateSlots(slots, {
      ...validValues,
      headline: 'We Leverage things.',
    });
    expect(r.errors.headline?.[0]).toMatch(/banned/i);
  });

  it('does NOT flag substring of banned in compound (e.g. "leveraged-cable")', () => {
    const r = validateSlots(slots, {
      ...validValues,
      headline: 'overleveraging',
    });
    expect(r.errors.headline).toBeUndefined();
  });

  it('flags richText with disallowed tag', () => {
    const r = validateSlots(slots, {
      ...validValues,
      headline: 'We <b>build</b>.',
    });
    expect(r.errors.headline?.[0]).toMatch(/tags/i);
  });

  it('flags richText with attributes on allowed tags', () => {
    const r = validateSlots(slots, {
      ...validValues,
      headline: 'We <em data-x="1">build</em>.',
    });
    expect(r.errors.headline?.[0]).toMatch(/tags/i);
  });

  it('flags wrong list count', () => {
    const r = validateSlots(slots, {
      ...validValues,
      headline: 'ok',
      services: ['1', '2', '3'],
    });
    expect(r.errors.services?.[0]).toMatch(/4/);
  });

  it('flags list item char limits and banned words', () => {
    const r = validateSlots(slots, {
      ...validValues,
      services: ['One', 'Two', 'This service item is far too long', 'leverage'],
    });
    expect(r.errors.services).toEqual(expect.arrayContaining([
      expect.stringMatching(/chars/),
      expect.stringMatching(/banned/),
    ]));
  });

  it('flags keyValue count, shape, char limits, and banned words', () => {
    const invalidValues = {
      ...validValues,
      stats: [
        { label: 'This label is too long', value: '123456789' },
        { label: 'synergy', value: '2x' },
        { label: 'OK', value: 'leverage' },
        'not-a-key-value',
        { label: 'Extra', value: '1' },
      ],
    } as unknown as SlotValues;
    const r = validateSlots(slots, invalidValues);
    expect(r.errors.stats).toEqual(expect.arrayContaining([
      expect.stringMatching(/2-4/),
      expect.stringMatching(/label too long/),
      expect.stringMatching(/value too long/),
      expect.stringMatching(/banned/),
      expect.stringMatching(/label:string/),
    ]));
  });

  it('flags image not null', () => {
    const r = validateSlots(slots, {
      ...validValues,
      headline: 'ok',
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
