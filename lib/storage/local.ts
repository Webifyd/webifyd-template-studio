import type { HistoryEntry } from '@/lib/types';

const KEY = 'webifyd:studio:history:v1';
const CAP = 50;

function isClient(): boolean {
  return typeof window !== 'undefined';
}

export function loadHistory(): HistoryEntry[] {
  if (!isClient()) return [];

  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(parsed) ? (parsed as HistoryEntry[]) : [];
  } catch {
    return [];
  }
}

export function saveHistory(entries: HistoryEntry[]): void {
  if (!isClient()) return;

  localStorage.setItem(KEY, JSON.stringify(entries.slice(-CAP)));
}

export function appendHistory(entry: HistoryEntry): HistoryEntry[] {
  const next = [...loadHistory(), entry].slice(-CAP);
  saveHistory(next);
  return next;
}

export function clearHistory(): void {
  if (!isClient()) return;
  localStorage.removeItem(KEY);
}
