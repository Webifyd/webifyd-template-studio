import type { TemplateMeta } from '@/lib/types';

export const meta: TemplateMeta = {
  id: 'twitter-stats',
  category: 'social',
  platform: 'twitter',
  label: 'Twitter — Black Panel + Stats',
  dimensions: { w: 1600, h: 900 },
  intent: ['announce', 'educate', 'convert'],
  density: 'high',
  tags: ['stats', 'dark', 'split'],
  compatibleScenarios: ['hot-take', 'tip-of-the-day', 'case-study', 'service-announcement'],
  slots: {
    tag: { type: 'text', label: 'Tag Badge', maxChars: 22 },
    headline: {
      type: 'richText',
      label: 'Headline',
      maxChars: 90,
      tone: 'display',
      hint: '<br> for line breaks · <em>serif italic</em> accent allowed',
    },
    body: { type: 'paragraph', label: 'Body', maxChars: 200 },
    stats: {
      type: 'keyValue',
      label: 'Stats',
      minItems: 2,
      maxItems: 4,
      labelMaxChars: 24,
      valueMaxChars: 12,
    },
    url: { type: 'text', label: 'URL', maxChars: 24, default: 'webifyd.com' },
  },
};

export default meta;
