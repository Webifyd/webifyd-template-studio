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
  'twitter-stats': {
    tag: 'Company Intro',
    headline: 'We Build<br><em>Digital</em><br>Infra That<br>Scales.',
    body:
      'Dubai-based technology partner.<br>Globally delivered. Not disappearing after launch.',
    stats: [
      { value: 'GCC+', label: 'Primary market focus' },
      { value: '4', label: 'Core service verticals' },
      { value: '∞', label: 'Scale potential' },
    ],
    url: "Let's Talk →",
  },
  'story-vertical': {
    tag: 'Company Intro',
    headline: 'We<br>Build<br>Digital<br><em>Infra.</em>',
    subhead: 'Serious technology.<br>Unserious aesthetics.',
    bullets: ['Software Development', 'WhatsApp API', 'Google Ads', 'Tech Consulting'],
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
