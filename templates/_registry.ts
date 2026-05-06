import type { TemplateModule, TemplateMeta, Platform } from '@/lib/types';

type Loaded = { meta: TemplateMeta; Template: TemplateModule['Template']; previewSrc: string };

declare global {
  interface ImportMeta {
    glob<T>(pattern: string, options: { eager: true }): Record<string, T>;
  }
}

const modules: Record<string, Loaded> = {};

const metaCtx = import.meta.glob<{ meta: TemplateMeta }>('./*/*/meta.ts', { eager: true });
const tmplCtx = import.meta.glob<{ default: TemplateModule['Template'] }>(
  './*/*/Template.tsx',
  { eager: true },
);

for (const path in metaCtx) {
  const folder = path.replace(/\/meta\.ts$/, '');
  const tmplPath = `${folder}/Template.tsx`;
  const metaMod = metaCtx[path];
  const tmplMod = tmplCtx[tmplPath];
  if (!metaMod || !tmplMod) continue;
  const meta = metaMod.meta;
  const id = meta.id;
  const previewSrc = `${folder.replace('./', '/templates-preview-src/')}/preview.png`;
  modules[id] = { meta, Template: tmplMod.default, previewSrc };
}

export function allTemplates(): TemplateModule[] {
  return Object.values(modules);
}

export function getTemplate(id: string): TemplateModule | undefined {
  return modules[id];
}

export function templatesForPlatform(platform: Platform): TemplateModule[] {
  return allTemplates().filter((t) => t.meta.platform === platform);
}
