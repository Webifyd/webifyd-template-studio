export interface UsageForCost {
  inputTokens?: number;
  outputTokens?: number;
  cachedInputTokens?: number;
}

const IN_PER_M = 3.0;
const OUT_PER_M = 15.0;
const CACHED_IN_PER_M = 0.3;

export function estimateUsd(usage: UsageForCost): number {
  const inputTokens = usage.inputTokens ?? 0;
  const outputTokens = usage.outputTokens ?? 0;
  const cachedInputTokens = usage.cachedInputTokens ?? 0;
  const uncachedInputTokens = Math.max(inputTokens - cachedInputTokens, 0);

  return (
    (uncachedInputTokens / 1_000_000) * IN_PER_M +
    (cachedInputTokens / 1_000_000) * CACHED_IN_PER_M +
    (outputTokens / 1_000_000) * OUT_PER_M
  );
}
