import { describe, expect, it } from 'vitest';
import { filterCandidates } from '@/lib/ai/matchmaker';
import type { TemplateMeta } from '@/lib/types';

const baseMeta: TemplateMeta = {
  id: 'base',
  category: 'social',
  platform: 'instagram',
  label: 'Base',
  dimensions: { w: 1080, h: 1080 },
  intent: ['awareness'],
  density: 'medium',
  tags: [],
  compatibleScenarios: ['service-announcement'],
  slots: {},
};

function meta(
  id: string,
  overrides: Partial<TemplateMeta> = {},
): TemplateMeta {
  return {
    ...baseMeta,
    id,
    ...overrides,
  };
}

describe('filterCandidates', () => {
  it('keeps only templates for requested platforms', () => {
    const metas = [
      meta('instagram-template', { platform: 'instagram' }),
      meta('linkedin-template', { platform: 'linkedin' }),
      meta('twitter-template', { platform: 'twitter' }),
    ];

    expect(
      filterCandidates(metas, ['instagram', 'linkedin'], 'service-announcement').map(
        (candidate) => candidate.id,
      ),
    ).toEqual(['instagram-template', 'linkedin-template']);
  });

  it('treats empty compatibleScenarios as matching any scenario', () => {
    const metas = [
      meta('specific-match', { compatibleScenarios: ['hot-take'] }),
      meta('any-scenario', { compatibleScenarios: [] }),
      meta('specific-miss', { compatibleScenarios: ['case-study'] }),
    ];

    expect(filterCandidates(metas, ['instagram'], 'hot-take').map((candidate) => candidate.id)).toEqual([
      'specific-match',
      'any-scenario',
    ]);
  });

  it('keeps only social category templates', () => {
    const metas = [
      meta('social-template', { category: 'social' }),
      meta('email-template', { category: 'email' }),
      meta('youtube-template', { category: 'youtube' }),
    ];

    expect(filterCandidates(metas, ['instagram'], 'service-announcement').map((candidate) => candidate.id)).toEqual([
      'social-template',
    ]);
  });
});
