import InstagramServicesGridTemplate from './social/instagram-services-grid/Template';
import { meta as instagramServicesGridMeta } from './social/instagram-services-grid/meta';
import LinkedInSplitCardTemplate from './social/linkedin-split-card/Template';
import { meta as linkedInSplitCardMeta } from './social/linkedin-split-card/meta';
import StoryVerticalTemplate from './social/story-vertical/Template';
import { meta as storyVerticalMeta } from './social/story-vertical/meta';
import TwitterStatsTemplate from './social/twitter-stats/Template';
import { meta as twitterStatsMeta } from './social/twitter-stats/meta';
import type { TemplateModule } from '@/lib/types';

// Turbopack does not currently expose import.meta.glob at runtime in this app.
// Keep this manifest explicit until a generation script replaces it.
export const templateModules: TemplateModule[] = [
  {
    meta: instagramServicesGridMeta,
    Template: InstagramServicesGridTemplate,
    previewSrc: '/templates-preview-src/social/instagram-services-grid/preview.png',
  },
  {
    meta: linkedInSplitCardMeta,
    Template: LinkedInSplitCardTemplate,
    previewSrc: '/templates-preview-src/social/linkedin-split-card/preview.png',
  },
  {
    meta: twitterStatsMeta,
    Template: TwitterStatsTemplate,
    previewSrc: '/templates-preview-src/social/twitter-stats/preview.png',
  },
  {
    meta: storyVerticalMeta,
    Template: StoryVerticalTemplate,
    previewSrc: '/templates-preview-src/social/story-vertical/preview.png',
  },
];
