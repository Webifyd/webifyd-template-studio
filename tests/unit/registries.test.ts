import { describe, it, expect } from 'vitest';
import { allTemplates, getTemplate, templatesForPlatform } from '@/templates/_registry';
import { allScenarios, getScenario } from '@/scenarios/_registry';

describe('template registry', () => {
  it('returns all four social templates after migration', () => {
    const ids = allTemplates().map((t) => t.meta.id).sort();
    expect(ids).toEqual([
      'instagram-services-grid',
      'linkedin-split-card',
      'story-vertical',
      'twitter-stats',
    ]);
  });

  it('looks up by id', () => {
    expect(getTemplate('instagram-services-grid')?.meta.platform).toBe('instagram');
    expect(getTemplate('does-not-exist')).toBeUndefined();
  });

  it('filters by platform', () => {
    expect(templatesForPlatform('linkedin').map((t) => t.meta.id)).toContain('linkedin-split-card');
  });
});

describe('scenario registry', () => {
  it('contains six MVP scenarios', () => {
    const ids = allScenarios().map((s) => s.id).sort();
    expect(ids).toEqual([
      'case-study',
      'company-intro',
      'hire-post',
      'hot-take',
      'service-announcement',
      'tip-of-the-day',
    ]);
  });

  it('looks up by id', () => {
    expect(getScenario('hot-take')?.label).toBe('Hot Take');
  });
});
