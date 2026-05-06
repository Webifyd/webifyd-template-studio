import type { Scenario } from '@/lib/types';
import { scenarioModules } from './_index';

const scenarios: Record<string, Scenario> = Object.fromEntries(
  scenarioModules.map((scenario) => [scenario.id, scenario]),
);

export function allScenarios(): Scenario[] {
  return Object.values(scenarios);
}

export function getScenario(id: string): Scenario | undefined {
  return scenarios[id];
}
