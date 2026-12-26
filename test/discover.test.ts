import assert from 'node:assert/strict';
import { existsSync, readdirSync } from 'node:fs';
import { test } from 'node:test';
import { logo } from '../src/api/logo';
import { queryPapers, queryTools } from '../src/lib/query';
import { cleanUsername, nameFromEmail } from '../src/lib/account';
import { snapshotCard, toDays, toProfile } from '../src/lib/sources/github';
import { alphaXivToPapers, arxivToPapers, hfToPapers, mergePapers } from '../src/lib/sources/papers';
import { hitsToLaunches, hitsToNewcomers, productHuntToLaunches, reposToNewcomers, siteLogo, tidy, parseShowHn } from '../src/lib/sources/tools';
import { SEED_TOOLS } from '../src/lib/sources/tools-seed';
import { alphaPage, arxivAtom, ghCalendar, ghRepos, ghUser, hfDaily, hnShow } from './fixtures';

const files = (dir: string) => readdirSync(new URL(`../public/${dir}/`, import.meta.url));

test('logos: every listed one exists, none is left over', () => {
  const have = files('logos').filter((f) => !f.startsWith('_'));
  const listed = SEED_TOOLS.flatMap((t) => (t.logo ? [t.logo.replace('/logos/', '')] : []));
  assert.deepEqual([...listed].sort(), have.sort());
  assert.ok(listed.length >= SEED_TOOLS.length - 5);
  assert.ok(existsSync(new URL('../public/logos/_github.webp', import.meta.url)));
});

test('launches point at the icon of their own site', () => {
  assert.equal(siteLogo('https://www.Fixturely.test/x?y=1'), '/api/logo?host=fixturely.test');
  assert.equal(siteLogo('https://github.com/a/b'), '/logos/_github.webp');
  assert.equal(siteLogo('https://news.ycombinator.com/item?id=1'), undefined);
  assert.equal(siteLogo('https://someone.substack.com/p/x'), undefined);
  assert.equal(siteLogo('nonsense'), undefined);
});

test('the logo route only looks up tools on the list', async () => {
  process.env.VAULT_OFFLINE = '1';
  for (const q of ['host=evil.test', 'host=169.254.169.254', 'host=', 'ph=1', 'ph=../x']) assert.equal((await logo(new Request(`https://vault.test/api/logo?${q}`))).status, 404, q);
  delete process.env.VAULT_OFFLINE;
});

test('Product Hunt: a product listed twice appears once', () => {
  const entry = `<entry><id>tag:www.producthunt.com,2005:Post/123</id><title>Twice</title><link rel="alternate" href="https://www.producthunt.com/products/twice"/><published>${new Date().toISOString()}</published><content type="html">&lt;p&gt;An AI thing&lt;/p&gt;</content></entry>`;
  const got = tidy([...SEED_TOOLS, ...productHuntToLaunches(`<feed>${entry}${entry}</feed>`)]).filter((t) => t.origin === 'launch');
  assert.deepEqual(got.map((t) => [t.name, t.logo]), [['Twice', '/api/logo?ph=123']]);
});

test('new tools join by themselves, marked, and never twice', () => {
  const hits = hnShow().hits;
  const fromHn = hitsToNewcomers(hits);
  assert.deepEqual(fromHn.map((t) => t.name), ['Ollama', 'Oldie'], 'needs a name, a site, AI and 100 points; guides stay out');
  const fromGh = reposToNewcomers(ghRepos().items);
  assert.deepEqual(fromGh.map((t) => t.name), ['fixture-agent', 'langchain', 'local-voice']);
  assert.equal(fromGh[0].tagline, 'An open agent that fixes your fixtures');
  assert.deepEqual([fromGh[0].pricing, fromGh[0].url, fromGh[0].logo], ['free', 'https://fixture-agent.test', 'https://avatars.githubusercontent.com/u/1?v=4']);
  assert.deepEqual([fromGh[2].pricing, fromGh[2].logo], ['unknown', '/logos/_github.webp'], 'a person’s picture is not used as a logo');

  const all = tidy([...SEED_TOOLS, ...hitsToLaunches(hits), ...fromHn, ...fromGh, ...fromGh]);
  assert.equal(new Set(all.map((t) => t.id)).size, all.length);
  const directory = queryTools(all, { view: 'popular' });
  assert.deepEqual(directory.filter((t) => t.joined).map((t) => t.name).sort(), ['Oldie', 'fixture-agent', 'local-voice'], 'Ollama and LangChain are already listed');
  assert.equal(directory.length, SEED_TOOLS.length + 3);
  assert.deepEqual(queryTools(all, { sort: 'newest' }).map((t) => t.name), ['local-voice', 'fixture-agent', 'Oldie']);
  assert.ok(queryTools(all, { view: 'new' }).every((t) => Date.now() - Date.parse(t.addedAt!) < 30 * 86_400_000));
});

