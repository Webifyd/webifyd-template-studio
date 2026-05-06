import type { SlotValues } from '@/lib/types';

const samples: Record<string, SlotValues> = {
  'instagram-services-grid': {
    tag: 'Company Intro',
    headline: 'We Build<br>Digital<br><em>Infrastructure.</em>',
    services: [
      'Software<br>Development',
      'WhatsApp<br>API Integration',
      'Google Ads<br>Management',
      'Tech<br>Consulting',
    ],
    tagline: 'Shipped fast. Priced fairly.<br>Dubai-based. Globally delivered.',
    url: 'webifyd.com',
  },
};

export function sampleSlotsFor(id: string): SlotValues {
  const slots = samples[id];
  if (!slots) {
    throw new Error(`No sample slots for template '${id}'`);
  }
  return slots;
}
