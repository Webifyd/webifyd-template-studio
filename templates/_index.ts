import InstagramServicesGridTemplate from './social/instagram-services-grid/Template';
import { meta as instagramServicesGridMeta } from './social/instagram-services-grid/meta';
import type { TemplateModule } from '@/lib/types';

// Turbopack does not currently expose import.meta.glob at runtime in this app.
// Keep this manifest explicit until a generation script replaces it.
export const templateModules: TemplateModule[] = [
  {
    meta: instagramServicesGridMeta,
    Template: InstagramServicesGridTemplate,
    previewSrc: '/templates-preview-src/social/instagram-services-grid/preview.png',
  },
];
