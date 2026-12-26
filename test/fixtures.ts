// Hand-written fixtures shaped like the documented source formats. They are test
// inputs only: the titles are deliberately generic and are never shown in the app.

const recent = (hoursAgo: number) => new Date(Date.now() - hoursAgo * 3600_000);

export const rss = () => `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Fixture Publisher</title>
    <link>https://publisher.test/</link>
    <atom:link href="https://publisher.test/feed" rel="self" type="application/rss+xml"/>
    <item>
      <title><![CDATA[Fixture: lab releases new model & weights]]></title>
      <link>https://publisher.test/posts/new-model?utm_source=rss</link>
      <guid isPermaLink="false">p-1</guid>
      <pubDate>${recent(3).toUTCString()}</pubDate>
      <dc:creator>Fixture Writer</dc:creator>
      <description><![CDATA[<p>The <b>model</b> is available through the API today.&nbsp;It raises $50 million.</p><script>alert(1)</script>]]></description>
      <category>AI</category>
    </item>
    <item>
      <title>Fixture: regulators publish draft AI law &amp; guidance</title>
      <link>https://publisher.test/posts/policy/</link>
      <pubDate>${recent(30).toUTCString()}</pubDate>
      <description>Plain &lt;em&gt;escaped&lt;/em&gt; description about regulation.</description>
    </item>
    <item>
      <title>Fixture: too old to show</title>
      <link>https://publisher.test/posts/old</link>
      <pubDate>Mon, 01 Jan 2024 10:00:00 GMT</pubDate>
      <description>Old.</description>
    </item>
    <item>
      <title>Fixture: no date</title>
      <link>https://publisher.test/posts/nodate</link>
    </item>
  </channel>
</rss>`;

export const arxivAtom = () => `<?xml version="1.0" encoding="UTF-8"?>
<feed xmlns="http://www.w3.org/2005/Atom" xmlns:arxiv="http://arxiv.org/schemas/atom">
  <title type="html">ArXiv Query</title>
  <id>http://arxiv.org/api/abc</id>
  <entry>
    <id>http://arxiv.org/abs/2611.00001v2</id>
    <updated>${recent(10).toISOString()}</updated>
    <published>${recent(20).toISOString()}</published>
    <title>Fixture Paper One:
  A Study of Things</title>
    <summary>  We study things. Our method improves results by a margin.
 A third sentence adds detail. A fourth one too.
    </summary>
    <author><name>Ada Example</name></author>
    <author><name>Bo Sample</name><arxiv:affiliation>Test Lab</arxiv:affiliation></author>
    <link href="http://arxiv.org/abs/2611.00001v2" rel="alternate" type="text/html"/>
    <link title="pdf" href="http://arxiv.org/pdf/2611.00001v2" rel="related" type="application/pdf"/>
    <arxiv:primary_category xmlns:arxiv="http://arxiv.org/schemas/atom" term="cs.CL" scheme="http://arxiv.org/schemas/atom"/>
    <category term="cs.CL" scheme="http://arxiv.org/schemas/atom"/>
    <category term="cs.AI" scheme="http://arxiv.org/schemas/atom"/>
  </entry>
  <entry>
    <id>http://arxiv.org/abs/2611.00002v1</id>
    <updated>${recent(5).toISOString()}</updated>
    <published>${recent(5).toISOString()}</published>
    <title>Fixture Paper Two</title>
    <summary>Only arXiv knows this one.</summary>
    <author><name>Cy Placeholder</name></author>
    <link href="http://arxiv.org/abs/2611.00002v1" rel="alternate" type="text/html"/>
    <category term="cs.CV" scheme="http://arxiv.org/schemas/atom"/>
  </entry>
</feed>`;

