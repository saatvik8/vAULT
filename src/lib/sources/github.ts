// The author's public GitHub page, for About: picture, bio, recent commits and the
// contribution calendar. The three parts are read separately. One that can't be read falls
// back to what was last seen, then to github-snapshot.json, so the card is never empty.
//
// To show someone else, change GITHUB_USER and GITHUB_REPO and replace the snapshot.

import { fetchJson, fetchText } from '../http';
import type { Commit, ContributionDay, GitHubCard, GitHubProfile } from '../types';
import { parseFeed } from '../xml';
import snapshot from './github-snapshot.json';

export const GITHUB_USER = 'saatvik8';
export const GITHUB_REPO = 'saatvik8/vAULT';
const COMMITS = 12;
const DAY = 86_400_000;

interface ApiUser {
  login?: string;
  name?: string | null;
  bio?: string | null;
  avatar_url?: string;
  html_url?: string;
  location?: string | null;
  followers?: number;
  following?: number;
  public_repos?: number;
  created_at?: string;
}

export function toProfile(u: ApiUser): GitHubProfile {
  if (!u?.login || !u.avatar_url?.startsWith('https://avatars.githubusercontent.com/')) throw new Error('unexpected response shape');
  return {
    login: u.login,
    name: u.name || u.login,
    bio: u.bio ?? '',
    avatar: u.avatar_url,
    url: `https://github.com/${u.login}`,
    location: u.location ?? '',
    followers: u.followers ?? 0,
    following: u.following ?? 0,
    repos: u.public_repos ?? 0,
    since: u.created_at ?? '',
  };
}

interface ApiCommits {
  items?: { sha?: string; html_url?: string; commit?: { message?: string; author?: { date?: string } }; repository?: { full_name?: string; private?: boolean } }[];
}

const firstLine = (message: string) => message.trim().split('\n')[0].slice(0, 160);

export function toCommits(data: ApiCommits): Commit[] {
  if (!Array.isArray(data?.items)) throw new Error('unexpected response shape');
  return data.items.flatMap((c) => {
    const date = Date.parse(c.commit?.author?.date ?? '');
    if (!c.sha || !c.repository?.full_name || c.repository.private || !c.html_url?.startsWith('https://github.com/') || Number.isNaN(date)) return [];
    return { sha: c.sha, message: firstLine(c.commit?.message ?? ''), repo: c.repository.full_name, url: c.html_url, date: new Date(date).toISOString() };
  });
}

/** The commit feed of one repository; not counted against GitHub's hourly API limit. */
export function feedToCommits(xml: string, repo: string): Commit[] {
  return parseFeed(xml).flatMap((e) => {
    const sha = /\/commit\/([0-9a-f]{40})$/.exec(e.link)?.[1];
    return sha && e.date ? { sha, message: firstLine(e.title), repo, url: e.link, date: e.date } : [];
  });
}

/** GitHub serves the calendar as a table: one <td> per day, and a tooltip that holds the count. */
export function toDays(html: string): ContributionDay[] {
  const counts = new Map<string, number>();
  for (const m of html.matchAll(/<tool-tip\b[^>]*\bfor="([^"]+)"[^>]*>\s*(No|[\d,]+)\b/g)) counts.set(m[1], m[2] === 'No' ? 0 : Number(m[2].replace(/,/g, '')));
  const days: ContributionDay[] = [];
  for (const [cell] of html.matchAll(/<td\b[^>]*\bdata-date="[^"]*"[^>]*>/g)) {
    const attr = (name: string) => new RegExp(`\\s${name}="([^"]*)"`).exec(cell)?.[1] ?? '';
    const level = Math.min(4, Number(attr('data-level')) || 0);
    if (/^\d{4}-\d\d-\d\d$/.test(attr('data-date'))) days.push({ date: attr('data-date'), level, count: counts.get(attr('id')) ?? level });
  }
  if (days.length < 300) throw new Error('unexpected response shape');
  return days.sort((a, b) => a.date.localeCompare(b.date));
}

/** What was on GitHub when this file was last updated. */
export function snapshotCard(): GitHubCard {
  const { from, to, active } = snapshot.calendar;
  const known = new Map(active.map(([date, count, level]) => [date as string, { count: count as number, level: level as number }]));
  const days: ContributionDay[] = [];
  for (let t = Date.parse(from); t <= Date.parse(to); t += DAY) {
    const date = new Date(t).toISOString().slice(0, 10);
    days.push({ date, count: 0, level: 0, ...known.get(date) });
  }
  return { profile: snapshot.profile, commits: snapshot.commits, days, fetchedAt: snapshot.seen };
}

const g = globalThis as typeof globalThis & { __vaultGitHub?: GitHubCard };

export async function loadGitHub(): Promise<GitHubCard> {
  const token = process.env.GITHUB_TOKEN;
  const auth = token ? { authorization: `Bearer ${token}` } : undefined;
  const api = 'https://api.github.com';
  const [profile, commits, days] = await Promise.allSettled([
    fetchJson<ApiUser>(`${api}/users/${GITHUB_USER}`, auth).then(toProfile),
    fetchJson<ApiCommits>(`${api}/search/commits?${new URLSearchParams({ q: `author:${GITHUB_USER}`, sort: 'author-date', order: 'desc', per_page: String(COMMITS) })}`, auth)
      .then(toCommits)
      .catch(async () => feedToCommits(await fetchText(`https://github.com/${GITHUB_REPO}/commits.atom`, 'application/atom+xml'), GITHUB_REPO)),
    fetchText(`https://github.com/users/${GITHUB_USER}/contributions`, 'text/html').then(toDays),
  ]);
  const last = g.__vaultGitHub ?? snapshotCard();
  const got = [profile, commits, days].some((r) => r.status === 'fulfilled');
  return (g.__vaultGitHub = {
    profile: profile.status === 'fulfilled' ? profile.value : last.profile,
    commits: commits.status === 'fulfilled' && commits.value.length ? commits.value.slice(0, COMMITS) : last.commits,
    days: days.status === 'fulfilled' ? days.value : last.days,
    fetchedAt: got ? new Date().toISOString() : last.fetchedAt,
  });
}
