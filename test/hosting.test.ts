import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { after, before, test } from 'node:test';
import { getVault, login, me, putVault, register, updateMe } from '../src/api/auth';
import { cached, clearCache } from '../src/lib/cache';
import { alternatives, findTasks, queryTools, toolOfTheDay } from '../src/lib/query';
import { collect, modeOf } from '../src/lib/sources/collect';
import { RSS_SOURCES, rssToNews } from '../src/lib/sources/news';
import { productHuntToLaunches } from '../src/lib/sources/tools';
import { SEED_TOOLS } from '../src/lib/sources/tools-seed';
import { TASK_IDS } from '../src/lib/tool-tasks';

/** Just enough of Upstash's HTTP API. */
const db = new Map<string, string>();
function run([cmd, key, ...args]: string[]): unknown {
  if (cmd === 'GET') return db.get(key) ?? null;
  if (cmd === 'DEL') return db.delete(key) ? 1 : 0;
  if (cmd === 'INCR') return db.set(key, String(Number(db.get(key) ?? 0) + 1)) && Number(db.get(key));
  if (cmd === 'SET') return args.includes('NX') && db.has(key) ? null : db.set(key, String(args[0])) && 'OK';
  throw new Error(cmd);
}
const server = createServer((req, res) => {
  let text = '';
  req.on('data', (c) => (text += c));
  req.on('end', () => {
    if (req.headers.authorization !== 'Bearer t') return res.writeHead(401).end('{"error":"WRONGPASS"}');
    const body = JSON.parse(text);
    res.end(JSON.stringify(req.url === '/pipeline' ? body.map((c: string[]) => ({ result: run(c) })) : { result: run(body) }));
  });
});
before(() => new Promise<void>((r) => server.listen(0, '127.0.0.1', r)));
after(() => server.close());

const post = (body: unknown, cookie = '', method = 'POST') => new Request('https://vault.test/api', { method, body: JSON.stringify(body), headers: { cookie } });

test('on Vercel without a database, accounts say so instead of losing data', async () => {
  process.env.VERCEL = '1';
  const res = await register(post({ email: 'a@b.co', password: 'password1' }));
  assert.equal(res.status, 503);
  assert.match((await res.json()).error, /guest/);
  assert.deepEqual(await (await me(new Request('https://vault.test/api'))).json(), { user: null });
});

test('accounts work through the database, including a prefixed variable name', async () => {
  const { port } = server.address() as { port: number };
  process.env.STORAGE_KV_REST_API_URL = `http://127.0.0.1:${port}`;
  process.env.STORAGE_KV_REST_API_TOKEN = 't';
  const user = { email: 'A@b.co', password: 'password1', username: ' Ada  B ' };
  assert.equal((await register(post({ ...user, username: '' }))).status, 400, 'a username is needed');
  const made = await register(post(user));
  assert.equal(made.status, 201);
  assert.equal((await made.json()).user.username, 'Ada B');
  assert.equal((await register(post(user))).status, 409, 'email taken');
  assert.equal([...db.keys()].filter((k) => k.startsWith('vault:user:')).length, 1, 'no leftover record');
  assert.ok(![...db.values()].some((v) => v.includes('password1')));
  assert.equal((await login(post({ ...user, password: 'wrong-one' }))).status, 401);
  const cookie = (await login(post(user))).headers.get('set-cookie')!.split(';')[0];
  const mine = async () => (await (await me(new Request('https://vault.test/api', { headers: { cookie } }))).json()).user;
  const change = (settings: unknown, as = cookie) => updateMe(post(settings, as, 'PATCH'));
  assert.equal((await mine()).clock, null, 'no clock chosen yet');
  assert.equal((await change({ clock: 'arcade' })).status, 200);
  assert.equal((await change({ username: 'Arya' })).status, 200);
  assert.deepEqual([(await mine()).username, (await mine()).clock], ['Arya', 'arcade']);
  assert.deepEqual([(await change({ clock: 'sundial' })).status, (await change({ username: ' ' })).status, (await change({ email: 'x@y.co' })).status, (await change({ clock: 'flip' }, '')).status], [400, 400, 400, 401]);
  assert.equal((await mine()).email, 'a@b.co', 'only settings can be changed');
  assert.equal((await login(post(user))).status, 200, 'the password still works');
  // an account from before usernames
  const [key, old] = [...db].find(([k]) => k.startsWith('vault:user:'))!;
  db.set(key, JSON.stringify({ ...JSON.parse(old), username: undefined }));
  assert.equal((await mine()).username, 'a');
  const library = { items: [], collections: [{ id: 'c', name: 'C', createdAt: '2026' }], sources: [] };
  assert.equal((await putVault(post(library, cookie, 'PUT'))).status, 200);
  assert.deepEqual(await (await getVault(new Request('https://vault.test/api', { headers: { cookie } }))).json(), library);
  for (let i = 0; i < 9; i++) await login(post({ ...user, password: 'wrong-one' }));
  assert.equal((await login(post(user))).status, 429, 'limit is counted in the database');
});

