import type { FeedMode, SourceStatus } from '../types';

export interface SourceDef<T> {
  id: string;
  name: string;
  load: () => Promise<T[]>;
}

/** The last successful result of each built-in source, so one bad moment doesn't empty a feed. */
const g = globalThis as typeof globalThis & { __vaultLastGood?: Map<string, { items: unknown[]; at: number }> };
const lastGood = (g.__vaultLastGood ??= new Map());
const KEEP_MS = 24 * 3600_000;

/**
 * Run every source, tolerate individual failures, and report what happened. With `area`
 * set, a source that fails contributes what it last returned (within a day), and its
 * status says so. Leave it out for sources that belong to one reader.
 */
export async function collect<T>(defs: SourceDef<T>[], area?: string): Promise<{ items: T[]; sources: SourceStatus[] }> {
  const settled = await Promise.allSettled(defs.map((d) => d.load()));
  const items: T[] = [];
  const sources: SourceStatus[] = settled.map((result, i) => {
    const { id, name } = defs[i];
    const key = `${area}:${id}`;
    if (result.status === 'fulfilled') {
      items.push(...result.value);
      if (area) lastGood.set(key, { items: result.value, at: Date.now() });
      return { id, name, ok: true, count: result.value.length };
    }
    const error = (result.reason as Error)?.message ?? 'failed';
    const saved = area ? lastGood.get(key) : undefined;
    if (!saved || Date.now() - saved.at > KEEP_MS) return { id, name, ok: false, count: 0, error };
    items.push(...(saved.items as T[]));
    return { id, name, ok: false, count: saved.items.length, error, savedAt: new Date(saved.at).toISOString() };
  });
  return { items, sources };
}

export function modeOf(sources: SourceStatus[]): FeedMode {
  if (sources.every((s) => s.ok)) return 'live';
  return sources.some((s) => s.ok || s.savedAt) ? 'partial' : 'sample';
}
