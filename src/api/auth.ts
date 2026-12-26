// Account and library endpoints. Same `(Request) => Response` shape as handlers.ts.

import { cleanUsername, isClock, MAX_USERNAME, nameFromEmail } from '../lib/account';
import { createToken, currentUser, DUMMY_HASH, hashPassword, sessionCookie, verifyPassword } from '../lib/auth/session';
import { accountsAvailable, getStore, type User, type UserSettings } from '../lib/auth/store';
import { MAX_SOURCES } from '../lib/types';
import { body, clientIp, guard, json, limitedEverywhere, type Handler } from './request';

function credentials(data: Record<string, unknown> | null): { email: string; password: string } | null {
  if (!data || typeof data.email !== 'string' || typeof data.password !== 'string') return null;
  return { email: data.email.trim().toLowerCase(), password: data.password };
}

const publicUser = (u: User) => ({ id: u.id, email: u.email, username: u.username ?? nameFromEmail(u.email), clock: u.clock ?? null });

const BAD_USERNAME = `Choose a username of 1 to ${MAX_USERNAME} characters.`;

/* ── Handlers ─────────────────────────────────────────────────────────── */

const NO_ACCOUNTS = 'Accounts aren’t set up on this site yet. Continue as a guest; your items stay in this browser.';

export const register: Handler = guard(async (req) => {
  if (!accountsAvailable()) return json({ error: NO_ACCOUNTS }, 503);
  if (await limitedEverywhere(`register:${clientIp(req)}`, 10)) return json({ error: 'Too many attempts. Try again in a few minutes.' }, 429);
  const data = await body(req, 2000);
  const input = credentials(data);
  if (!input) return json({ error: 'Enter an email and a password.' }, 400);
  const username = cleanUsername(data!.username);
  if (!username) return json({ error: BAD_USERNAME }, 400);
  if (input.email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email)) return json({ error: 'Enter a valid email address.' }, 400);
  if (input.password.length < 8) return json({ error: 'Use a password of at least 8 characters.' }, 400);
  if (input.password.length > 200) return json({ error: 'Use a password of 200 characters or fewer.' }, 400);

  const user = await getStore().createUser(input.email, await hashPassword(input.password), username);
  if (!user) return json({ error: 'An account with this email already exists. Log in instead.' }, 409);
  return json({ user: publicUser(user) }, 201, { 'set-cookie': sessionCookie(req, await createToken(user.id)) });
});

export const login: Handler = guard(async (req) => {
  if (!accountsAvailable()) return json({ error: NO_ACCOUNTS }, 503);
  const input = credentials(await body(req, 2000));
  if (!input) return json({ error: 'Enter your email and password.' }, 400);
  if (await limitedEverywhere(`login:${clientIp(req)}:${input.email}`, 10)) return json({ error: 'Too many attempts. Try again in a few minutes.' }, 429);

  const user = await getStore().findByEmail(input.email);
  const ok = await verifyPassword(input.password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !ok) return json({ error: 'Email or password is incorrect.' }, 401);
  return json({ user: publicUser(user) }, 200, { 'set-cookie': sessionCookie(req, await createToken(user.id)) });
});

export const logout: Handler = guard(async (req) => json({ ok: true }, 200, { 'set-cookie': sessionCookie(req, null) }));

export const me: Handler = guard(async (req) => {
  if (!accountsAvailable()) return json({ user: null });
  const user = await currentUser(req);
  return json({ user: user ? publicUser(user) : null });
});

/** Account settings: send only what changes. */
export const updateMe: Handler = guard(async (req) => {
  const user = await currentUser(req);
  if (!user) return json({ error: 'Your session has ended. Log in again.' }, 401);
  const data = await body(req, 2000);
  const settings: UserSettings = {};
  if (data?.username !== undefined) {
    const username = cleanUsername(data.username);
    if (!username) return json({ error: BAD_USERNAME }, 400);
    settings.username = username;
  }
  if (data?.clock !== undefined) {
    if (!isClock(data.clock)) return json({ error: 'That clock isn’t available.' }, 400);
    settings.clock = data.clock;
  }
  if (!Object.keys(settings).length) return json({ error: 'Nothing to change.' }, 400);
  const saved = await getStore().updateUser(user.id, settings);
  return saved ? json({ user: publicUser(saved) }) : json({ error: 'Your session has ended. Log in again.' }, 401);
});

/* ── Library ──────────────────────────────────────────────────────────── */

const str = (v: unknown, max: number): v is string => typeof v === 'string' && v.length <= max;

/** Accept only the known shape, so the server never stores arbitrary client data. */
function cleanVault(data: Record<string, unknown> | null) {
  if (!data || !Array.isArray(data.items) || !Array.isArray(data.collections)) return null;
  if (data.items.length > 2000 || data.collections.length > 200) return null;
  const collections = [];
  for (const c of data.collections as Record<string, unknown>[]) {
    if (!c || !str(c.id, 64) || !str(c.name, 60) || !str(c.createdAt, 40)) return null;
    collections.push({ id: c.id, name: c.name, createdAt: c.createdAt });
  }
  const items = [];
  for (const i of data.items as Record<string, unknown>[]) {
    if (!i || !str(i.key, 200) || !str(i.id, 190) || !str(i.title, 500) || !str(i.url, 2000) || !str(i.subtitle, 1000) || !str(i.savedAt, 40) || !str(i.note, 2000)) return null;
    if (i.kind !== 'news' && i.kind !== 'tool' && i.kind !== 'paper') return null;
    if (i.url && !/^https?:\/\//i.test(i.url)) return null;
    if (!Array.isArray(i.collectionIds) || i.collectionIds.length > 200 || !i.collectionIds.every((c) => str(c, 64))) return null;
    items.push({ key: i.key, kind: i.kind, id: i.id, title: i.title, url: i.url, subtitle: i.subtitle, savedAt: i.savedAt, note: i.note, collectionIds: i.collectionIds });
  }
  // Absent in libraries saved before custom sources existed.
  const list = data.sources ?? [];
  if (!Array.isArray(list) || list.length > MAX_SOURCES) return null;
  const sources = [];
  for (const s of list as Record<string, unknown>[]) {
    if (!s || !str(s.id, 64) || !str(s.name, 60) || !str(s.url, 2000) || !str(s.addedAt, 40) || typeof s.aiOnly !== 'boolean') return null;
    if (!/^https?:\/\//i.test(s.url)) return null;
    sources.push({ id: s.id, name: s.name, url: s.url, aiOnly: s.aiOnly, addedAt: s.addedAt });
  }
  return { items, collections, sources };
}

export const getVault: Handler = guard(async (req) => {
  const user = await currentUser(req);
  if (!user) return json({ error: 'Log in to load your library.' }, 401);
  return json((await getStore().getVault(user.id)) ?? { items: [], collections: [], sources: [] });
});

export const putVault: Handler = guard(async (req) => {
  const user = await currentUser(req);
  if (!user) return json({ error: 'Log in to save to your library.' }, 401);
  const state = cleanVault(await body(req, 1_500_000));
  if (!state) return json({ error: 'That library data wasn’t valid or was too large.' }, 400);
  await getStore().putVault(user.id, state);
  return json({ ok: true });
});
