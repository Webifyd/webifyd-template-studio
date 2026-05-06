import type { TemplateMeta } from '@/lib/types';

export const meta: TemplateMeta = {
  id: 'linkedin-split-card',
  category: 'social',
  platform: 'linkedin',
  label: 'LinkedIn — Split Card',
  dimensions: { w: 1200, h: 627 },
  intent: ['announce', 'educate', 'celebrate'],
  density: 'medium',
  tags: ['split', 'card', 'professional'],
  compatibleScenarios: ['service-announcement', 'company-intro', 'case-study', 'hire-post'],
  slots: {
    tag: { type: 'text', label: 'Tag Badge', maxChars: 22 },
    headline: {
      type: 'richText',
      label: 'Headline',
      maxChars: 80,
      tone: 'display',
      hint: '<br> for line breaks · <em>serif italic</em> accent allowed',
    },
    body: { type: 'paragraph', label: 'Body', maxChars: 220 },
    tagline: {
      type: 'richText',
      label: 'Left Tagline',
      maxChars: 70,
      tone: 'serif-italic',
    },
    url: { type: 'text', label: 'URL', maxChars: 24, default: 'webifyd.com' },
  },
};

export default meta;
