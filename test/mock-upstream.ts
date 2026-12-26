// Local stand-in for the third-party sources, used to exercise the live code path
// end to end without network access:
//
//   tsx test/mock-upstream.ts            # port 4999
//   VAULT_UPSTREAM_REWRITE=http://127.0.0.1:4999 npm start
//
// Set MOCK_FAIL to a comma-separated list of hosts to make them return HTTP 503.

import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { alphaPage, arxivAtom, ghCalendar, ghCommits, ghRepos, ghUser, hfDaily, hnShow, hnStories, rss } from './fixtures';

const fail = (process.env.MOCK_FAIL ?? '').split(',').filter(Boolean);

createServer((req, res) => {
  const url = new URL(req.url ?? '/', 'http://mock');
  const [, host] = url.pathname.split('/');
  const send = (status: number, type: string, body: string) => {
    res.writeHead(status, { 'content-type': type });
    res.end(body);
  };
  if (fail.includes(host)) return send(503, 'text/plain', 'unavailable');
  if (host === 'hn.algolia.com') {
    return send(200, 'application/json', JSON.stringify(url.searchParams.get('tags') === 'show_hn' ? hnShow() : hnStories()));
  }
  if (host === 'huggingface.co' && url.pathname.includes('/api/daily_papers')) return send(200, 'application/json', JSON.stringify(hfDaily()));
  if (host === 'export.arxiv.org') return send(200, 'application/atom+xml', arxivAtom());
  if (host === 'www.alphaxiv.org') return send(200, 'text/html', alphaPage());
  if (host === 'api.github.com') {
    const data = url.pathname.includes('/search/repositories') ? ghRepos() : url.pathname.includes('/search/commits') ? ghCommits() : ghUser();
    return send(200, 'application/json', JSON.stringify(data));
  }
  if (host === 'github.com') return send(200, 'text/html', ghCalendar());
  if (host === 't1.gstatic.com') {
    const site = url.searchParams.get('url') ?? '';
    if (/myblog|oldie/.test(site)) return send(404, 'text/plain', 'no icon');
    res.writeHead(200, { 'content-type': 'image/png' });
    return res.end(readFileSync(new URL('./icon.png', import.meta.url)));
  }
  if (host === 'icons.duckduckgo.com') return send(404, 'text/plain', 'no icon');
  if (host === 'www.producthunt.com' && url.pathname.includes('/r/p/')) {
    res.writeHead(302, { location: `https://launch-${url.pathname.split('/').at(-1)}.test/?ref=producthunt` });
    return res.end();
  }
  if (host === 'www.producthunt.com') {
    const at = (h: number) => new Date(Date.now() - h * 3600_000).toISOString();
    const rows = [1, 5, 20, 30, 50, 100, 220].map((h, i) => `<entry><id>tag:www.producthunt.com,2005:Post/${7000 + i}</id><title>Fixture Launch ${i + 1}</title><link rel="alternate" href="https://www.producthunt.com/products/fixture-${i}"/><published>${at(h)}</published><content type="html">&lt;p&gt;An AI ${['image', 'code', 'video', 'music', 'meeting', 'agent', 'writing'][i]} helper for testing&lt;/p&gt;&lt;p&gt;Discussion | Link&lt;/p&gt;</content></entry>`);
    return send(200, 'application/atom+xml', `<feed><title>Product Hunt</title>${rows.join('')}</feed>`);
  }
  // A site for trying custom sources: add "myblog.test" (or "nofeed.test" to see the failure).
  if (host === 'myblog.test' && !url.pathname.endsWith('.xml')) return send(200, 'text/html', '<html><head><link rel="alternate" type="application/rss+xml" href="/posts.xml"></head></html>');
  if (host === 'nofeed.test') return send(200, 'text/html', '<html><body>Nothing here</body></html>');
  // Every publisher feed gets the same RSS document with its own host in the links.
  return send(200, 'application/rss+xml', rss().replaceAll('publisher.test', host === 'openai.com' ? 'publisher.test' : host));
}).listen(Number(process.env.MOCK_PORT ?? 4999), () => console.log('mock upstream on :' + (process.env.MOCK_PORT ?? 4999)));
