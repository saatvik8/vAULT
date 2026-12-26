// Pure filtering, sorting and search. Runs on the server (API params) and in the
// browser (instant filter changes without another request).

import { TASK_IDS, TASKS, type TaskId } from './tool-tasks';
import type { NewsItem, Paper, Pricing, SearchResults, Tool, ToolCategory, Topic } from './types';

const time = (iso?: string) => (iso ? Date.parse(iso) || 0 : 0);
export const discussion = (n: { points?: number; comments?: number }) => (n.points ?? 0) + 2 * (n.comments ?? 0);

export type NewsSort = 'newest' | 'discussed';

export function queryNews(items: NewsItem[], opts: { topic?: Topic | null; sort?: NewsSort }): NewsItem[] {
  const filtered = opts.topic ? items.filter((n) => n.topics.includes(opts.topic!)) : [...items];
  return filtered.sort((a, b) =>
    opts.sort === 'discussed'
      ? discussion(b) - discussion(a) || time(b.publishedAt) - time(a.publishedAt)
      : time(b.publishedAt) - time(a.publishedAt),
  );
}

/** Merge sources: when HN discussed a publisher's story, keep the publisher item and attach the HN signal. */
export function mergeNews(all: NewsItem[], limit = 250): NewsItem[] {
  const byId = new Map<string, NewsItem>();
  for (const item of all) {
    const existing = byId.get(item.id);
    if (!existing) {
      byId.set(item.id, item);
      continue;
    }
    const publisher = existing.sourceId !== 'hn' ? existing : item.sourceId !== 'hn' ? item : existing;
    const hn = existing.sourceId === 'hn' ? existing : item.sourceId === 'hn' ? item : undefined;
    byId.set(item.id, hn ? { ...publisher, points: hn.points, comments: hn.comments, discussionUrl: hn.discussionUrl } : publisher);
  }
  return [...byId.values()].sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt)).slice(0, limit);
}

export type ToolView = 'popular' | 'new';
export type ToolSort = 'popular' | 'newest' | 'discussed' | 'stars' | 'name';
/** free = usable without paying (a free plan counts); open = completely free. */
export type Cost = 'free-plan' | 'free';

export const fitsCost = (t: Tool, cost?: Cost | null) => !cost || t.pricing === 'free' || (cost === 'free-plan' && t.pricing === 'freemium');

function toolText(t: Tool): string {
  const tasks = (t.tasks ?? []).map((id) => `${TASKS[id].label} ${TASKS[id].also}`).join(' ');
  return `${t.name} ${t.was ?? ''} ${t.tagline} ${t.goodFor ?? ''} ${t.category} ${tasks}`;
}

/** How long a launch stays under "New launches". */
const NEW_DAYS = 30;
const isRecent = (t: Tool) => time(t.addedAt) > Date.now() - NEW_DAYS * 86_400_000;

/** Where each value stands among the others, from just above 0 (lowest) to 1 (highest). */
function standing(items: Tool[], value: (t: Tool) => number | undefined): Map<string, number> {
  const ranked = items.filter((t) => value(t)).sort((a, b) => value(a)! - value(b)!);
  return new Map(ranked.map((t, i) => [t.id, (i + 1) / ranked.length]));
}

/**
 * Order by public signals. Stars and Hacker News points can't be added together, so each
 * tool gets its standing within each signal and keeps the better one. Tools with neither
 * follow in the order they are listed.
 */
export function rankByPopularity(items: Tool[]): Tool[] {
  const stars = standing(items, (t) => t.stars);
  const talk = standing(items, (t) => t.hnPoints);
  const score = (t: Tool) => Math.max(stars.get(t.id) ?? 0, talk.get(t.id) ?? 0);
  return items
    .map((t, i) => ({ t, i, s: score(t) }))
    .sort((a, b) => b.s - a.s || a.i - b.i)
    .map((x) => x.t);
}

const newestFirst = (a: Tool, b: Tool) => time(b.addedAt) - time(a.addedAt);

function orderDirectory(tools: Tool[], sort: ToolSort = 'popular'): Tool[] {
  switch (sort) {
    case 'newest':
      return tools.filter((t) => t.joined).sort(newestFirst);
    case 'name':
      return [...tools].sort((a, b) => a.name.localeCompare(b.name));
    case 'stars':
      return tools.filter((t) => t.stars).sort((a, b) => b.stars! - a.stars!);
    case 'discussed':
      return tools.filter((t) => t.hnPoints).sort((a, b) => b.hnPoints! - a.hnPoints!);
    default:
      return rankByPopularity(tools);
  }
}

export function queryTools(
  items: Tool[],
  opts: { view?: ToolView; category?: ToolCategory | null; pricing?: Pricing | null; cost?: Cost | null; task?: TaskId | null; q?: string; sort?: ToolSort },
): Tool[] {
  const view = opts.view ?? 'popular';
  const tokens = tokenize(opts.q ?? '');
  const inView = items.filter((t) => (view === 'new' ? t.origin === 'launch' && isRecent(t) : t.origin === 'curated' || t.joined));
  // Rank the whole directory first, so a filter never changes the order.
  const ordered = view === 'new' ? inView.sort(newestFirst) : orderDirectory(inView, opts.sort);
  return ordered.filter(
    (t) =>
      (!opts.category || t.category === opts.category) &&
      (!opts.pricing || t.pricing === opts.pricing) &&
      fitsCost(t, opts.cost) &&
      (!opts.task || !!t.tasks?.includes(opts.task)) &&
      matches(toolText(t), tokens),
  );
}

