import type { TemplateMeta } from '@/lib/types';

export const meta: TemplateMeta = {
  id: 'instagram-services-grid',
  category: 'social',
  platform: 'instagram',
  label: 'Instagram — Services Grid',
  dimensions: { w: 1080, h: 1080 },
  intent: ['awareness', 'announce'],
  density: 'medium',
  tags: ['hero', 'services', 'grid'],
  compatibleScenarios: ['service-announcement', 'company-intro', 'tip-of-the-day'],
  slots: {
    tag: { type: 'text', label: 'Tag Badge', maxChars: 24 },
    headline: {
      type: 'richText',
      label: 'Headline',
      maxChars: 60,
      tone: 'display',
      hint: '<br> for line breaks · <em>italic serif</em> for accent words',
    },
    services: {
      type: 'list',
      label: 'Services',
      minItems: 4,
      maxItems: 4,
      itemMaxChars: 28,
    },
    tagline: {
      type: 'richText',
      label: 'Tagline',
      maxChars: 90,
      tone: 'serif-italic',
    },
    url: { type: 'text', label: 'URL', maxChars: 24, default: 'webifyd.com' },
  },
};

export default meta;
