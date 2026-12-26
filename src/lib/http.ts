// One place for outbound requests: timeout, identifying User-Agent, uniform errors.

const TIMEOUT_MS = 8000;
export const USER_AGENT = `Vault/0.1 (AI news reader; ${process.env.VAULT_CONTACT ?? 'contact not set'})`;

export function target(url: string): string {
  // Test hook: VAULT_UPSTREAM_REWRITE=http://127.0.0.1:4999 sends every request to a
  // local mock as /<host>/<path>. Never set this in production.
  const base = process.env.VAULT_UPSTREAM_REWRITE;
  if (!base) return url;
  const u = new URL(url);
  return `${base.replace(/\/$/, '')}/${u.host}${u.pathname}${u.search}`;
}

/** Fetch as text, with one more try when the source hiccups quickly (dropped connection, 5xx). */
export async function fetchText(url: string, accept = '*/*', headers: Record<string, string> = {}): Promise<string> {
  const started = Date.now();
  try {
    return await once(url, { ...headers, accept });
  } catch (err) {
    const retry = /^(network error|HTTP 5)/.test((err as Error).message) && Date.now() - started < 3000;
    if (!retry) throw err;
    await new Promise((r) => setTimeout(r, 300));
    return once(url, { ...headers, accept });
  }
}

async function once(url: string, headers: Record<string, string>): Promise<string> {
  const res = await request(url, { headers });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.text();
}

/** The response as it came, whatever its status. */
export async function request(url: string, init: { headers?: Record<string, string>; redirect?: RequestRedirect } = {}): Promise<Response> {
  if (process.env.VAULT_OFFLINE === '1') throw new Error('offline mode (VAULT_OFFLINE=1)');
  try {
    return await fetch(target(url), {
      headers: { 'user-agent': USER_AGENT, ...init.headers },
      signal: AbortSignal.timeout(TIMEOUT_MS),
      redirect: init.redirect ?? 'follow',
      cache: 'no-store', // Vault has its own cache (src/lib/cache.ts)
    });
  } catch (err) {
    const e = err as Error & { cause?: { code?: string } };
    if (e.name === 'TimeoutError') throw new Error(`timed out after ${TIMEOUT_MS / 1000}s`);
    throw new Error(e.cause?.code ? `network error (${e.cause.code})` : 'network error');
  }
}

export async function fetchJson<T>(url: string, headers?: Record<string, string>): Promise<T> {
  const text = await fetchText(url, 'application/json', headers);
  try {
    return JSON.parse(text) as T;
  } catch {
    throw new Error('response was not valid JSON');
  }
}