const FILLER = new Set(['a', 'an', 'the', 'to', 'my', 'i', 'me', 'for', 'of', 'in', 'on', 'with', 'and', 'or', 'want', 'need', 'how', 'do', 'can', 'some', 'from', 'into', 'something', 'tool', 'tools', 'ai', 'app', 'help', 'get', 'rid', 'best', 'please', 'using', 'use', 'that', 'it']);

/** Tasks that fit what someone typed ("get rid of image background"), best first. */
export function findTasks(q: string, limit = 6): TaskId[] {
  const words = tokenize(q.replace(/[^\p{L}\p{N}\s-]/gu, ' ')).filter((w) => !FILLER.has(w) && w.length > 1);
  if (!words.length) return [];
  // Compare word beginnings so "summarizing" meets "summarise" and "photos" meets "photo".
  const stem = (w: string) => w.replace(/(ing|ies|es|ed|s|e|y)$/, '').replace(/z/g, 's');
  const hit = (word: string, text: string[]) => text.some((t) => t === word || (stem(word).length > 2 && t.startsWith(stem(word))) || (word.length > 2 && t.startsWith(word)));
  return TASK_IDS.map((id, i) => {
    const label = TASKS[id].label.toLowerCase().split(/[^a-z0-9]+/);
    const also = TASKS[id].also.split(/[^a-z0-9]+/);
    const norm = (l: string[]) => l.map((t) => t.replace(/z/g, 's'));
    const score = words.reduce((s, w) => s + (hit(w.replace(/z/g, 's'), norm(label)) ? 3 : hit(w.replace(/z/g, 's'), norm(also)) ? 2 : -0.25), 0);
    return { id, i, score };
  })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || a.i - b.i)
    .slice(0, limit)
    .map((x) => x.id);
}

/** Other tools for the same jobs: most shared tasks first, then popularity. */
export function alternatives(tool: Tool, items: Tool[], limit = 6): Tool[] {
  const tasks = new Set(tool.tasks);
  return rankByPopularity(items.filter((t) => t.origin === 'curated'))
    .filter((t) => t.id !== tool.id)
    .map((t) => ({ t, shared: (t.tasks ?? []).filter((x) => tasks.has(x)).length, same: t.category === tool.category ? 1 : 0 }))
    .filter((x) => x.shared > 0)
    .sort((a, b) => b.shared + b.same - (a.shared + a.same))
    .slice(0, limit)
    .map((x) => x.t);
}

/** The same pick for everyone on a given day, different every day until the list runs out. */
export function toolOfTheDay(items: Tool[], date = new Date()): Tool | null {
  const pool = items.filter((t) => t.origin === 'curated').sort((a, b) => a.id.localeCompare(b.id));
  if (!pool.length) return null;
  const day = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400_000);
  let step = 67;
  while (gcd(step, pool.length) !== 1) step++;
  return pool[(day * step) % pool.length];
}
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);

export type PaperView = 'trending' | 'latest' | 'alphaxiv';

export function queryPapers(items: Paper[], opts: { view?: PaperView; signalOnly?: boolean }): Paper[] {
  if ((opts.view ?? 'trending') === 'trending') {
    return items.filter((p) => (p.upvotes ?? 0) + (p.comments ?? 0) > 0).sort((a, b) => (b.score ?? 0) - (a.score ?? 0));
  }
  if (opts.view === 'alphaxiv') return items.filter((p) => p.alpha).sort((a, b) => a.alpha!.rank - b.alpha!.rank);
  // A post that exists only on alphaXiv isn't a new submission to arXiv.
  items = items.filter((p) => p.categories.length > 0 || p.upvotes !== undefined);
  const list = opts.signalOnly ? items.filter((p) => (p.upvotes ?? 0) > 0) : [...items];
  return list.sort((a, b) => time(b.publishedAt) - time(a.publishedAt));
}

export function tokenize(q: string): string[] {
  return q.toLowerCase().split(/\s+/).filter(Boolean);
}

export function matches(haystack: string, tokens: string[]): boolean {
  const h = haystack.toLowerCase();
  return tokens.every((t) => h.includes(t));
}

function rank<T>(items: T[], tokens: string[], title: (t: T) => string, body: (t: T) => string, when: (t: T) => number, limit: number): T[] {
  return items
    .map((item) => {
      const tl = title(item).toLowerCase();
      if (!matches(`${tl} ${body(item)}`, tokens)) return null;
      const score = tokens.reduce((s, t) => s + (tl.includes(t) ? 3 : 1), 0);
      return { item, score };
    })
    .filter((x): x is { item: T; score: number } => x !== null)
    .sort((a, b) => b.score - a.score || when(b.item) - when(a.item))
    .slice(0, limit)
    .map((x) => x.item);
}

export function searchAll(q: string, data: { news: NewsItem[]; tools: Tool[]; papers: Paper[] }, limit = 6): SearchResults {
  const tokens = tokenize(q);
  if (tokens.length === 0) return { query: q, news: [], tools: [], papers: [] };
  return {
    query: q,
    news: rank(data.news, tokens, (n) => n.title, (n) => `${n.summary} ${n.source}`, (n) => time(n.publishedAt), limit),
    tools: rank(data.tools, tokens, (t) => t.name, toolText, (t) => time(t.addedAt), limit),
    papers: rank(data.papers, tokens, (p) => p.title, (p) => `${p.summary} ${p.authors.join(' ')}`, (p) => time(p.publishedAt), limit),
  };
}
