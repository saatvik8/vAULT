// News sources added by readers: finding a site's feed, and reading it.
// Feeds here are untrusted, so parsing is bounded and links are checked.

import { cached, trimCache } from '../cache';
import { isAboutAI } from '../classify';
import { fetchPublic, PublicFetchError } from '../public-fetch';
import { decodeEntities, hashId, normalizeUrl } from '../text';
import { CUSTOM_PREFIX, type CustomSource, type Feed, type NewsItem } from '../types';
import { parseFeedTitle } from '../xml';
import { collect, modeOf } from './collect';
import { rssToNews } from './news';

const FEED_TYPES = 'application/rss+xml, application/atom+xml, application/xml;q=0.9, text/xml;q=0.9, text/html;q=0.8, */*;q=0.5';
const MAX_ITEMS = 50;
/** Personal sites post less often than newsrooms, so look back further than the built-in feeds do. */
const MAX_AGE_DAYS = 90;
const CACHE_MS = 10 * 60_000;
const COMMON_PATHS = ['/feed', '/rss.xml', '/feed.xml', '/atom.xml', '/index.xml', '/rss'];

export const looksLikeFeed = (text: string) => /<(?:rss|feed|rdf:RDF)[\s>]/i.test(text.slice(0, 5000)) && !/<html[\s>]/i.test(text.slice(0, 5000));

/** The first entries of a feed, each cut to a sane length. Linear in the size of the text. */
function entriesOf(xml: string): string[] {
  const lower = xml.toLowerCase();
  const tag = /<item[\s>]/.test(lower) ? 'item' : 'entry';
  const out: string[] = [];
  let at = 0;
  while (out.length < MAX_ITEMS) {
    let start = lower.indexOf(`<${tag}`, at);
    while (start >= 0 && !/[\s>]/.test(lower[start + tag.length + 1] ?? '')) start = lower.indexOf(`<${tag}`, start + 1);
    if (start < 0) break;
    const end = lower.indexOf(`</${tag}>`, start);
    if (end < 0) break;
    at = end + tag.length + 3;
    const block = xml.slice(start, at);
    // Long posts: the middle of the body is never needed.
    out.push(block.length > 40_000 ? `${block.slice(0, 20_000)} ${block.slice(-20_000)}` : block);
  }
  return out;
}

export function customToNews(xml: string, source: Pick<CustomSource, 'id' | 'name' | 'url'>): NewsItem[] {
  const items: NewsItem[] = [];
  const started = Date.now();
  for (const entry of entriesOf(xml)) {
    if (Date.now() - started > 1000) break;
    for (const item of rssToNews(entry, { id: CUSTOM_PREFIX + source.id, name: source.name, aiOnly: true }, MAX_AGE_DAYS)) {
      let link: URL;
      try {
        link = new URL(item.url, source.url);
      } catch {
        continue;
      }
      if (link.protocol !== 'http:' && link.protocol !== 'https:') continue;
      if (Date.parse(item.publishedAt) > Date.now() + 86400_000) continue; // would pin itself to the top
      items.push({ ...item, id: hashId(normalizeUrl(link.href)), url: link.href, title: item.title.slice(0, 300) });
    }
  }
  return items;
}

/** Feeds a page advertises in its <head>, best first. */
export function feedLinks(html: string, pageUrl: string): string[] {
  const found: string[] = [];
  for (const [tag] of html.slice(0, 500_000).matchAll(/<link\b[^<>]{0,2000}>/gi)) {
    const attr = (name: string) => {
      const m = new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s"'>]+))`, 'i').exec(tag);
      return decodeEntities(m?.[1] ?? m?.[2] ?? m?.[3] ?? '');
    };
    if (!/\balternate\b/i.test(attr('rel')) || !/^application\/(?:rss|atom)\+xml/i.test(attr('type').trim())) continue;
    try {
      found.push(new URL(attr('href'), pageUrl).href);
    } catch {
      /* not a usable address */
    }
  }
  const unique = [...new Set(found)];
  const comments = (u: string) => /comments/i.test(u);
  return [...unique.filter((u) => !comments(u)), ...unique.filter(comments)].slice(0, 4);
}

export interface FoundSource {
  name: string;
  url: string;
  /** Recent stories, and how many of them mention AI. */
  count: number;
  aiCount: number;
}

function describe(url: string, xml: string): FoundSource {
  const items = customToNews(xml, { id: 'new', name: '', url });
  const name = parseFeedTitle(xml).slice(0, 60).trim() || new URL(url).hostname.replace(/^www\./, '');
  return { name, url, count: items.length, aiCount: items.filter((i) => isAboutAI(`${i.title} ${i.summary}`)).length };
}

/** Turn whatever the reader pasted (a site or a feed) into a working feed. */
export async function findSource(input: string): Promise<FoundSource> {
  const typed = input.trim();
  if (!typed) throw new PublicFetchError('Enter a website or feed address.');
  const address = /^[a-z][a-z\d+.-]*:\/\//i.test(typed) ? typed : `https://${typed}`;

  let page: { url: string; text: string } | null = null;
  let failure: PublicFetchError | null = null;
  try {
    page = await fetchPublic(address, FEED_TYPES);
  } catch (err) {
    failure = err as PublicFetchError;
    if (!failure.status) throw failure; // unreachable: guessing other paths won't help
  }
  if (page && looksLikeFeed(page.text)) return describe(page.url, page.text);

  const tryAll = async (urls: string[]): Promise<FoundSource | null> => {
    const pages = await Promise.all(urls.map((u) => fetchPublic(u, FEED_TYPES).catch(() => null)));
    const feed = pages.find((p) => p && looksLikeFeed(p.text));
    return feed ? describe(feed.url, feed.text) : null;
  };
  const base = page?.url ?? address;
  const found = (page && (await tryAll(feedLinks(page.text, base)))) ?? (await tryAll(COMMON_PATHS.map((p) => new URL(p, base).href)));
  if (found) return found;
  throw failure ?? new PublicFetchError('No RSS or Atom feed was found there. If the site has one, paste the feed’s own link.');
}

export async function loadCustomNews(sources: Pick<CustomSource, 'id' | 'name' | 'url' | 'aiOnly'>[]): Promise<Feed<NewsItem>> {
  const { items, sources: status } = await collect(
    sources.map((s) => ({
      id: CUSTOM_PREFIX + s.id,
      name: s.name,
      load: async () => {
        const stories = await cached(`custom:${s.url}`, CACHE_MS, async () => {
          const page = await fetchPublic(s.url, FEED_TYPES);
          if (!looksLikeFeed(page.text)) throw new PublicFetchError('no longer a feed');
          return customToNews(page.text, s);
        });
        // The cache is shared by everyone who follows this address, so label the copy.
        return stories
          .filter((i) => !s.aiOnly || isAboutAI(`${i.title} ${i.summary}`))
          .map((i) => ({ ...i, source: s.name, sourceId: CUSTOM_PREFIX + s.id }));
      },
    })),
  );
  trimCache('custom:', 300);
  return { items, meta: { fetchedAt: new Date().toISOString(), mode: status.length ? modeOf(status) : 'live', sources: status } };
}
