import type { Scenario } from '@/lib/types';

export const scenario: Scenario = {
  id: 'company-intro',
  label: 'Company Intro',
  description: 'Who Webifyd is, what we do, who we do it for. Short. Direct.',
  icon: 'building',
  preferredTags: ['hero', 'services', 'grid', 'split'],
  examplePrompts: [
    'We build the internet bits your business needs',
    'Dubai-based engineering studio. Software, ads, automation.',
    'A small team that ships, not pitches',
  ],
  platforms: ['instagram', 'linkedin', 'twitter', 'story'],
};
