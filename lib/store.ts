'use client';

import { useCallback, useSyncExternalStore } from 'react';

/**
 * Small helpers for state kept in the reader's own browser (reading history, forum posts, progress).
 * Built on useSyncExternalStore so server and client renders agree, and every widget updates together.
 * Callers must pass a fallback defined outside the component, so its identity is stable.
 */
const EVENT = 'mw-store';
const cache = new Map<string, { raw: string | null; value: unknown }>();

function readRaw(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function readStore<T>(key: string, fallback: T): T {
  const raw = readRaw(key);
  const hit = cache.get(key);
  if (hit && hit.raw === raw) return hit.value as T;
  let value: T = fallback;
  if (raw) {
    try {
      value = JSON.parse(raw) as T;
    } catch {}
  }
  cache.set(key, { raw, value });
  return value;
}

export function writeStore<T>(key: string, value: T) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
  window.dispatchEvent(new CustomEvent(EVENT, { detail: key }));
}

function subscribe(callback: () => void) {
  window.addEventListener('storage', callback);
  window.addEventListener(EVENT, callback);
  return () => {
    window.removeEventListener('storage', callback);
    window.removeEventListener(EVENT, callback);
  };
}

export function useStore<T>(key: string, fallback: T): [T, (next: T | ((prev: T) => T)) => void] {
  const value = useSyncExternalStore(
    subscribe,
    () => readStore(key, fallback),
    () => fallback,
  );
  const set = useCallback(
    (next: T | ((prev: T) => T)) => {
      const prev = readStore(key, fallback);
      writeStore(key, typeof next === 'function' ? (next as (p: T) => T)(prev) : next);
    },
    [key, fallback],
  );
  return [value, set];
}

const noop = () => () => {};

/** Today's date in the reader's time zone as YYYY-MM-DD, or null during the server render. */
export function useToday(): string | null {
  return useSyncExternalStore(
    noop,
    () => {
      const d = new Date();
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    },
    () => null,
  );
}

/** A stable number for the reader's day, used to rotate daily content. */
export function dayNumber(today: string | null): number {
  if (!today) return 0;
  const [y, m, d] = today.split('-').map(Number);
  return Math.floor(Date.UTC(y, m - 1, d) / 86_400_000);
}

export const HISTORY_KEY = 'mw-history';
export const EMPTY_LIST: string[] = [];
