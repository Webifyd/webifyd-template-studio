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
  'linkedin-split-card': {
    tag: 'Company Intro',
    headline: 'We Build<br>Digital Infra<br>That <em>Scales.</em>',
    body:
      'Dubai-based. Globally delivered.<br>Shipped fast. Priced fairly. Guaranteed<br>to not disappear after launch.',
    tagline: 'Serious technology.<br>Unserious aesthetics.',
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
