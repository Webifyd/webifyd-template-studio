import type { SlotValues } from '@/lib/types';

const samples: Record<string, SlotValues> = {};

export function sampleSlotsFor(id: string): SlotValues {
  const slots = samples[id];
  if (!slots) {
    throw new Error(`No sample slots registered for template "${id}".`);
  }
  return slots;
}