test('alphaXiv: reads the list on its front page and joins it with the other sources', () => {
  const alpha = alphaXivToPapers(alphaPage());
  assert.deepEqual(alpha.map((p) => p.id), ['2611.00001', '2611.fixture-post']);
  assert.deepEqual(alpha[0].alpha, { rank: 1, likes: 243, views: 2715 });
  assert.equal(alpha[0].abstract, 'We test a list. It has <angles> and new lines. A third sentence.');
  assert.deepEqual([alpha[1].absUrl, alpha[1].pdfUrl], ['https://www.alphaxiv.org/abs/2611.fixture-post', ''], 'a post that is not on arXiv');
  assert.throws(() => alphaXivToPapers('<html></html>'));

  const merged = mergePapers([...hfToPapers(hfDaily()), ...arxivToPapers(arxivAtom()), ...alpha]);
  const one = merged.find((p) => p.id === '2611.00001')!;
  assert.deepEqual([one.upvotes, one.categories.length, one.alpha?.likes, one.summary], [120, 2, 243, 'A plain summary supplied by the source.']);
  assert.equal(one.alphaUrl, 'https://www.alphaxiv.org/abs/2611.00001');
  assert.deepEqual(queryPapers(merged, { view: 'alphaxiv' }).map((p) => p.id), ['2611.00001', '2611.fixture-post']);
  assert.ok(!queryPapers(merged, { view: 'latest' }).some((p) => p.id === '2611.fixture-post'));
  assert.ok(!queryPapers(merged, { view: 'trending' }).some((p) => p.id === '2611.fixture-post'));
});

test('GitHub card: profile, and a calendar in date order', () => {
  assert.equal(toProfile(ghUser()).name, 'Fixture Name');
  assert.throws(() => toProfile({ ...ghUser(), avatar_url: 'https://evil.test/a.png' }));
  const days = toDays(ghCalendar());
  assert.equal(days.length, 370);
  assert.ok(days.every((d, i) => !i || d.date > days[i - 1].date));
  assert.deepEqual([days[0].count, days[0].level, days[1].count], [3, 1, 0]);
  assert.throws(() => toDays('<html>rate limited</html>'));
  const saved = snapshotCard();
  assert.equal(saved.days.length, 370);
  assert.equal(new Date(saved.days[0].date).getUTCDay(), 0);
  assert.equal(saved.days.reduce((n, d) => n + d.count, 0), 72);
});

test('a launch without a separator gets a name that ends on a real word', () => {
  assert.equal(parseShowHn('Show HN: Tracking HN sentiment on AI labs and their models')!.name, 'Tracking HN sentiment');
  assert.equal(parseShowHn('Show HN: Fixturely – an AI agent')!.name, 'Fixturely');
});

test('usernames: any script, tidied, and nothing that can hide or reverse text', () => {
  assert.equal(cleanUsername('  Arya   Saatvik '), 'Arya Saatvik');
  assert.equal(cleanUsername('सात्विक'), 'सात्विक');
  for (const bad of ['', '   ', 'x'.repeat(31), 'a\u202eb', 'a\u0000b', '\u200b', 7, null, undefined]) assert.equal(cleanUsername(bad), null);
  assert.equal(nameFromEmail('someone.new@example.com'), 'someone.new');
});
