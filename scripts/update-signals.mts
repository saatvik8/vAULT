// Re-measures the popularity signals shown on the Tools page and rewrites
// src/lib/sources/tools-signals.json. Run it now and then:
//
//   npm run signals
//
// stars: GitHub stars of open-source tools (60 lookups an hour without a token; set
//        GITHUB_TOKEN for more). hn: points on Hacker News stories from the past year whose
//        title names the tool. It also prints sites that don't answer and headlines that
//        hint at a shutdown or a new name, which are worth a look by hand.

import { readFile, writeFile } from 'node:fs/promises';
import { SIGNAL_QUERIES } from '../src/lib/sources/tools-seed';

const FILE = new URL('../src/lib/sources/tools-signals.json', import.meta.url);
const old = JSON.parse(await readFile(FILE, 'utf8')) as { tools: Record<string, { hn?: number; stars?: number }> };
const since = Math.floor(Date.now() / 1000) - 365 * 86400;
const get = async (url: string, headers: Record<string, string> = {}) => {
  const res = await fetch(url, { headers: { 'user-agent': 'vAult', ...headers }, signal: AbortSignal.timeout(15_000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json() as Promise<Record<string, unknown>>;
};

const tools: typeof old.tools = {};
const queue = [...SIGNAL_QUERIES];
async function worker() {
  for (let q = queue.shift(); q; q = queue.shift()) {
    const entry: { hn?: number; stars?: number } = {};
    if (q.hn) {
      try {
        const data = await get('https://hn.algolia.com/api/v1/search?' + new URLSearchParams({ query: `"${q.hn}"`, tags: 'story', advancedSyntax: 'true', typoTolerance: 'false', restrictSearchableAttributes: 'title', numericFilters: `created_at_i>${since},points>2`, hitsPerPage: '200' }));
        const hits = data.hits as { points: number; title: string }[];
        const points = hits.reduce((n, h) => n + (h.points ?? 0), 0);
        if (points) entry.hn = points;
        for (const h of hits) if (/shut(s|ting)? down|sunset|discontinu|rebrand|renam|bankrupt/i.test(h.title)) console.log(`check ${q.name}: ${h.title}`);
      } catch (err) {
        console.log(`${q.name}: Hacker News ${(err as Error).message}; keeping the old value`);
        if (old.tools[q.slug]?.hn) entry.hn = old.tools[q.slug].hn;
      }
    }
    if (q.repo) {
      try {
        const token = process.env.GITHUB_TOKEN;
        const data = await get(`https://api.github.com/repos/${q.repo}`, token ? { authorization: `Bearer ${token}` } : {});
        entry.stars = data.stargazers_count as number;
        if (data.archived) console.log(`check ${q.name}: its repository is archived`);
      } catch (err) {
        console.log(`${q.name}: GitHub ${(err as Error).message}; keeping the old value`);
        if (old.tools[q.slug]?.stars) entry.stars = old.tools[q.slug].stars;
      }
    }
    await fetch(q.url, { method: 'HEAD', signal: AbortSignal.timeout(15_000) }).catch(() => console.log(`check ${q.name}: ${q.url} did not answer`));
    if (Object.keys(entry).length) tools[q.slug] = entry;
  }
}
await Promise.all(Array.from({ length: 6 }, worker));

const lines = Object.keys(tools).sort().map((k) => `    ${JSON.stringify(k)}: ${JSON.stringify(tools[k])}`);
await writeFile(FILE, `{\n  "date": "${new Date().toISOString().slice(0, 10)}",\n  "tools": {\n${lines.join(',\n')}\n  }\n}\n`);
console.log(`Updated ${lines.length} tools.`);
