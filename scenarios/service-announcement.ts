import type { Scenario } from '@/lib/types';

export const scenario: Scenario = {
  id: 'service-announcement',
  label: 'Service Announcement',
  description: 'Introduce or refresh a Webifyd service offering with a clear what + why.',
  icon: 'megaphone',
  preferredTags: ['hero', 'services', 'grid', 'split'],
  examplePrompts: [
    'Launching our new WhatsApp API integration package',
    'We now offer fixed-scope Google Ads audits',
    'New retainer tier: weekly site performance and uptime checks',
  ],
  platforms: ['instagram', 'linkedin', 'twitter', 'story'],
};
