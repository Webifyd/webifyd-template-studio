import type { ComponentType } from 'react';

export type Platform = 'instagram' | 'linkedin' | 'twitter' | 'story';
export type Category = 'social' | 'email' | 'youtube' | 'web-banner' | 'presentation';
export type Density = 'low' | 'medium' | 'high';
export type Intent = 'awareness' | 'announce' | 'educate' | 'convert' | 'celebrate';
export type Tone = 'serif-italic' | 'mono-label' | 'display';

export type TextSlot = { type: 'text'; label: string; maxChars: number; default?: string; hint?: string };
export type RichTextSlot = { type: 'richText'; label: string; maxChars: number; tone?: Tone; hint?: string };
export type ParagraphSlot = { type: 'paragraph'; label: string; maxChars: number; hint?: string };
export type ListSlot = { type: 'list'; label: string; minItems: number; maxItems: number; itemMaxChars: number; hint?: string };
export type KeyValueSlot = {
  type: 'keyValue';
  label: string;
  minItems: number;
  maxItems: number;
  labelMaxChars: number;
  valueMaxChars: number;
  hint?: string;
};
export type ImageSlot = {
  type: 'image';
  label: string;
  aspectRatio: string;
  position?: 'cover' | 'contain';
  aiFillable: boolean;
  hint?: string;
};

export type Slot = TextSlot | RichTextSlot | ParagraphSlot | ListSlot | KeyValueSlot | ImageSlot;
export type SlotMap = Record<string, Slot>;

export type SlotValue =
  | string
  | string[]
  | Array<{ label: string; value: string }>
  | { src: string; alt?: string }
  | null;

export type SlotValues = Record<string, SlotValue>;

export interface TemplateMeta {
  id: string;
  category: Category;
  platform: Platform;
  label: string;
  dimensions: { w: number; h: number };
  intent: Intent[];
  density: Density;
  tags: string[];
  compatibleScenarios: string[];
  slots: SlotMap;
}

export interface TemplateModule {
  meta: TemplateMeta;
  Template: ComponentType<{ slots: SlotValues; colors?: ColorOverride }>;
  previewSrc: string;
}

export interface ColorOverride {
  primary?: string;
  accent?: string;
}

export interface Scenario {
  id: string;
  label: string;
  description: string;
  icon: string;
  preferredTags: string[];
  voiceOverride?: string;
  examplePrompts: string[];
  platforms: Platform[];
}

export interface HistoryEntry {
  id: string;
  createdAt: number;
  prompt: string;
  scenarioId: string;
  platforms: Platform[];
  selections: Array<{ platform: Platform; templateId: string; reasoning: string }>;
  values: Record<Platform, SlotValues>;
  costUsd?: number;
}
