// In-memory cache with stale-while-revalidate and in-flight de-duplication.
//
// - Fresh entry: returned immediately.
// - Stale entry: returned immediately, refreshed in the background.
// - No entry: the loader is awaited; concurrent callers share one request.
// - Loader throws while a stale entry exists: the stale entry is kept.
//
// Serverless hosts such as Vercel pause the process as soon as a response is sent, which
// used to freeze background refreshes until every request in them had timed out. So the
// refresh is registered with Next's `after`, which keeps the process awake to finish it,
// and an entry that is very old or not worth showing is refreshed before answering.
//
// The store is per process. To share it across instances, implement the same
// `cached` signature on top of Redis or a KV store.

import { after } from 'next/server';

/** Ask the host to stay awake until this settles. Outside a request (tests, scripts) there is nothing to ask. */
function keepAwake(work: Promise<unknown>): void {
  const settled = work.then(
    () => undefined,
    () => undefined, // keep serving stale if the refresh fails
  );
  try {
    after(() => settled);
  } catch {
    /* not in a request */
  }
}

/** Past its expiry by more than this, an entry is refreshed before it is shown. */
const MAX_STALE_MS = 30 * 60_000;

interface Entry<T> {
  value: T;
  expires: number;
}

// Kept on globalThis so all route handlers (and dev hot reloads) share one cache.
const g = globalThis as typeof globalThis & { __vaultCache?: { store: Map<string, Entry<unknown>>; inflight: Map<string, Promise<unknown>> } };
const { store, inflight } = (g.__vaultCache ??= { store: new Map(), inflight: new Map() });

export async function cached<T>(
  key: string,
  ttlMs: number | ((value: T) => number),
  loader: () => Promise<T>,
  /** Return false for a value that should not be shown once expired, such as placeholders. */
  worthShowing: (value: T) => boolean = () => true,
): Promise<T> {
  const hit = store.get(key) as Entry<T> | undefined;
  const now = Date.now();
  if (hit && hit.expires > now) return hit.value;

  let pending = inflight.get(key) as Promise<T> | undefined;
  if (!pending) {
    pending = loader()
      .then((value) => {
        const ttl = typeof ttlMs === 'function' ? ttlMs(value) : ttlMs;
        store.set(key, { value, expires: Date.now() + ttl });
        return value;
      })
      .finally(() => inflight.delete(key));
    inflight.set(key, pending);
  }

  if (!hit) return pending;
  if (now - hit.expires < MAX_STALE_MS && worthShowing(hit.value)) {
    keepAwake(pending);
    return hit.value;
  }
  return pending.catch(() => hit.value);
}

/** Drop the oldest entries whose key starts with `prefix` until at most `max` remain. */
export function trimCache(prefix: string, max: number): void {
  const keys = [...store.keys()].filter((k) => k.startsWith(prefix));
  for (const key of keys.slice(0, Math.max(0, keys.length - max))) store.delete(key);
}

export function clearCache(): void {
  store.clear();
  inflight.clear();
}
