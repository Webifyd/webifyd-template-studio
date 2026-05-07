import type { Scenario } from '@/lib/types';

export const scenario: Scenario = {
  id: 'tip-of-the-day',
  label: 'Tip of the Day',
  description: 'A practical, learnable fact about software, marketing, or running an agency.',
  icon: 'lightbulb',
  preferredTags: ['minimal', 'quote', 'stats', 'big-text'],
  voiceOverride: 'Lead with the actionable thing. One specific tip - no list of three.',
  examplePrompts: [
    'Your contact form is probably losing leads to autocomplete bugs',
    'Most slow Shopify stores are just one third-party script away from fast',
    'Stop using fonts you have not measured',
  ],
  platforms: ['instagram', 'linkedin', 'twitter', 'story'],
};
