'use client';

import { useCallback, useMemo, useSyncExternalStore } from 'react';

const CHANGED = 'daily-desk:changed';

// Used when the browser refuses to store data, for example in some private windows.
const memory = new Map<string, string>();

// Keys from before version 1.0, so that tasks and notes saved back then still show up.
const OLD_KEYS: Record<string, string> = {
  'daily-desk:tasks': 'arrakis_tasks',
  'daily-desk:notes': 'arrakis_notes',
};

const read = (key: string): string | null => {
  try {
    return localStorage.getItem(key) ?? memory.get(key) ?? (OLD_KEYS[key] ? localStorage.getItem(OLD_KEYS[key]) : null);
  } catch {
    return memory.get(key) ?? null;
  }
};

const write = (key: string, value: string) => {
  memory.set(key, value);
  try {
    localStorage.setItem(key, value);
  } catch {
    // Storage is full or blocked: the value lives until the tab closes.
  }
  window.dispatchEvent(new Event(CHANGED));
};

const subscribe = (onChange: () => void) => {
  window.addEventListener(CHANGED, onChange);
  window.addEventListener('storage', onChange); // changes made in another tab
  return () => {
    window.removeEventListener(CHANGED, onChange);
    window.removeEventListener('storage', onChange);
  };
};

/** Parses stored JSON. Damaged or unexpected data gives the fallback and never an error. */
export const parseStored = <T,>(raw: string | null, fallback: T, isValid: (v: unknown) => v is T): T => {
  if (raw === null) return fallback;
  try {
    const value: unknown = JSON.parse(raw);
    return isValid(value) ? value : fallback;
  } catch {
    return fallback;
  }
};

/**
 * State that survives a reload and stays the same in all open tabs.
 * `fallback` and `isValid` must be constants defined outside the component.
 */
export function useStoredState<T>(key: string, fallback: T, isValid: (v: unknown) => v is T) {
  const raw = useSyncExternalStore(subscribe, () => read(key), () => null);
  const value = useMemo(() => parseStored(raw, fallback, isValid), [raw, fallback, isValid]);
  const setValue = useCallback(
    (update: (current: T) => T) => write(key, JSON.stringify(update(parseStored(read(key), fallback, isValid)))),
    [key, fallback, isValid],
  );
  return [value, setValue] as const;
}
