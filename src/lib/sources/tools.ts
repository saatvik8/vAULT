// Tools: the curated directory, AI launches as they happen, and launches that did well
// enough to join the directory by themselves.

import { cached } from '../cache';
import { classifyTool, isAboutAI } from '../classify';
import { fetchJson, fetchText } from '../http';
import { hasRedis, redis } from '../redis';
import { excerpt, hashId, normalizeUrl, stripHtml } from '../text';
import type { Feed, Tool } from '../types';
import { parseFeed } from '../xml';
import { collect } from './collect';
import { hnItemUrl, searchHn, type HnHit } from './hn';
import { sampleLaunches } from './sample';
import { SEED_TOOLS } from './tools-seed';

const DAY = 86_400_000;
const newestFirst = (a: Tool, b: Tool) => Date.parse(b.addedAt!) - Date.parse(a.addedAt!);

/** "Show HN: Name – what it does" → name and one-line description. */
export function parseShowHn(title: string): { name: string; tagline: string } | null {
  const body = title.replace(/^show hn:\s*/i, '').trim();
  if (!body) return null;
  const named = splitName(body);
  if (named) return { name: named[0], tagline: sentence(named[1]) };
  // No separator: treat the whole title as the description, and don't let the name end in mid-phrase.
  const name = body.split(' ').slice(0, 4).join(' ').replace(/(\s+(a|an|the|of|on|in|to|for|from|by|at|as|and|or|with|that|your|my|is|are|its))+$/i, '');
  return { name: excerpt(name, 40), tagline: sentence(body) };
}

function splitName(body: string): [string, string] | null {
  const m = /^(.{2,48}?)\s+[–—-]\s+(.+)$/.exec(body) ?? /^(.{2,48}?)[:,]\s+(.+)$/.exec(body);
  return m && [m[1].trim(), m[2]];
}

function sentence(text: string): string {
  const t = excerpt(text.trim(), 120);
  return t.charAt(0).toUpperCase() + t.slice(1);
}

/** Places that host many projects, so their icon says nothing about the tool. */
const SHARED_HOSTS = /(^|\.)(news\.ycombinator\.com|producthunt\.com|youtube\.com|youtu\.be|medium\.com|substack\.com|x\.com|twitter\.com|linkedin\.com|reddit\.com|npmjs\.com|pypi\.org|crates\.io|arxiv\.org|apps\.apple\.com|play\.google\.com|chromewebstore\.google\.com|addons\.mozilla\.org|marketplace\.visualstudio\.com|docs\.google\.com|gitlab\.com|codeberg\.org)$/;

const hostOf = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, '').toLowerCase();
  } catch {
    return '';
  }
};

/** The icon of the site a launch links to; /api/logo looks it up. */
export function siteLogo(url: string): string | undefined {
  const host = hostOf(url);
  if (/^(gist\.)?github\.com$/.test(host)) return '/logos/_github.webp';
  if (host === 'huggingface.co') return '/logos/hugging-face.webp';
  return host && !SHARED_HOSTS.test(host) ? `/api/logo?host=${host}` : undefined;
}

export function hitsToLaunches(hits: HnHit[], limit = 60): Tool[] {
  const tools: Tool[] = [];
  for (const hit of hits) {
    if (!hit.title || !hit.created_at || !/^show hn:/i.test(hit.title) || !isAboutAI(hit.title) || UNWANTED.test(hit.title)) continue;
    const parsed = parseShowHn(hit.title);
    if (!parsed) continue;
    const discussionUrl = hnItemUrl(hit.objectID);
    const url = hit.url || discussionUrl;
    const logo = siteLogo(url);
    tools.push({
      id: `launch-${hit.objectID}`,
      name: parsed.name,
      tagline: parsed.tagline,
      category: classifyTool(hit.title),
      pricing: 'unknown',
      url,
      origin: 'launch',
      via: 'Show HN',
      ...(logo && { logo }),
      addedAt: new Date(hit.created_at).toISOString(),
      points: hit.points ?? 0,
      comments: hit.num_comments ?? 0,
      discussionUrl,
    });
  }
  return tools.sort(newestFirst).slice(0, limit);
}

