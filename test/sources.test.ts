import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { after, before, test } from 'node:test';
import { find, stories } from '../src/api/sources';
import { clearCache } from '../src/lib/cache';
import { fetchPublic, isPublicAddress, PublicFetchError, publicUrl } from '../src/lib/public-fetch';
import { mergeNews } from '../src/lib/query';
import { customToNews, feedLinks, looksLikeFeed } from '../src/lib/sources/custom';
import { rss } from './fixtures';

const src = { id: 'a1', name: 'My Blog', url: 'https://blog.test/feed.xml' };
const day = (n: number) => new Date(Date.now() - n * 86400_000).toUTCString();
const item = (title: string, link: string, date = day(1)) => `<item><title>${title}</title><link>${link}</link><pubDate>${date}</pubDate><description>text</description></item>`;
const feed = (items: string, title = 'A &amp; B Blog') => `<?xml version="1.0"?><rss version="2.0"><channel><title>${title}</title>${items}</channel></rss>`;

/** Everything the server fetches is answered from here, keyed by "host/path". */
const pages: Record<string, { status?: number; body: string }> = {
  'blog.test/': { body: '<html><head><link rel="alternate" type="application/rss+xml" href="/comments/feed"><link href=\'/posts.xml?a=1&amp;b=2\' type=application/rss+xml rel=alternate></head></html>' },
  'blog.test/posts.xml?a=1&b=2': { body: feed(item('A new LLM lands', 'https://blog.test/1') + item('Garden notes', 'https://blog.test/2') + item('Old LLM', 'https://blog.test/3', day(200))) },
  'plain.test/': { body: '<html><body>No links</body></html>' },
  'plain.test/feed.xml': { body: feed(item('GPT news', 'https://plain.test/1'), '') },
  'shut.test/': { status: 403, body: '' },
  'shut.test/rss.xml': { body: feed(item('AI', 'https://shut.test/1')) },
  'none.test/': { body: '<html></html>' },
};
const server = createServer((req, res) => {
  const page = pages[(req.url ?? '').slice(1)];
  res.writeHead(page ? (page.status ?? 200) : 404);
  res.end(page?.body ?? '');
});
before(async () => {
  await new Promise<void>((r) => server.listen(0, '127.0.0.1', r));
  process.env.VAULT_UPSTREAM_REWRITE = `http://127.0.0.1:${(server.address() as { port: number }).port}`;
});
after(() => {
  delete process.env.VAULT_UPSTREAM_REWRITE;
  server.close();
});

const post = (body: unknown, headers: Record<string, string> = {}) => new Request('http://localhost:3000/api', { method: 'POST', body: JSON.stringify(body), headers });

test('only public addresses are allowed', () => {
  for (const ip of ['127.0.0.1', '10.1.2.3', '172.16.0.1', '192.168.1.1', '169.254.169.254', '100.64.0.1', '0.0.0.0', '::1', '::', 'fe80::1', 'fd00::1', '::ffff:127.0.0.1', '64:ff9b::7f00:1', '2002:7f00:1::', 'nonsense']) {
    assert.equal(isPublicAddress(ip), false, ip);
  }
  for (const ip of ['8.8.8.8', '1.1.1.1', '2606:4700:4700::1111']) assert.equal(isPublicAddress(ip), true, ip);
  for (const url of ['http://localhost/x', 'http://127.0.0.1/', 'http://2130706433/', 'http://0x7f.1/', 'http://[::1]/', 'http://[::ffff:7f00:1]/', 'http://router.local/', 'https://a.test:8080/', 'https://u:p@a.test/', 'file:///etc/passwd', 'ftp://a.test/', 'nope']) {
    assert.throws(() => publicUrl(url), PublicFetchError, url);
  }
  assert.equal(publicUrl('https://example.com/feed').href, 'https://example.com/feed');
});

