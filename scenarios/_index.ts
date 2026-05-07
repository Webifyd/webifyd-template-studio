import type { Scenario } from '@/lib/types';
import { scenario as caseStudy } from './case-study';
import { scenario as companyIntro } from './company-intro';
import { scenario as hirePost } from './hire-post';
import { scenario as hotTake } from './hot-take';
import { scenario as serviceAnnouncement } from './service-announcement';
import { scenario as tipOfTheDay } from './tip-of-the-day';

// Turbopack does not currently expose import.meta.glob at runtime in this app.
// Keep this manifest explicit until a generation script replaces it.
export const scenarioModules: Scenario[] = [
  caseStudy,
  companyIntro,
  hirePost,
  hotTake,
  serviceAnnouncement,
  tipOfTheDay,
];
