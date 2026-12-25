'use client';

// The tools picked for comparison (at most three). Kept for the browser session, so the
// picks survive moving between tool pages.

import { useSyncExternalStore } from 'react';

export const MAX_COMPARE = 3;
const KEY = 'vault:compare';
const EMPTY: string[] = [];
let picks: string[] | null = null;
const listeners = new Set<() => void>();

function read(): string[] {
  if (picks) return picks;
  try {
    const saved = JSON.parse(window.sessionStorage.getItem(KEY) ?? '[]') as unknown;
    picks = Array.isArray(saved) ? saved.filter((s): s is string => typeof s === 'string').slice(0, MAX_COMPARE) : EMPTY;
  } catch {
    picks = EMPTY;
  }
  return picks;
}

export function setCompare(next: string[]): void {
  picks = next.slice(0, MAX_COMPARE);
  try {
    window.sessionStorage.setItem(KEY, JSON.stringify(picks));
  } catch {
    /* picks just won't outlive the page */
  }
  listeners.forEach((l) => l());
}

export function toggleCompare(slug: string): void {
  const now = read();
  setCompare(now.includes(slug) ? now.filter((s) => s !== slug) : [...now, slug]);
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};

export const useCompare = (): string[] => useSyncExternalStore(subscribe, read, () => EMPTY);