export const hfDaily = () => [
  {
    publishedAt: recent(18).toISOString(),
    title: 'Fixture Paper One: A Study of Things',
    numComments: 4,
    paper: {
      id: '2611.00001',
      title: 'Fixture Paper One:\n A Study of Things',
      summary: 'We study things. Our method improves results by a margin.',
      ai_summary: 'A plain summary supplied by the source.',
      publishedAt: recent(20).toISOString(),
      upvotes: 120,
      authors: [{ name: 'Ada Example' }, { name: 'Bo Sample' }],
    },
  },
  {
    publishedAt: recent(100).toISOString(),
    numComments: 0,
    paper: { id: '2611.00003', title: 'Fixture Paper Three', summary: 'Older but upvoted. Second sentence.', publishedAt: recent(110).toISOString(), upvotes: 150, authors: [] },
  },
  { paper: { title: 'missing id, must be skipped' } },
];

/** The part of alphaXiv's front page that is read: a schema.org list in a script tag. */
export const alphaPage = () => {
  const item = (id: string, headline: string, hours: number, likes: number, views: number) => ({
    '@type': 'Article',
    headline,
    url: `https://www.alphaxiv.org/abs/${id}`,
    description: 'We test a list. It has <angles> and\nnew lines. A third sentence.',
    datePublished: recent(hours).toISOString(),
    author: [{ '@type': 'Person', name: 'Ada Example' }, { '@type': 'Person', name: 'Di Placeholder' }],
    interactionStatistic: [
      { '@type': 'InteractionCounter', interactionType: { '@type': 'ViewAction' }, userInteractionCount: views },
      ...(likes ? [{ '@type': 'InteractionCounter', interactionType: { '@type': 'LikeAction' }, userInteractionCount: likes }] : []),
    ],
  });
  const list = [item('2611.00001', 'Fixture Paper One: A Study of Things', 20, 243, 2715), item('2611.fixture-post', 'Fixture Post', 30, 0, 14), item('../bad', 'Bad address', 3, 1, 1)];
  const graph = { '@context': 'https://schema.org', '@graph': [{ '@type': 'WebSite', name: 'alphaXiv' }, { '@type': 'ItemList', name: 'Trending Papers', itemListElement: list.map((i, n) => ({ '@type': 'ListItem', position: n + 1, item: i })) }] };
  return `<!DOCTYPE html><html><head><title>Explore</title><script type="application/ld+json">${JSON.stringify(graph).replaceAll('<', '\\u003c')}</script></head><body><script>1</script></body></html>`;
};

export const ghRepos = () => ({
  items: [
    { id: 1, name: 'fixture-agent', full_name: 'fixture-org/fixture-agent', html_url: 'https://github.com/fixture-org/fixture-agent', description: '🚀 An open agent that fixes your fixtures :rocket:', homepage: 'https://fixture-agent.test', stargazers_count: 21000, created_at: recent(24 * 60).toISOString(), owner: { type: 'Organization', avatar_url: 'https://avatars.githubusercontent.com/u/1?v=4' }, license: { spdx_id: 'MIT' } },
    { id: 2, name: 'awesome-fixtures', full_name: 'a/awesome-fixtures', html_url: 'https://github.com/a/awesome-fixtures', description: 'A curated list of AI fixtures', homepage: '', stargazers_count: 90000, created_at: recent(24 * 50).toISOString(), owner: { type: 'User' } },
    { id: 3, name: 'langchain', full_name: 'langchain-ai/langchain', html_url: 'https://github.com/langchain-ai/langchain', description: 'Already in the directory, so it stays out', homepage: 'https://www.langchain.com', stargazers_count: 99000, created_at: recent(24 * 40).toISOString(), owner: { type: 'Organization' } },
    { id: 4, name: 'local-voice', full_name: 'someone/local-voice', html_url: 'https://github.com/someone/local-voice', description: 'Talk to your computer without the cloud', homepage: null, stargazers_count: 6100, created_at: recent(24 * 20).toISOString(), owner: { type: 'User', avatar_url: 'https://avatars.githubusercontent.com/u/2?v=4' }, license: { spdx_id: 'NOASSERTION' } },
    { id: 5, name: 'zh', full_name: 'someone/zh', html_url: 'https://github.com/someone/zh', description: '一个用于测试的人工智能工具，功能非常强大', homepage: null, stargazers_count: 61000, created_at: recent(24 * 20).toISOString(), owner: { type: 'User' } },
    { id: 6, name: 'small', full_name: 'someone/small', html_url: 'https://github.com/someone/small', description: 'A nice AI tool with few stars so far', homepage: null, stargazers_count: 900, created_at: recent(24 * 20).toISOString(), owner: { type: 'User' } },
  ],
});

