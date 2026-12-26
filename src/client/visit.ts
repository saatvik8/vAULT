// When this reader was last here, for "since your last visit". Kept in this browser only.

import type { NewsItem, Paper, Tool } from '../lib/types';

const KEY = 'vault:visits';
/** Coming back within half an hour is still the same visit. */
const SAME_VISIT_MS = 30 * 60_000;

let previous: number | null | undefined;

function save(before: number | null, now: number): void {
  try {
    window.localStorage.setItem(KEY, JSON.stringify([before, now]));
  } catch {
    /* private browsing: every visit is the first */
  }
}

/** Start of the gap to report on, or null on a first visit. Stays the same until the page is reloaded. */
export function lastVisit(): number | null {
  if (previous !== undefined) return previous;
  let before: unknown = null;
  let latest: unknown = null;
  try {
    [before, latest] = JSON.parse(window.localStorage.getItem(KEY) ?? '[]') as unknown[];
  } catch {
    /* unreadable: treat it as a first visit */
  }
  const num = (v: unknown) => (typeof v === 'number' && v > 0 && v <= Date.now() ? v : null);
  previous = num(latest) !== null && Date.now() - num(latest)! > SAME_VISIT_MS ? num(latest) : num(before);
  const stamp = () => save(previous!, Date.now());
  stamp();
  document.addEventListener('visibilitychange', () => document.visibilityState === 'hidden' && stamp());
  return previous;
}

function list(parts: string[]): string {
  return parts.length < 2 ? parts.join('') : `${parts.slice(0, -1).join(', ')} and ${parts.at(-1)}`;
}

/** "14 new stories, 6 new tools and 9 papers since your last visit." */
export function sinceLast(before: number | null, now: number, data: { news?: NewsItem[]; tools?: Tool[]; papers?: Paper[] }): string {
  const { news, tools, papers } = data;
  if (!news || !tools || !papers) return '';
  const from = before ?? now - 86_400_000;
  const after = (iso?: string) => Date.parse(iso ?? '') > from;
  // Hard spaces, so a number never ends a line without its noun.
  const count = (n: number, one: string, many: string) => (n ? [`${n} ${n === 1 ? one : many}`.replaceAll(' ', '\u00a0')] : []);
  const parts = [
    ...count(news.filter((n) => after(n.publishedAt)).length, 'new story', 'new stories'),
    ...count(tools.filter((t) => t.origin === 'launch' && after(t.addedAt)).length, 'new tool', 'new tools'),
    ...count(papers.filter((p) => after(p.publishedAt)).length, 'paper', 'papers'),
  ];
  const when = before === null ? 'in the past day' : 'since your last visit';
  return parts.length ? `${list(parts)} ${when}.` : `Nothing new ${when}.`;
}
