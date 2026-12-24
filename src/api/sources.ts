// Custom news sources. Both endpoints fetch addresses supplied by the reader, so they are
// rate limited and go through lib/public-fetch.ts.

import { PublicFetchError } from '../lib/public-fetch';
import { findSource, loadCustomNews } from '../lib/sources/custom';
import { MAX_SOURCES, type CustomSource } from '../lib/types';
import { body, clientIp, guard, json, limited, type Handler } from './request';

const BUSY = 'Too many requests. Try again in a few minutes.';

/** POST { url } → the feed at, or advertised by, that address. */
export const find: Handler = guard(async (req) => {
  if (limited(`find:${clientIp(req)}`, 40)) return json({ error: BUSY }, 429);
  const data = await body(req, 4000);
  if (!data || typeof data.url !== 'string' || data.url.length > 2000) return json({ error: 'Enter a website or feed address.' }, 400);
  try {
    return json(await findSource(data.url));
  } catch (err) {
    if (err instanceof PublicFetchError) return json({ error: err.message }, 422);
    throw err;
  }
});

/** POST { sources } → their stories, in the same shape as /api/news. */
export const stories: Handler = guard(async (req) => {
  if (limited(`stories:${clientIp(req)}`, 400)) return json({ error: BUSY }, 429);
  const data = await body(req, 60_000);
  const list = data?.sources;
  if (!Array.isArray(list) || list.length > MAX_SOURCES) return json({ error: 'That list of sources wasn’t valid.' }, 400);
  const sources: Pick<CustomSource, 'id' | 'name' | 'url' | 'aiOnly'>[] = [];
  for (const s of list as Record<string, unknown>[]) {
    if (!s || typeof s.id !== 'string' || typeof s.name !== 'string' || typeof s.url !== 'string') return json({ error: 'That list of sources wasn’t valid.' }, 400);
    sources.push({ id: s.id.slice(0, 64), name: s.name.slice(0, 60), url: s.url.slice(0, 2000), aiOnly: s.aiOnly === true });
  }
  return json(await loadCustomNews(sources));
});