export const ghUser = () => ({ login: 'saatvik8', name: 'Fixture Name', bio: 'A bio', avatar_url: 'https://avatars.githubusercontent.com/u/84497573?v=4', location: 'Delhi', followers: 5, following: 4, public_repos: 16, created_at: '2021-05-20T07:27:12Z' });

export const ghCommits = () => ({
  items: Array.from({ length: 12 }, (_, i) => ({ sha: String(i).repeat(40).slice(0, 40), html_url: `https://github.com/saatvik8/vAULT/commit/${i}`, commit: { message: `Fixture commit ${i}\n\nLonger text`, author: { date: recent(3 + i * 30).toISOString(), email: 'private@example.com' } }, repository: { full_name: 'saatvik8/vAULT' } })),
});

export const ghCalendar = () => {
  const cells: string[] = [];
  for (let i = 0; i < 370; i++) {
    const date = new Date(Date.now() - (369 - i) * 86_400_000).toISOString().slice(0, 10);
    const n = i % 9 === 0 ? (i % 4) + 1 : 0;
    cells.push(`<td tabindex="0" data-ix="${i}" style="width: 11px" data-date="${date}" id="day-${i}" data-level="${n}" role="gridcell" class="ContributionCalendar-day"></td><tool-tip id="t${i}" for="day-${i}" popover="manual" class="sr-only">${n ? `${n * 3} contributions` : 'No contributions'} on some day.</tool-tip>`);
  }
  // GitHub writes the table row by row (all Sundays, then all Mondays), not in date order.
  return `<table>${cells.sort((a, b) => (Number(/data-ix="(\d+)"/.exec(a)![1]) % 7) - (Number(/data-ix="(\d+)"/.exec(b)![1]) % 7)).join('')}</table>`;
};

export const hnStories = () => ({
  hits: [
    { objectID: '9001', title: 'Fixture: lab releases new AI model', url: 'https://www.publisher.test/posts/new-model', points: 420, num_comments: 180, created_at: recent(2).toISOString() },
    { objectID: '9002', title: 'Fixture: an LLM benchmark study', url: 'https://other.test/bench', points: 90, num_comments: 12, created_at: recent(8).toISOString() },
    { objectID: '9003', title: 'Fixture: a post about gardening', url: 'https://other.test/garden', points: 300, num_comments: 50, created_at: recent(4).toISOString() },
    { objectID: '9004', title: 'Ask HN: which AI editor do you use?', url: null, points: 70, num_comments: 90, created_at: recent(6).toISOString() },
  ],
});

export const hnShow = () => ({
  hits: [
    { objectID: '9101', title: 'Show HN: Fixturely – an open-source AI code review agent', url: 'https://fixturely.test', points: 88, num_comments: 31, created_at: recent(12).toISOString() },
    { objectID: '9102', title: 'Show HN: I built a voice LLM for podcasts', url: null, points: 40, num_comments: 9, created_at: recent(50).toISOString() },
    { objectID: '9103', title: 'Show HN: A keyboard for cats', url: 'https://cats.test', points: 500, num_comments: 100, created_at: recent(5).toISOString() },
    { objectID: '9104', title: 'Show HN: Oldie – an AI notebook people liked', url: 'https://oldie.test', points: 640, num_comments: 210, created_at: recent(24 * 200).toISOString() },
    { objectID: '9105', title: 'Show HN: Ollama – run LLMs locally', url: 'https://ollama.com', points: 900, num_comments: 210, created_at: recent(24 * 100).toISOString() },
    { objectID: '9106', title: 'Show HN: I made an LLM explain itself: a guide', url: 'https://guide.test', points: 700, num_comments: 10, created_at: recent(24 * 90).toISOString() },
  ],
});