test('cache: placeholders and very old entries are refreshed before answering', async () => {
  clearCache();
  let n = 0;
  const load = async () => ++n;
  await cached('p', 1, load, () => false);
  await new Promise((r) => setTimeout(r, 5));
  assert.equal(await cached('p', 1, load, () => false), 2);
  await new Promise((r) => setTimeout(r, 5));
  assert.equal(await cached('p', 1, async () => Promise.reject(new Error('down')), () => false), 2, 'falls back when the refresh fails');
});

test('a failing source keeps showing its last stories', async () => {
  const ok = { id: 's', name: 'S', load: async () => ['story'] };
  const bad = { id: 's', name: 'S', load: async () => Promise.reject(new Error('HTTP 503')) };
  await collect([ok], 'test');
  const now = await collect([bad], 'test');
  assert.deepEqual(now.items, ['story']);
  assert.equal(now.sources[0].ok, false);
  assert.ok(now.sources[0].savedAt);
  assert.equal(modeOf(now.sources), 'partial');
  assert.deepEqual((await collect([bad])).items, [], 'never shared for sources without an area');
});

test('all 25 news feeds are listed once; Google News titles are tidied', () => {
  assert.equal(RSS_SOURCES.length, 25);
  assert.equal(new Set(RSS_SOURCES.map((s) => s.id)).size, 25);
  const xml = `<rss><item><title>Chips get faster - AI News</title><link>https://news.google.com/rss/articles/x</link><pubDate>${new Date().toUTCString()}</pubDate><description>Chips get faster AI News</description></item></rss>`;
  const [item] = rssToNews(xml, { id: 'ai-news', name: 'AI News', aiOnly: true });
  assert.deepEqual([item.title, item.summary], ['Chips get faster', '']);
});

test('Product Hunt launches: AI only, tidy tagline', () => {
  const entry = (t: string, d: string) => `<entry><title>${t}</title><link rel="alternate" href="https://www.producthunt.com/products/${t}"/><published>${new Date().toISOString()}</published><content type="html">&lt;p&gt;${d}&lt;/p&gt;&lt;p&gt;Discussion | Link&lt;/p&gt;</content></entry>`;
  const got = productHuntToLaunches(`<feed>${entry('Alpha', 'teach your coding agent taste')}${entry('Beta', 'live stream your drone')}</feed>`);
  assert.deepEqual(got.map((t) => [t.name, t.tagline, t.via]), [['Alpha', 'Teach your coding agent taste', 'Product Hunt']]);
});

test('tool directory: complete rows, every task covered, search by task', () => {
  assert.ok(SEED_TOOLS.length >= 300, String(SEED_TOOLS.length));
  assert.equal(new Set(SEED_TOOLS.map((t) => t.slug)).size, SEED_TOOLS.length);
  assert.equal(new Set(SEED_TOOLS.map((t) => t.url)).size, SEED_TOOLS.length, 'no address listed twice');
  for (const t of SEED_TOOLS) assert.ok(t.goodFor && t.tasks?.length && t.platforms?.every(Boolean), t.name);
  for (const id of TASK_IDS) assert.ok(queryTools(SEED_TOOLS, { task: id }).length >= 2, id);
  for (const [typed, want] of [['get rid of image background', 'background'], ['summarize a pdf', 'summarise-pdf'], ['write an essay', 'write-text'], ['make a logo', 'design'], ['take notes in zoom', 'meetings'], ['song', 'music'], ['transcribing a podcast', 'transcribe'], ['powerpoint', 'slides'], ['remove background from a photo', 'background'], ['fix my grammar', 'grammar'], ['run llm offline', 'run-local'], ['landing page', 'build-app'], ['chat with excel file', 'data'], ['text to video', 'make-video']]) {
    assert.ok(findTasks(typed, 3).includes(want as never), `${typed} → ${findTasks(typed, 3)}`);
  }
  assert.deepEqual(findTasks('the a to'), []);
  assert.ok(queryTools(SEED_TOOLS, { cost: 'free' }).every((t) => t.pricing === 'free'));
  assert.ok(queryTools(SEED_TOOLS, { cost: 'free-plan' }).every((t) => t.pricing !== 'paid'));
  const midjourney = SEED_TOOLS.find((t) => t.name === 'Midjourney')!;
  assert.ok(alternatives(midjourney, SEED_TOOLS).every((t) => t.id !== midjourney.id && t.tasks!.some((x) => midjourney.tasks!.includes(x))));
  const days = Array.from({ length: SEED_TOOLS.length }, (_, i) => toolOfTheDay(SEED_TOOLS, new Date(2027, 0, 1 + i))!.id);
  assert.equal(new Set(days).size, SEED_TOOLS.length, 'no repeats until the list runs out');
});
