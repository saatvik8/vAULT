// The author's public GitHub page, for About: picture, bio and the contribution calendar.
// The two parts are read separately. One that can't be read falls back to what was last
// seen, then to github-snapshot.json, so the card is never empty.
//
// To show someone else, change GITHUB_USER and replace the snapshot.

import { fetchJson, fetchText } from '../http';
import type { ContributionDay, GitHubCard, GitHubProfile } from '../types';
import snapshot from './github-snapshot.json';

export const GITHUB_USER = 'saatvik8';
const DAY = 86_400_000;

interface ApiUser {
  login?: string;
  name?: string | null;
  bio?: string | null;
  avatar_url?: string;
}

export function toProfile(u: ApiUser): GitHubProfile {
  if (!u?.login || !u.avatar_url?.startsWith('https://avatars.githubusercontent.com/')) throw new Error('unexpected response shape');
  return {
    login: u.login,
    name: u.name || u.login,
    bio: u.bio ?? '',
    avatar: u.avatar_url,
    url: `https://github.com/${u.login}`,
  };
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
  return { profile: snapshot.profile, days, fetchedAt: snapshot.seen };
}

const g = globalThis as typeof globalThis & { __vaultGitHub?: GitHubCard };

export async function loadGitHub(): Promise<GitHubCard> {
  const token = process.env.GITHUB_TOKEN;
  const auth = token ? { authorization: `Bearer ${token}` } : undefined;
  const [profile, days] = await Promise.allSettled([
    fetchJson<ApiUser>(`https://api.github.com/users/${GITHUB_USER}`, auth).then(toProfile),
    fetchText(`https://github.com/users/${GITHUB_USER}/contributions`, 'text/html').then(toDays),
  ]);
  const last = g.__vaultGitHub ?? snapshotCard();
  const got = [profile, days].some((r) => r.status === 'fulfilled');
  return (g.__vaultGitHub = {
    profile: profile.status === 'fulfilled' ? profile.value : last.profile,
    days: days.status === 'fulfilled' ? days.value : last.days,
    fetchedAt: got ? new Date().toISOString() : last.fetchedAt,
  });
}
