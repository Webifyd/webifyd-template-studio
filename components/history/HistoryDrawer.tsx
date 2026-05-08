'use client';

import { useEffect, useMemo, useState } from 'react';
import type { CSSProperties } from 'react';
import { Button } from '@/components/ui/Button';
import { useStudio } from '@/lib/state/studio-store';
import { clearHistory, loadHistory } from '@/lib/storage/local';
import type { HistoryEntry, Platform, SlotValue, SlotValues } from '@/lib/types';
import { getScenario } from '@/scenarios/_registry';

const PLATFORMS: Platform[] = ['instagram', 'linkedin', 'twitter', 'story'];

const drawerStyle: CSSProperties = {
  background: 'var(--white)',
  borderRight: 'var(--border)',
  display: 'grid',
  gap: 16,
  gridTemplateRows: 'auto 1fr auto',
  minHeight: 0,
  padding: 16,
  width: 280,
};

const collapsedStyle: CSSProperties = {
  ...drawerStyle,
  width: 64,
};

const headerStyle: CSSProperties = {
  alignItems: 'center',
  display: 'flex',
  gap: 10,
  justifyContent: 'space-between',
};

const titleStyle: CSSProperties = {
  fontFamily: 'var(--font-mono)',
  fontSize: 12,
  fontWeight: 700,
  letterSpacing: 0,
  margin: 0,
  textTransform: 'uppercase',
};

const listStyle: CSSProperties = {
  display: 'grid',
  gap: 10,
  minHeight: 0,
  overflowY: 'auto',
};

const entryStyle: CSSProperties = {
  background: 'var(--white)',
  border: '2px solid var(--black)',
  borderRadius: 0,
  boxShadow: '3px 3px 0 var(--black)',
  cursor: 'pointer',
  display: 'grid',
  gap: 6,
  padding: 10,
  textAlign: 'left',
};

const promptStyle: CSSProperties = {
  color: 'var(--black)',
  fontFamily: 'var(--font-mono)',
  fontSize: 11,
  fontWeight: 700,
  lineHeight: 1.35,
  margin: 0,
};

const metaStyle: CSSProperties = {
  color: 'var(--grey)',
  fontFamily: 'var(--font-mono)',
  fontSize: 10,
  lineHeight: 1.3,
  margin: 0,
  textTransform: 'uppercase',
};

const smallButtonStyle: CSSProperties = {
  fontFamily: 'var(--font-mono)',
  fontSize: 10,
  padding: '8px 10px',
};

function truncate(value: string, length = 72): string {
  return value.length > length ? `${value.slice(0, length - 1)}...` : value;
}

