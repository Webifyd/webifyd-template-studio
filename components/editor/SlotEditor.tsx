'use client';

import type { CSSProperties } from 'react';
import { useStudio } from '@/lib/state/studio-store';
import type { Platform, SlotValue } from '@/lib/types';
import { getTemplate } from '@/templates/_registry';
import { ImageSlot } from '@/components/editor/slots/ImageSlot';
import { KeyValueSlot } from '@/components/editor/slots/KeyValueSlot';
import { ListSlot } from '@/components/editor/slots/ListSlot';
import { ParagraphSlot } from '@/components/editor/slots/ParagraphSlot';
import { RichTextSlot } from '@/components/editor/slots/RichTextSlot';
import { TextSlot } from '@/components/editor/slots/TextSlot';

interface SlotEditorProps {
  templateId: string;
  platform: Platform;
}

const editorStyle: CSSProperties = {
  display: 'grid',
  gap: 18,
};

function asString(value: SlotValue | undefined): string | undefined {
  return typeof value === 'string' ? value : undefined;
}

function asStringArray(value: SlotValue | undefined): string[] | undefined {
  return Array.isArray(value) && value.every((item) => typeof item === 'string') ? value : undefined;
}

function asKeyValueArray(value: SlotValue | undefined): Array<{ label: string; value: string }> | undefined {
  return Array.isArray(value) && value.every((item) => typeof item === 'object' && item !== null && 'label' in item && 'value' in item)
    ? value
    : undefined;
}

function asImageValue(value: SlotValue | undefined): { src: string; alt?: string } | null | undefined {
  if (value === null || value === undefined) {
    return value;
  }

  return typeof value === 'object' && !Array.isArray(value) && 'src' in value ? value : undefined;
}

export function SlotEditor({ templateId, platform }: SlotEditorProps) {
  const template = getTemplate(templateId);
  const platformValues = useStudio((state) => state.values[platform]);
  const platformWarnings = useStudio((state) => state.warnings[platform]);
  const setSlotValue = useStudio((state) => state.setSlotValue);

  if (!template) {
    return null;
  }

  return (
    <div style={editorStyle}>
      {Object.entries(template.meta.slots).map(([slotId, slot]) => {
        const value = platformValues?.[slotId];
        const warnings = platformWarnings?.[slotId];

        switch (slot.type) {
          case 'text':
            return (
              <TextSlot
                key={slotId}
                id={slotId}
                slot={slot}
                value={asString(value)}
                warnings={warnings}
                onChange={(next) => setSlotValue(platform, slotId, next)}
              />
            );
          case 'richText':
            return (
              <RichTextSlot
                key={slotId}
                id={slotId}
                slot={slot}
                value={asString(value)}
                warnings={warnings}
                onChange={(next) => setSlotValue(platform, slotId, next)}
              />
            );
          case 'paragraph':
            return (
              <ParagraphSlot
                key={slotId}
                id={slotId}
                slot={slot}
                value={asString(value)}
                warnings={warnings}
                onChange={(next) => setSlotValue(platform, slotId, next)}
              />
            );
          case 'list':
            return (
              <ListSlot
                key={slotId}
                id={slotId}
                slot={slot}
                value={asStringArray(value)}
                warnings={warnings}
                onChange={(next) => setSlotValue(platform, slotId, next)}
              />
            );
          case 'keyValue':
            return (
              <KeyValueSlot
                key={slotId}
                id={slotId}
                slot={slot}
                value={asKeyValueArray(value)}
                warnings={warnings}
                onChange={(next) => setSlotValue(platform, slotId, next)}
              />
            );
          case 'image':
            return (
              <ImageSlot
                key={slotId}
                id={slotId}
                slot={slot}
                value={asImageValue(value)}
                warnings={warnings}
                onChange={(next) => setSlotValue(platform, slotId, next)}
              />
            );
          default:
            return null;
        }
      })}
    </div>
  );
}
