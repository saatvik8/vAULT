// A tiny client for Redis over HTTP (Upstash, which is what Vercel's Redis storage gives
// you). Active only when its address and token are in the environment, which Vercel fills
// in when a database is connected to the project.

function config(): { url: string; token: string } | null {
  // Vercel lets you put a prefix in front of these names when connecting the database.
  for (const [url, token] of [
    ['KV_REST_API_URL', 'KV_REST_API_TOKEN'],
    ['UPSTASH_REDIS_REST_URL', 'UPSTASH_REDIS_REST_TOKEN'],
  ]) {
    const key = Object.keys(process.env).find((k) => k === url || k.endsWith(`_${url}`));
    const secret = key && process.env[key.slice(0, key.length - url.length) + token];
    if (key && process.env[key] && secret) return { url: process.env[key]!.replace(/\/$/, ''), token: secret };
  }
  return null;
}

export const hasRedis = () => config() !== null;

type Arg = string | number;

async function send(path: string, payload: unknown): Promise<unknown> {
  const c = config();
  if (!c) throw new Error('no Redis database is connected');
  const res = await fetch(c.url + path, {
    method: 'POST',
    headers: { authorization: `Bearer ${c.token}`, 'content-type': 'application/json' },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(8000),
    cache: 'no-store',
  });
  const data = (await res.json().catch(() => ({}))) as { error?: string };
  if (!res.ok || data.error) throw new Error(`Redis: ${data.error ?? `HTTP ${res.status}`}`);
  return data;
}

export async function redis<T>(...command: Arg[]): Promise<T | null> {
  return ((await send('', command)) as { result: T | null }).result;
}

/** Several commands in one request, run in order. */
export async function redisPipeline(commands: Arg[][]): Promise<unknown[]> {
  return ((await send('/pipeline', commands)) as { result?: unknown; error?: string }[]).map((r) => {
    if (r.error) throw new Error(`Redis: ${r.error}`);
    return r.result;
  });
}
