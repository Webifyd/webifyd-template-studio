import type { TemplateModule, Platform } from '@/lib/types';
import { templateModules } from './_index';

const modules: Record<string, TemplateModule> = Object.fromEntries(
  templateModules.map((template) => [template.meta.id, template]),
);

export function allTemplates(): TemplateModule[] {
  return Object.values(modules);
}

export function getTemplate(id: string): TemplateModule | undefined {
  return modules[id];
}

export function templatesForPlatform(platform: Platform): TemplateModule[] {
  return allTemplates().filter((t) => t.meta.platform === platform);
}