test('a public name that resolves to this machine is refused', async () => {
  const saved = process.env.VAULT_UPSTREAM_REWRITE;
  delete process.env.VAULT_UPSTREAM_REWRITE;
  const dns = await import('node:dns');
  const original = dns.default.lookup;
  const fake = ((_h: string, _o: unknown, cb: (e: null, a: { address: string; family: number }[]) => void) => cb(null, [{ address: '127.0.0.1', family: 4 }])) as unknown as typeof original;
  dns.default.lookup = fake;
  const { syncBuiltinESMExports } = await import('node:module');
  syncBuiltinESMExports();
  try {
    await assert.rejects(fetchPublic('http://rebind.example.com/', '*/*'), /public internet/);
  } finally {
    dns.default.lookup = original;
    syncBuiltinESMExports();
    process.env.VAULT_UPSTREAM_REWRITE = saved;
  }
});

test('custom feeds: relative links resolve, unsafe links and future dates are dropped', () => {
  const atom = `<feed><title>T</title><entry><title>Rel</title><link href="/p/1"/><updated>${new Date().toISOString()}</updated></entry></feed>`;
  assert.equal(customToNews(atom, src)[0].url, 'https://blog.test/p/1');
  const bad = `<feed><entry><title>X</title><link href="javascript:alert(1)"/><updated>${new Date().toISOString()}</updated></entry></feed>`;
  assert.equal(customToNews(bad, src).length, 0);
  assert.equal(customToNews(feed(item('Later', 'https://blog.test/9', day(-30))), src).length, 0);
  assert.equal(customToNews(rss(), src)[0].sourceId, 'custom-a1');
  assert.ok(looksLikeFeed(rss()) && !looksLikeFeed('<!doctype html><html><feed></html>'));
});

test('hostile feeds and pages are read in bounded time', () => {
  const started = Date.now();
  customToNews(`<rss>${'<item>'.repeat(400_000)}`, src);
  customToNews(feed(`<item>${'<title>'.repeat(300_000)}</item>`.repeat(3)), src);
  feedLinks('<link '.repeat(300_000), 'https://a.test/');
  assert.ok(Date.now() - started < 6000, `${Date.now() - started}ms`);
});

test('find: follows the advertised feed, then common paths, and explains failure', async () => {
  const a = await (await find(post({ url: 'blog.test' }))).json();
  assert.deepEqual(a, { name: 'A & B Blog', url: 'https://blog.test/posts.xml?a=1&b=2', count: 2, aiCount: 1 });
  const b = await (await find(post({ url: ' https://plain.test ' }))).json();
  assert.deepEqual([b.name, b.url], ['plain.test', 'https://plain.test/feed.xml']);
  assert.equal((await (await find(post({ url: 'shut.test' }))).json()).url, 'https://shut.test/rss.xml');
  const none = await find(post({ url: 'none.test' }));
  assert.equal(none.status, 422);
  assert.match((await none.json()).error, /No RSS or Atom feed/);
  assert.equal((await find(post({ url: 'http://localhost/' }))).status, 422);
  assert.equal((await find(post({ url: 5 }))).status, 400);
  assert.equal((await find(post({ url: 'blog.test' }, { origin: 'https://evil.test', host: 'localhost:3000' }))).status, 403);
});

test('stories: AI switch per source, failures reported, merges with the main feed', async () => {
  clearCache();
  const url = 'https://blog.test/posts.xml?a=1&b=2';
  const res = await stories(post({ sources: [{ id: 'all', name: 'All', url, aiOnly: false }, { id: 'ai', name: 'AI', url, aiOnly: true }, { id: 'gone', name: 'Gone', url: 'https://gone.test/x', aiOnly: false }] }));
  const data = await res.json();
  assert.deepEqual(data.meta.sources.map((s: { ok: boolean; count: number }) => [s.ok, s.count]), [[true, 2], [true, 1], [false, 0]]);
  assert.equal(data.items[0].source, 'All');
  const hn = { ...data.items[0], sourceId: 'hn', source: 'Hacker News', points: 9, comments: 1 };
  const merged = mergeNews([hn, ...data.items]);
  assert.equal(merged.length, 2);
  assert.equal(merged.find((m) => m.id === hn.id)!.points, 9);
  assert.equal((await stories(post({ sources: Array(21).fill({}) }))).status, 400);
});
