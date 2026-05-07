import type { Scenario } from '@/lib/types';

export const scenario: Scenario = {
  id: 'hot-take',
  label: 'Hot Take',
  description: 'Provocative opinion on industry, tech, or business. Short, sharp, polarizing.',
  icon: 'flame',
  preferredTags: ['minimal', 'quote', 'big-text', 'dark', 'stats'],
  voiceOverride: 'Be sharper than usual. Pick a side. No hedging. One clear claim per post.',
  examplePrompts: [
    'Most "AI-powered" SaaS is just GPT calls with a markup',
    'CRMs in the GCC are sold to companies that should be using a spreadsheet',
    'Your Google Ads agency is losing 40% of your budget to lazy match types',
  ],
  platforms: ['instagram', 'linkedin', 'twitter'],
};
