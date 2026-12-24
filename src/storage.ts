import type { ViewMode } from './types';

const KEYS = {
  pinned: 'megahub:pinned:v1',
  recent: 'megahub:recent:v1',
  view: 'megahub:view:v1',
} as const;

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage quota exceeded or unavailable in private browsing mode.
  }
}

export function loadPinnedIds(): string[] {
  const value = safeRead<unknown>(KEYS.pinned, []);
  return Array.isArray(value) ? value.filter((v): v is string => typeof v === 'string') : [];
}

export function savePinnedIds(ids: string[]): void {
  safeWrite(KEYS.pinned, ids);
}

export function loadRecentIds(): string[] {
  const value = safeRead<unknown>(KEYS.recent, []);
  return Array.isArray(value) ? value.filter((v): v is string => typeof v === 'string') : [];
}

export function saveRecentIds(ids: string[]): void {
  safeWrite(KEYS.recent, ids.slice(0, 8));
}

export function loadViewMode(): ViewMode {
  const value = safeRead<unknown>(KEYS.view, 'grid');
  return value === 'grid' || value === 'table' || value === 'board' ? value : 'grid';
}

export function saveViewMode(view: ViewMode): void {
  safeWrite(KEYS.view, view);
}
