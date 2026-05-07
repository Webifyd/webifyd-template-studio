'use client';

import { create } from 'zustand';
import type { ColorOverride, Platform, SlotValue, SlotValues } from '@/lib/types';

export interface Pick {
  platform: Platform;
  templateId: string;
  reasoning: string;
}

interface State {
  prompt: string;
  scenarioId: string;
  platforms: Platform[];
  picks: Pick[];
  values: Partial<Record<Platform, SlotValues>>;
  warnings: Partial<Record<Platform, Record<string, string[]>>>;
  selected: Platform | null;
  colors: ColorOverride;
  isGenerating: boolean;
  costToday: number;
  costThisGen: number;

  setPrompt(prompt: string): void;
  setScenarioId(scenarioId: string): void;
  togglePlatform(platform: Platform): void;
  setPicks(picks: Pick[]): void;
  setSlotValue(platform: Platform, slot: string, value: SlotValue): void;
  setSlotValues(platform: Platform, values: SlotValues): void;
  setWarnings(platform: Platform, warnings: Record<string, string[]>): void;
  setSelected(selected: Platform | null): void;
  setColors(colors: ColorOverride): void;
  setGenerating(isGenerating: boolean): void;
  addCost(usd: number): void;
}

export const useStudio = create<State>((set) => ({
  prompt: '',
  scenarioId: 'service-announcement',
  platforms: ['instagram', 'linkedin', 'twitter', 'story'],
  picks: [],
  values: {},
  warnings: {},
  selected: null,
  colors: {},
  isGenerating: false,
  costToday: 0,
  costThisGen: 0,

  setPrompt: (prompt) => set({ prompt }),
  setScenarioId: (scenarioId) => set({ scenarioId }),
  togglePlatform: (platform) =>
    set((state) => ({
      platforms: state.platforms.includes(platform)
        ? state.platforms.filter((item) => item !== platform)
        : [...state.platforms, platform],
    })),
  setPicks: (picks) =>
    set({
      picks,
      values: {},
      warnings: {},
      selected: picks[0]?.platform ?? null,
    }),
  setSlotValue: (platform, slot, value) =>
    set((state) => ({
      values: {
        ...state.values,
        [platform]: {
          ...(state.values[platform] ?? {}),
          [slot]: value,
        },
      },
    })),
  setSlotValues: (platform, values) =>
    set((state) => ({ values: { ...state.values, [platform]: values } })),
  setWarnings: (platform, warnings) =>
    set((state) => ({ warnings: { ...state.warnings, [platform]: warnings } })),
  setSelected: (selected) => set({ selected }),
  setColors: (colors) => set({ colors }),
  setGenerating: (isGenerating) =>
    set((state) => ({
      isGenerating,
      costThisGen: isGenerating ? 0 : state.costThisGen,
    })),
  addCost: (usd) =>
    set((state) => ({
      costToday: state.costToday + usd,
      costThisGen: state.costThisGen + usd,
    })),
}));