/** Product Hunt's public feed of recent launches; keeps the ones that mention AI. */
export function productHuntToLaunches(xml: string): Tool[] {
  const tools: Tool[] = [];
  for (const entry of parseFeed(xml)) {
    const tagline = sentence(stripHtml(entry.summaryHtml).replace(/\s*Discussion\s*\|\s*Link\s*$/i, ''));
    const about = `${entry.title} ${tagline}`;
    if (!entry.title || !entry.date || !/^https?:\/\//.test(entry.link) || !isAboutAI(about) || UNWANTED.test(about)) continue;
    const post = /\bPost\/(\d+)$/.exec(entry.id)?.[1] ?? /producthunt\.com\/r\/p\/(\d+)/.exec(entry.summaryHtml)?.[1];
    tools.push({
      id: `launch-ph-${hashId(normalizeUrl(entry.link))}`,
      name: excerpt(entry.title, 60),
      tagline,
      category: classifyTool(tagline),
      pricing: 'unknown',
      url: entry.link,
      origin: 'launch',
      via: 'Product Hunt',
      ...(post && { logo: `/api/logo?ph=${post}` }),
      addedAt: entry.date,
    });
  }
  return tools;
}

// ── Joining the directory ───────────────────────────────────────────────────────────
//
// New tools join without anyone adding a row: Show HN launches that earned at least
// JOIN_POINTS points in the past year, and AI repositories on GitHub created in the past
// JOIN_MONTHS months that already have JOIN_STARS stars. They are marked as not reviewed.
// To review one properly, give it a row in tools-seed.ts; the automatic entry then goes.

const JOIN_POINTS = 100;
const JOIN_STARS = 5000;
const JOIN_MONTHS = 6;
const JOIN_LIMIT = 60;

/** Reading matter and parts for developers, not tools to use. */
const NOT_A_TOOL = /\b(awesome|curated|list of|collection|courses?|tutorials?|roadmap|interview|books?|handbook|guides?|cheat ?sheets?|papers?|examples?|datasets?|prompts?|leak(s|ed)?|templates?|boilerplate|skills?|from scratch|explained|lessons?|postmortem|visuali[sz]ation of)\b/i;
/** Things this site doesn't point people to, wherever they come from. */
const UNWANTED = /\b(nsfw|porn\w*|nud(e|es|ify)|undress\w*|jailbreak\w*|deepfakes?|crack(ed|s)|pirat(ed|e|ing)|keygen|malware|casino|gambling|sports ?betting)\b/i;

/** Well-received Show HN launches with a proper name and a site of their own. */
export function hitsToNewcomers(hits: HnHit[]): Tool[] {
  const good = hits.filter((h) => {
    const named = splitName((h.title ?? '').replace(/^show hn:\s*/i, '').trim());
    return (
      (h.points ?? 0) >= JOIN_POINTS &&
      !!h.url &&
      !!named &&
      named[0].split(' ').length <= 4 &&
      !/^(i|we|my|our|a|an|the|how|why|using|turn|run|make|build|built|show|open[- ]source)\b/i.test(named[0]) &&
      !NOT_A_TOOL.test(h.title!)
    );
  });
  return hitsToLaunches(good, Infinity)
    .sort((a, b) => b.points! - a.points!)
    .slice(0, JOIN_LIMIT)
    .map((t) => ({ ...t, joined: true, hnPoints: t.points }));
}

export interface GitHubRepo {
  id: number;
  name: string;
  full_name: string;
  html_url: string;
  description: string | null;
  homepage: string | null;
  stargazers_count: number;
  created_at: string;
  archived?: boolean;
  fork?: boolean;
  owner?: { type?: string; avatar_url?: string };
  license?: { spdx_id?: string | null } | null;
}

const OPEN_LICENSE = /^(MIT|Apache|GPL|AGPL|LGPL|BSD|MPL|ISC|Unlicense|0BSD)/;

export function reposToNewcomers(repos: GitHubRepo[]): Tool[] {
  const tools: Tool[] = [];
  for (const r of repos) {
    // Emoji and :codes: are common in descriptions and mean nothing here.
    const about = (r?.description ?? '').replace(/[\p{Extended_Pictographic}\u200d\ufe0f]|:[a-z_]+:/gu, '').replace(/\s+/g, ' ').trim();
    const letters = about.match(/\p{L}/gu) ?? [];
    if (r?.archived || r?.fork || !r?.html_url?.startsWith('https://github.com/') || !(r.stargazers_count >= JOIN_STARS) || about.length < 15) continue;
    if (letters.filter((c) => /\p{Script=Latin}/u.test(c)).length < letters.length * 0.9) continue;
    const text = `${r.name.replace(/[-_]/g, ' ')} ${about}`;
    if (NOT_A_TOOL.test(text) || UNWANTED.test(text)) continue;
    const site = /^https:\/\//.test(r.homepage ?? '') && !SHARED_HOSTS.test(hostOf(r.homepage!)) ? r.homepage! : undefined;
    // An organisation's picture is its logo; a person's is often their face.
    const logo = r.owner?.type === 'Organization' && r.owner.avatar_url?.startsWith('https://avatars.githubusercontent.com/') ? r.owner.avatar_url : siteLogo(site ?? r.html_url);
    tools.push({
      id: `launch-gh-${r.id}`,
      name: excerpt(r.name, 40),
      tagline: sentence(about),
      category: classifyTool(text),
      pricing: OPEN_LICENSE.test(r.license?.spdx_id ?? '') ? 'free' : 'unknown',
      url: site ?? r.html_url,
      origin: 'launch',
      via: 'GitHub',
      ...(logo && { logo }),
      repo: r.full_name,
      stars: r.stargazers_count,
      addedAt: new Date(r.created_at).toISOString(),
      joined: true,
    });
  }
  return tools;
}

async function fromGitHub(): Promise<Tool[]> {
  const since = new Date(Date.now() - JOIN_MONTHS * 30 * DAY).toISOString().slice(0, 10);
  const token = process.env.GITHUB_TOKEN;
  const found = new Map<number, GitHubRepo>();
  // One at a time: GitHub allows only a few searches a minute without a token.
  for (const topic of ['ai', 'llm', 'ai-agents']) {
    const q = new URLSearchParams({ q: `topic:${topic} stars:>=${JOIN_STARS} created:>=${since}`, sort: 'stars', order: 'desc', per_page: '40' });
    const data = await fetchJson<{ items?: GitHubRepo[] }>(`https://api.github.com/search/repositories?${q}`, token ? { authorization: `Bearer ${token}` } : undefined);
    for (const r of data.items ?? []) found.set(r.id, r);
  }
  return reposToNewcomers([...found.values()].sort((a, b) => b.stargazers_count - a.stargazers_count)).slice(0, JOIN_LIMIT);
}

export async function loadNewcomers(): Promise<Tool[]> {
  const found = await Promise.allSettled([
    searchHn({ tag: 'show_hn', terms: ['AI', 'LLM', 'agent', 'GPT', 'Claude', 'MCP'], minPoints: JOIN_POINTS - 1, sinceDays: 365, perTerm: 100 }).then(hitsToNewcomers),
    fromGitHub(),
  ]);
  const ok = found.filter((f): f is PromiseFulfilledResult<Tool[]> => f.status === 'fulfilled');
  if (!ok.length) throw (found[0] as PromiseRejectedResult).reason;
  return ok.flatMap((f) => f.value);
}

const nameKey = (name: string) => name.toLowerCase().replace(/\.(ai|io|com|dev|app)$/, '').replace(/[^\p{L}\p{N}]/gu, '');

/** What identifies a tool: its name, its repository, and its site when that isn't shared. */
function keysOf(t: Tool): string[] {
  const host = hostOf(t.url);
  const repo = t.repo ?? /^https:\/\/github\.com\/([\w.-]+\/[\w.-]+)/.exec(t.url)?.[1];
  return [`n:${nameKey(t.name)}`, ...(t.was ? [`n:${nameKey(t.was)}`] : []), ...(repo ? [`r:${repo.toLowerCase()}`] : []), ...(host && host !== 'github.com' && !SHARED_HOSTS.test(host) ? [`h:${host}`] : [])];
}

/**
 * One entry per launch (Product Hunt sometimes lists a product twice, and a recent launch
 * can also have joined), and nothing joins that the directory already has.
 */
export function tidy(items: Tool[]): Tool[] {
  const curated = items.filter((t) => t.origin === 'curated');
  const known = new Set(curated.flatMap(keysOf));
  const launches = new Map<string, Tool>();
  for (const t of items) {
    if (t.origin !== 'launch') continue;
    if (!t.joined) {
      if (!launches.has(t.id)) launches.set(t.id, t);
      continue;
    }
    const keys = keysOf(t);
    if (keys.some((k) => known.has(k))) continue;
    keys.forEach((k) => known.add(k));
    launches.set(t.id, t);
  }
  return [...curated, ...launches.values()];
}

/**
 * Product Hunt's feed reaches back a day or two. With a database connected, launches are
 * remembered for a month, so the list keeps growing.
 */
const MEMORY = 'vault:launches';
async function remember(fresh: Tool[]): Promise<Tool[]> {
  if (!hasRedis()) return fresh;
  try {
    const kept = JSON.parse((await redis<string>('GET', MEMORY)) ?? '[]') as Tool[];
    const all = [...new Map([...kept, ...fresh].map((t) => [t.id, t])).values()].filter((t) => Date.parse(t.addedAt!) > Date.now() - 30 * DAY).sort(newestFirst).slice(0, 250);
    if (all.length !== kept.length || all.some((t, i) => t.id !== kept[i].id)) await redis('SET', MEMORY, JSON.stringify(all));
    return all;
  } catch {
    return fresh; // the list is a bonus; never lose today's launches over it
  }
}

export async function loadTools(): Promise<Feed<Tool>> {
  const { items, sources } = await collect<Tool>(
    [
      { id: 'curated', name: 'Curated list', load: async () => SEED_TOOLS },
      {
        id: 'show-hn',
        name: 'Show HN launches',
        load: async () =>
          hitsToLaunches(await searchHn({ tag: 'show_hn', terms: ['AI', 'LLM', 'agent', 'GPT', 'Claude'], minPoints: 15, sinceDays: 30 })),
      },
      {
        id: 'product-hunt',
        name: 'Product Hunt',
        load: async () => remember(productHuntToLaunches(await fetchText('https://www.producthunt.com/feed', 'application/atom+xml, application/xml'))),
      },
      // These change slowly, so they are looked up a few times a day.
      { id: 'newcomers', name: 'New tools (Show HN, GitHub)', load: () => cached('newcomers', 6 * 3600_000, loadNewcomers) },
    ],
    'tools',
  );
  const launches = sources.filter((s) => s.id !== 'curated');
  const list = tidy(items);
  return {
    // The curated list is always available; if every launch source fails, show labelled placeholders for "New".
    items: launches.some((s) => s.ok || s.savedAt) ? list : [...list, ...sampleLaunches()],
    meta: { fetchedAt: new Date().toISOString(), mode: launches.every((s) => s.ok) ? 'live' : 'partial', sources },
  };
}
