import type { Scenario } from '@/lib/types';

// Turbopack does not currently expose import.meta.glob at runtime in this app.
// Keep this manifest explicit until a generation script replaces it.
export const scenarioModules: Scenario[] = [];
