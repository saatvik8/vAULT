// News: publisher RSS/Atom feeds plus Hacker News stories filtered for AI.
// To add a source, append to RSS_SOURCES. Nothing else needs to change.

import { classifyTopics, isAboutAI } from '../classify';
import { fetchText } from '../http';
import { mergeNews } from '../query';
import { excerpt, hashId, normalizeUrl, stripHtml } from '../text';
import type { Feed, NewsItem } from '../types';
import { parseFeed } from '../xml';
import { collect, modeOf, type SourceDef } from './collect';
import { hnItemUrl, searchHn } from './hn';
import { sampleNews } from './sample';

interface RssSource {
  id: string;
  name: string;
  url: string;
  /** false = general feed; keep only items that mention AI. */
  aiOnly: boolean;
  /** How far back to look. Labs and newsletters post less often than newsrooms. */
  days?: number;
}

const SLOW = 45;

export const RSS_SOURCES: RssSource[] = [
  // Labs
  { id: 'openai', name: 'OpenAI', url: 'https://openai.com/news/rss.xml', aiOnly: true },
  { id: 'deepmind', name: 'Google DeepMind', url: 'https://deepmind.google/blog/rss.xml', aiOnly: true, days: SLOW },
  { id: 'google-ai', name: 'Google AI', url: 'https://blog.google/innovation-and-ai/technology/ai/rss/', aiOnly: true },
  { id: 'google-research', name: 'Google Research', url: 'https://research.google/blog/rss/', aiOnly: false, days: SLOW },
  { id: 'huggingface', name: 'Hugging Face', url: 'https://huggingface.co/blog/feed.xml', aiOnly: true },
  { id: 'microsoft-ai', name: 'Microsoft AI', url: 'https://news.microsoft.com/source/topics/ai/feed/', aiOnly: true, days: SLOW },
  { id: 'nvidia', name: 'NVIDIA', url: 'https://blogs.nvidia.com/feed/', aiOnly: false },
  { id: 'aws-ml', name: 'AWS Machine Learning', url: 'https://aws.amazon.com/blogs/machine-learning/feed/', aiOnly: true },
  { id: 'apple-ml', name: 'Apple Machine Learning', url: 'https://machinelearning.apple.com/rss.xml', aiOnly: true, days: SLOW },
  { id: 'bair', name: 'Berkeley AI Research', url: 'https://bair.berkeley.edu/blog/feed.xml', aiOnly: true, days: SLOW },
  // Publications
  { id: 'mit-tr', name: 'MIT Technology Review', url: 'https://www.technologyreview.com/topic/artificial-intelligence/feed', aiOnly: true },
  { id: 'verge', name: 'The Verge', url: 'https://www.theverge.com/rss/ai-artificial-intelligence/index.xml', aiOnly: true },
  { id: 'techcrunch', name: 'TechCrunch', url: 'https://techcrunch.com/category/artificial-intelligence/feed/', aiOnly: true },
  { id: 'ars', name: 'Ars Technica', url: 'https://arstechnica.com/ai/feed/', aiOnly: true },
  // VentureBeat's own site turns servers away (HTTP 429); this is its FeedBurner feed.
  { id: 'venturebeat', name: 'VentureBeat', url: 'https://feeds.feedburner.com/venturebeat/SZYF', aiOnly: false },
  { id: 'wired', name: 'Wired', url: 'https://www.wired.com/feed/tag/ai/latest/rss', aiOnly: true },
  { id: 'ieee', name: 'IEEE Spectrum', url: 'https://spectrum.ieee.org/feeds/topic/artificial-intelligence.rss', aiOnly: true, days: SLOW },
  { id: 'the-decoder', name: 'The Decoder', url: 'https://the-decoder.com/feed/', aiOnly: true },
  // AI News gives servers a web page instead of its feed, so this reads Google News' feed of it.
  { id: 'ai-news', name: 'AI News', url: 'https://news.google.com/rss/search?q=site:artificialintelligence-news.com%20when:14d&hl=en-US&gl=US&ceid=US:en', aiOnly: true },
  { id: 'marktechpost', name: 'MarkTechPost', url: 'https://www.marktechpost.com/feed/', aiOnly: true },
  // Newsletters and blogs
  { id: 'import-ai', name: 'Import AI', url: 'https://importai.substack.com/feed', aiOnly: true, days: SLOW },
  { id: 'latent-space', name: 'Latent Space', url: 'https://www.latent.space/feed', aiOnly: true, days: SLOW },
  { id: 'interconnects', name: 'Interconnects', url: 'https://www.interconnects.ai/feed', aiOnly: true, days: SLOW },
  { id: 'the-gradient', name: 'The Gradient', url: 'https://thegradient.pub/rss/', aiOnly: true, days: SLOW },
  { id: 'simon-willison', name: 'Simon Willison', url: 'https://simonwillison.net/atom/everything/', aiOnly: false },
];

