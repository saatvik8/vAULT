'use client';

// News as the reader sees it: the built-in feed plus the sources they added.

import { useCallback, useEffect, useMemo, useState } from 'react';
import { mergeNews } from '../lib/query';
import { CUSTOM_PREFIX, type CustomSource, type Feed, type NewsItem } from '../lib/types';
import { REFRESH_EVENT, useFeed, type FeedState } from './api';
import { useVault } from './vault/store';

const FRESH_MS = 60_000;
const memory = new Map<string, { at: number; feed: Promise<Feed<NewsItem>> }>();

/** One request per list of sources, shared by every component that asks. */
function load(key: string, sources: CustomSource[], force: boolean): Promise<Feed<NewsItem>> {
  const hit = memory.get(key);
  // Several components react to one refresh; let them share it.
  if (hit && Date.now() - hit.at < (force ? 1000 : FRESH_MS)) return hit.feed;
  const feed = fetch('/api/sources/stories', { method: 'POST', headers: { 'content-type': 'application/json' }, body: key })
    .then(async (res) => {
      const data = (await res.json()) as Feed<NewsItem> & { error?: string };
      if (!res.ok) throw new Error(data.error ?? `error ${res.status}`);
      return data;
    })
    .catch((err: Error): Feed<NewsItem> => {
      memory.delete(key); // try again next time
      const error = err instanceof TypeError ? 'vAult is unreachable' : err.message;
      return { items: [], meta: { fetchedAt: new Date().toISOString(), mode: 'partial', sources: sources.map((s) => ({ id: CUSTOM_PREFIX + s.id, name: s.name, ok: false, count: 0, error })) } };
    });
  memory.clear();
  memory.set(key, { at: Date.now(), feed });
  return feed;
}

/** Stories from the reader's own sources only. Asks the server for nothing when there are none. */
export function useCustomNews(): { feed: Feed<NewsItem> | null; busy: boolean } {
  const { sources } = useVault();
  const key = useMemo(() => (sources.length ? JSON.stringify({ sources: sources.map(({ id, name, url, aiOnly }) => ({ id, name, url, aiOnly })) }) : ''), [sources]);
  const [feed, setFeed] = useState<Feed<NewsItem> | null>(null);
  const [busy, setBusy] = useState(false);

  const run = useCallback(
    (force: boolean) => {
      if (!key) {
        setFeed(null);
        setBusy(false);
        return () => undefined;
      }
      let current = true;
      setBusy(true);
      void load(key, sources, force).then((fresh) => {
        if (!current) return;
        setFeed(fresh);
        setBusy(false);
      });
      return () => {
        current = false;
      };
    },
    // `key` stands for the content of `sources`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [key],
  );

  useEffect(() => run(false), [run]);
  useEffect(() => {
    let cancel = () => {};
    const onRefresh = () => {
      cancel();
      cancel = run(true);
    };
    window.addEventListener(REFRESH_EVENT, onRefresh);
    return () => {
      cancel();
      window.removeEventListener(REFRESH_EVENT, onRefresh);
    };
  }, [run]);

  // A source that was just removed disappears at once, before the next response.
  const visible = useMemo(() => {
    if (!feed) return null;
    const ids = new Set(sources.map((s) => CUSTOM_PREFIX + s.id));
    return { items: feed.items.filter((i) => ids.has(i.sourceId)), meta: { ...feed.meta, sources: feed.meta.sources.filter((s) => ids.has(s.id)) } };
  }, [feed, sources]);
  return { feed: visible, busy };
}

export function useNews(): FeedState<Feed<NewsItem>> {
  const base = useFeed<Feed<NewsItem>>('/api/news');
  const { feed: custom, busy } = useCustomNews();
  const data = useMemo(() => {
    if (!base.data || !custom) return base.data;
    return {
      items: mergeNews([...base.data.items, ...custom.items], 500),
      meta: { ...base.data.meta, sources: [...base.data.meta.sources, ...custom.meta.sources] },
    };
  }, [base.data, custom]);
  // Both halves listen for this event, so one button refreshes everything.
  const reload = useCallback(() => void window.dispatchEvent(new Event(REFRESH_EVENT)), []);
  return { ...base, data, refreshing: base.refreshing || (busy && !!base.data), reload };
}
