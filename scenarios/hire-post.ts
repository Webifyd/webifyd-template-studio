import type { Scenario } from '@/lib/types';

export const scenario: Scenario = {
  id: 'hire-post',
  label: 'Hire Post',
  description: 'Open role at Webifyd. Honest, specific, no fluff job posting.',
  icon: 'briefcase',
  preferredTags: ['split', 'card', 'professional'],
  voiceOverride: 'Be honest about what the job is. Skip "rockstar". Name the actual stack and the actual hours.',
  examplePrompts: [
    'Hiring a mid-level full-stack engineer in Dubai, on-site',
    'Looking for a contract Google Ads specialist for fintech accounts',
    'Open: junior backend role, 2+ yrs Node, async-friendly',
  ],
  platforms: ['linkedin', 'instagram', 'story'],
};
