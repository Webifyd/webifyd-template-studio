import type { Scenario } from '@/lib/types';

declare global {
  interface ImportMeta {
    glob<T>(pattern: string, options: { eager: true }): Record<string, T>;
  }
}

const ctx = import.meta.glob<{ scenario: Scenario }>('./*.ts', { eager: true });

const scenarios: Record<string, Scenario> = {};
for (const path in ctx) {
  if (path.endsWith('/_registry.ts')) continue;
  const mod = ctx[path];
  if (!mod) continue;
  scenarios[mod.scenario.id] = mod.scenario;
}

export function allScenarios(): Scenario[] {
  return Object.values(scenarios);
}

export function getScenario(id: string): Scenario | undefined {
  return scenarios[id];
}
