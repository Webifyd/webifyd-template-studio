import type { TemplateMeta } from '@/lib/types';

export const meta: TemplateMeta = {
  id: 'story-vertical',
  category: 'social',
  platform: 'story',
  label: 'Story — Vertical Stack',
  dimensions: { w: 1080, h: 1920 },
  intent: ['announce', 'celebrate', 'awareness'],
  density: 'medium',
  tags: ['vertical', 'story', 'stacked'],
  compatibleScenarios: ['service-announcement', 'hire-post', 'tip-of-the-day', 'company-intro'],
  slots: {
    tag: { type: 'text', label: 'Tag Badge', maxChars: 22 },
    headline: {
      type: 'richText',
      label: 'Headline',
      maxChars: 80,
      tone: 'display',
      hint: '<br> for line breaks · <em>serif italic</em> accent allowed',
    },
    subhead: {
      type: 'richText',
      label: 'Sub-headline',
      maxChars: 90,
      tone: 'serif-italic',
      hint: '<br> for line breaks · <em>serif italic</em> accent allowed',
    },
    bullets: {
      type: 'list',
      label: 'Bullets',
      minItems: 2,
      maxItems: 4,
      itemMaxChars: 40,
    },
    url: { type: 'text', label: 'URL', maxChars: 24, default: 'webifyd.com' },
  },
};

export default meta;