function relativeTime(createdAt: number): string {
  const seconds = Math.max(Math.floor((Date.now() - createdAt) / 1000), 0);
  if (seconds < 60) return 'just now';

  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;

  return `${Math.floor(hours / 24)}d ago`;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isPlatform(value: unknown): value is Platform {
  return typeof value === 'string' && PLATFORMS.includes(value as Platform);
}

function isKeyValueArray(value: unknown): value is Array<{ label: string; value: string }> {
  return (
    Array.isArray(value) &&
    value.every(
      (item) =>
        isRecord(item) && typeof item.label === 'string' && typeof item.value === 'string',
    )
  );
}

function isImageValue(value: unknown): value is { src: string; alt?: string } {
  return (
    isRecord(value) &&
    typeof value.src === 'string' &&
    (!('alt' in value) || typeof value.alt === 'string')
  );
}

function isSlotValue(value: unknown): value is SlotValue {
  return (
    value === null ||
    typeof value === 'string' ||
    (Array.isArray(value) && value.every((item) => typeof item === 'string')) ||
    isKeyValueArray(value) ||
    isImageValue(value)
  );
}

function isSlotValues(value: unknown): value is SlotValues {
  return isRecord(value) && Object.values(value).every(isSlotValue);
}

function isSelection(value: unknown): value is HistoryEntry['selections'][number] {
  return (
    isRecord(value) &&
    isPlatform(value.platform) &&
    typeof value.templateId === 'string' &&
    typeof value.reasoning === 'string'
  );
}

function isHistoryEntry(value: unknown): value is HistoryEntry {
  if (!isRecord(value) || !isRecord(value.values)) return false;

  const values = value.values;

  return (
    typeof value.id === 'string' &&
    Number.isFinite(value.createdAt) &&
    typeof value.prompt === 'string' &&
    typeof value.scenarioId === 'string' &&
    Array.isArray(value.platforms) &&
    value.platforms.every(isPlatform) &&
    Array.isArray(value.selections) &&
    value.selections.every(isSelection) &&
    PLATFORMS.every((platform) => !(platform in values) || isSlotValues(values[platform])) &&
    (!('costUsd' in value) || typeof value.costUsd === 'number')
  );
}

function loadValidHistory(): HistoryEntry[] {
  return loadHistory().filter(isHistoryEntry);
}

export function HistoryDrawer() {
  const [entries, setEntries] = useState<HistoryEntry[]>([]);
  const [collapsed, setCollapsed] = useState(false);
  const setPrompt = useStudio((state) => state.setPrompt);
  const setScenarioId = useStudio((state) => state.setScenarioId);
  const togglePlatform = useStudio((state) => state.togglePlatform);
  const setPicks = useStudio((state) => state.setPicks);
  const setSlotValues = useStudio((state) => state.setSlotValues);
  const setSelected = useStudio((state) => state.setSelected);

  useEffect(() => {
    const refresh = () => setEntries(loadValidHistory());

    refresh();
    window.addEventListener('webifyd:history-updated', refresh);
    return () => window.removeEventListener('webifyd:history-updated', refresh);
  }, []);

  const newestFirst = useMemo(() => [...entries].reverse(), [entries]);

  function restore(entry: HistoryEntry) {
    setPrompt(entry.prompt);
    setScenarioId(entry.scenarioId);

    for (const platform of PLATFORMS) {
      const shouldBeActive = entry.platforms.includes(platform);
      const isActive = useStudio.getState().platforms.includes(platform);
      if (shouldBeActive !== isActive) {
        togglePlatform(platform);
      }
    }

    setPicks(entry.selections);
    for (const platform of PLATFORMS) {
      setSlotValues(platform, entry.values[platform] ?? {});
    }
    setSelected(entry.selections[0]?.platform ?? null);
  }

  function clearEntries() {
    clearHistory();
    setEntries([]);
  }

  if (collapsed) {
    return (
      <aside aria-label="History" style={collapsedStyle}>
        <Button
          aria-label="Open history"
          onClick={() => setCollapsed(false)}
          style={smallButtonStyle}
          type="button"
          variant="ghost"
        >
          History
        </Button>
      </aside>
    );
  }

  return (
    <aside aria-label="History" style={drawerStyle}>
      <div style={headerStyle}>
        <h2 style={titleStyle}>History</h2>
        <Button
          aria-label="Collapse history"
          onClick={() => setCollapsed(true)}
          style={smallButtonStyle}
          type="button"
          variant="ghost"
        >
          Hide
        </Button>
      </div>

      <div style={listStyle}>
        {newestFirst.map((entry) => {
          const scenario = getScenario(entry.scenarioId);

          return (
            <button key={entry.id} onClick={() => restore(entry)} style={entryStyle} type="button">
              <p style={promptStyle}>{truncate(entry.prompt)}</p>
              <p style={metaStyle}>
                {scenario?.label ?? entry.scenarioId} / {relativeTime(entry.createdAt)}
              </p>
            </button>
          );
        })}
        {!newestFirst.length ? <p style={metaStyle}>No saved generations</p> : null}
      </div>

      <Button
        disabled={!entries.length}
        onClick={clearEntries}
        style={smallButtonStyle}
        type="button"
        variant="ghost"
      >
        Clear
      </Button>
    </aside>
  );
}
