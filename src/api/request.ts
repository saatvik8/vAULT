// Shared pieces for endpoints that accept input: JSON replies, same-origin check, body
// size limit and rate limiting.

import { hasRedis, redisPipeline } from '../lib/redis';

export type Handler = (req: Request) => Promise<Response>;

export function json(body: unknown, status = 200, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers },
  });
}

/** Browsers send Origin on cross-site POST/PUT; reject when it isn't this site. */
function sameOrigin(req: Request): boolean {
  const origin = req.headers.get('origin');
  if (!origin) return true;
  const host = req.headers.get('x-forwarded-host') ?? req.headers.get('host');
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export function guard(handler: Handler): Handler {
  return async (req) => {
    try {
      if (req.method !== 'GET' && !sameOrigin(req)) return json({ error: 'Cross-site request refused.' }, 403);
      return await handler(req);
    } catch (err) {
      console.error('[api]', new URL(req.url).pathname, err);
      return json({ error: 'Something went wrong. Try again.' }, 500);
    }
  };
}

export async function body(req: Request, maxBytes: number): Promise<Record<string, unknown> | null> {
  const text = await req.text();
  if (text.length > maxBytes) return null;
  try {
    const parsed = JSON.parse(text) as unknown;
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? (parsed as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

/* ── Rate limiting (per process; use a shared store when running several instances) ── */

const attempts = new Map<string, { count: number; reset: number }>();
const WINDOW_MS = 15 * 60_000;

export function limited(key: string, max: number): boolean {
  const now = Date.now();
  if (attempts.size > 5000) for (const [k, v] of attempts) if (v.reset < now) attempts.delete(k);
  const entry = attempts.get(key);
  if (!entry || entry.reset < now) {
    attempts.set(key, { count: 1, reset: now + WINDOW_MS });
    return false;
  }
  return ++entry.count > max;
}

/** Like `limited`, but counted across every server process when a database is connected. */
export async function limitedEverywhere(key: string, max: number): Promise<boolean> {
  if (!hasRedis()) return limited(key, max);
  try {
    const name = `vault:rate:${key}`;
    const [, count] = await redisPipeline([
      ['SET', name, 0, 'EX', WINDOW_MS / 1000, 'NX'],
      ['INCR', name],
    ]);
    return Number(count) > max;
  } catch {
    return limited(key, max);
  }
}

export const clientIp = (req: Request) => (req.headers.get('x-forwarded-for') ?? 'local').split(',')[0].trim();
