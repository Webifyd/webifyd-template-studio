import type { Scenario } from '@/lib/types';

export const scenario: Scenario = {
  id: 'case-study',
  label: 'Case Study',
  description: 'Concrete client outcome. Numbers when we have them, plain prose when we do not.',
  icon: 'chart',
  preferredTags: ['stats', 'split', 'professional', 'card'],
  voiceOverride: 'Numbers first. Then context. Never hide the trade-off if there was one.',
  examplePrompts: [
    'Cut a Dubai retailer\'s Google Ads CAC by 38% in six weeks',
    'Migrated a 12-year-old CMS to Next.js without breaking SEO',
    'Built a WhatsApp lead funnel that handles 800 conversations/day',
  ],
  platforms: ['linkedin', 'twitter', 'instagram'],
};