/** Most stories one source may add, so a busy one can't crowd out the rest. */
const PER_SOURCE = 40;
const MAX_AGE_DAYS = 14;
const HN_TERMS = ['AI', 'LLM', 'GPT', 'OpenAI', 'Anthropic', 'Claude', 'Gemini'];

export function rssToNews(xml: string, source: Pick<RssSource, 'id' | 'name' | 'aiOnly'>, maxAgeDays = MAX_AGE_DAYS): NewsItem[] {
  const cutoff = Date.now() - maxAgeDays * 86400_000;
  const items: NewsItem[] = [];
  for (const entry of parseFeed(xml)) {
    if (!entry.title || !entry.link || !entry.date) continue;
    if (Date.parse(entry.date) < cutoff) continue;
    // Google News adds the publisher to each title, and its summary only repeats the title.
    const viaGoogle = entry.link.startsWith('https://news.google.com/');
    const title = viaGoogle ? entry.title.replace(new RegExp(`\\s+-\\s+${source.name}$`), '') : entry.title;
    const summary = viaGoogle ? '' : excerpt(stripHtml(entry.summaryHtml), 240);
    const text = `${title} ${summary}`;
    if (!source.aiOnly && !isAboutAI(text)) continue;
    if (items.length >= PER_SOURCE) break;
    items.push({
      id: hashId(normalizeUrl(entry.link)),
      title,
      url: entry.link,
      source: source.name,
      sourceId: source.id,
      publishedAt: entry.date,
      summary,
      topics: classifyTopics(text),
    });
  }
  return items;
}

async function loadHn(): Promise<NewsItem[]> {
  const hits = await searchHn({ tag: 'story', terms: HN_TERMS, minPoints: 40, sinceDays: 7 });
  const items: NewsItem[] = [];
  for (const hit of hits) {
    if (!hit.title || !hit.created_at || !isAboutAI(hit.title)) continue;
    if (/^(show|ask|tell) hn\b/i.test(hit.title)) continue; // launches live in Tools
    const discussionUrl = hnItemUrl(hit.objectID);
    const url = hit.url || discussionUrl;
    items.push({
      id: hashId(normalizeUrl(url)),
      title: hit.title,
      url,
      source: 'Hacker News',
      sourceId: 'hn',
      publishedAt: new Date(hit.created_at).toISOString(),
      summary: hit.story_text ? excerpt(stripHtml(hit.story_text), 240) : '',
      topics: classifyTopics(hit.title),
      points: hit.points ?? 0,
      comments: hit.num_comments ?? 0,
      discussionUrl,
    });
  }
  return items;
}

export async function loadNews(): Promise<Feed<NewsItem>> {
  const defs: SourceDef<NewsItem>[] = [
    ...RSS_SOURCES.map((s) => ({
      id: s.id,
      name: s.name,
      load: async () => rssToNews(await fetchText(s.url, 'application/rss+xml, application/atom+xml, application/xml, text/xml'), s, s.days),
    })),
    { id: 'hn', name: 'Hacker News', load: loadHn },
  ];
  const { items, sources } = await collect(defs, 'news');
  const mode = modeOf(sources);
  return {
    items: mode === 'sample' ? sampleNews() : mergeNews(items, 400),
    meta: { fetchedAt: new Date().toISOString(), mode, sources },
  };
}
