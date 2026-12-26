// Papers: Hugging Face daily papers (community upvotes and comments) for Trending, the
// arXiv API for Latest, and alphaXiv's trending list. A paper found in several places is
// one record that carries what each of them knows.

import { fetchJson, fetchText } from '../http';
import { leadSentences, stripHtml } from '../text';
import type { Feed, Paper } from '../types';
import { parseFeed } from '../xml';
import { collect, modeOf } from './collect';
import { samplePapers } from './sample';

export const ARXIV_CATEGORIES = ['cs.AI', 'cs.LG', 'cs.CL', 'cs.CV'];

/**
 * Summaries. Without a language-model key, Vault uses the source's own summary when
 * one exists and otherwise the opening sentences of the abstract, labelled as an
 * excerpt. To produce true plain-language rewrites, implement this interface with a
 * model call and pass it to `loadPapers`.
 */
export interface Summarizer {
  summarize(paper: { title: string; abstract: string }): Promise<string | null>;
}

export const isArxivId = (id: string) => /^\d{4}\.\d{4,5}$/.test(id);
export const alphaPage = (id: string) => `https://www.alphaxiv.org/abs/${id}`;
const arxivId = (raw: string) => raw.replace(/^https?:\/\/arxiv\.org\/abs\//, '').replace(/v\d+$/, '');
const cleanTitle = (t: string) => t.replace(/\s+/g, ' ').trim();

export function arxivToPapers(xml: string): Paper[] {
  const papers: Paper[] = [];
  for (const entry of parseFeed(xml)) {
    if (!entry.title || !entry.date || !entry.id) continue;
    const id = arxivId(entry.id);
    const abstract = stripHtml(entry.summaryHtml);
    papers.push({
      id,
      title: cleanTitle(entry.title),
      authors: entry.authors,
      summary: leadSentences(abstract),
      summaryKind: 'excerpt',
      abstract,
      publishedAt: entry.date,
      absUrl: `https://arxiv.org/abs/${id}`,
      pdfUrl: entry.links.find((l) => l.title === 'pdf' || l.type === 'application/pdf')?.href ?? `https://arxiv.org/pdf/${id}`,
      categories: entry.categories.filter((c) => /^[a-z-]+\.[A-Z]{2}$/.test(c)),
      ...(isArxivId(id) && { alphaUrl: alphaPage(id) }),
    });
  }
  return papers;
}

interface HfDaily {
  publishedAt?: string;
  numComments?: number;
  paper?: {
    id?: string;
    title?: string;
    summary?: string;
    ai_summary?: string;
    publishedAt?: string;
    upvotes?: number;
    authors?: { name?: string }[];
  };
}

/** Upvotes and comments, decayed by days since the paper was featured. */
export function trendScore(upvotes: number, comments: number, featuredAt: string, now = Date.now()): number {
  const ageDays = Math.max(0, (now - Date.parse(featuredAt)) / 86400_000);
  return (upvotes + 2 * comments) / Math.pow(ageDays + 2, 1.2);
}

export function hfToPapers(rows: unknown, now = Date.now()): Paper[] {
  if (!Array.isArray(rows)) throw new Error('unexpected response shape');
  const papers: Paper[] = [];
  for (const row of rows as HfDaily[]) {
    const p = row?.paper;
    if (!p?.id || !p.title) continue;
    const abstract = (p.summary ?? '').replace(/\s+/g, ' ').trim();
    const publishedAt = p.publishedAt ?? row.publishedAt;
    if (!publishedAt || Number.isNaN(Date.parse(publishedAt))) continue;
    const upvotes = p.upvotes ?? 0;
    const comments = row.numComments ?? 0;
    const provided = p.ai_summary?.trim();
    papers.push({
      id: p.id,
      title: cleanTitle(p.title),
      authors: (p.authors ?? []).map((a) => a?.name ?? '').filter(Boolean),
      summary: provided || leadSentences(abstract),
      summaryKind: provided ? 'provided' : 'excerpt',
      abstract,
      publishedAt: new Date(publishedAt).toISOString(),
      absUrl: `https://arxiv.org/abs/${p.id}`,
      pdfUrl: `https://arxiv.org/pdf/${p.id}`,
      categories: [],
      upvotes,
      comments,
      score: trendScore(upvotes, comments, row.publishedAt ?? publishedAt, now),
      ...(isArxivId(p.id) && { alphaUrl: alphaPage(p.id) }),
    });
  }
  return papers;
}

interface AlphaItem {
  position?: number;
  item?: {
    headline?: string;
    url?: string;
    description?: string;
    datePublished?: string;
    author?: { name?: string }[];
    interactionStatistic?: { interactionType?: { '@type'?: string }; userInteractionCount?: number }[];
  };
}

/** alphaXiv's front page describes its trending papers for search engines (schema.org ItemList); this reads that. */
export function alphaXivToPapers(html: string): Paper[] {
  const start = html.indexOf('<script type="application/ld+json">');
  const end = html.indexOf('</script>', start);
  if (start < 0 || end < 0) throw new Error('no list of papers on the page');
  const data = JSON.parse(html.slice(html.indexOf('>', start) + 1, end)) as { '@graph'?: { '@type'?: string; itemListElement?: AlphaItem[] }[] };
  const list = data['@graph']?.find((g) => g['@type'] === 'ItemList')?.itemListElement;
  if (!Array.isArray(list)) throw new Error('unexpected response shape');
  const papers: Paper[] = [];
  for (const [i, { position, item }] of list.entries()) {
    const id = /^https:\/\/www\.alphaxiv\.org\/abs\/([\w.-]{3,80})$/.exec(item?.url ?? '')?.[1];
    const date = Date.parse(item?.datePublished ?? '');
    if (!id || !item?.headline || Number.isNaN(date)) continue;
    const onArxiv = isArxivId(id);
    const abstract = (item.description ?? '').replace(/\s+/g, ' ').trim();
    const count = (kind: string) => item.interactionStatistic?.find((s) => s.interactionType?.['@type'] === kind)?.userInteractionCount ?? 0;
    papers.push({
      id,
      title: cleanTitle(item.headline),
      authors: (item.author ?? []).map((a) => a?.name ?? '').filter(Boolean),
      summary: leadSentences(abstract),
      summaryKind: 'excerpt',
      abstract,
      publishedAt: new Date(date).toISOString(),
      absUrl: onArxiv ? `https://arxiv.org/abs/${id}` : alphaPage(id),
      pdfUrl: onArxiv ? `https://arxiv.org/pdf/${id}` : '',
      categories: [],
      alphaUrl: alphaPage(id),
      alpha: { rank: position ?? i + 1, likes: count('LikeAction'), views: count('ViewAction') },
    });
  }
  return papers;
}

/** One record per paper: arXiv metadata, plus the signals and summary other places have. */
export function mergePapers(all: Paper[]): Paper[] {
  const byId = new Map<string, Paper>();
  for (const paper of all) {
    const existing = byId.get(paper.id);
    if (!existing) {
      byId.set(paper.id, paper);
      continue;
    }
    const both = [existing, paper];
    const signal = both.find((p) => p.upvotes !== undefined);
    const meta = both.find((p) => p.categories.length) ?? existing;
    const written = both.find((p) => p.summaryKind === 'provided') ?? meta;
    const alpha = both.find((p) => p.alpha)?.alpha;
    byId.set(paper.id, {
      ...meta,
      summary: written.summary,
      summaryKind: written.summaryKind,
      upvotes: signal?.upvotes,
      comments: signal?.comments,
      score: signal?.score,
      ...(alpha && { alpha }),
    });
  }
  return [...byId.values()];
}

export async function loadPapers(summarizer?: Summarizer): Promise<Feed<Paper>> {
  const query = ARXIV_CATEGORIES.map((c) => `cat:${c}`).join(' OR ');
  const { items, sources } = await collect<Paper>([
    {
      id: 'hf-papers',
      name: 'Hugging Face Papers',
      load: async () => hfToPapers(await fetchJson('https://huggingface.co/api/daily_papers?limit=100')),
    },
    {
      id: 'arxiv',
      name: 'arXiv',
      load: async () =>
        arxivToPapers(
          await fetchText(
            'https://export.arxiv.org/api/query?' +
              new URLSearchParams({ search_query: query, sortBy: 'submittedDate', sortOrder: 'descending', max_results: '80' }),
            'application/atom+xml',
          ),
        ),
    },
    {
      id: 'alphaxiv',
      name: 'alphaXiv',
      load: async () => alphaXivToPapers(await fetchText('https://www.alphaxiv.org/', 'text/html')),
    },
  ], 'papers');
  const mode = modeOf(sources);
  let papers = mode === 'sample' ? samplePapers() : mergePapers(items);

  if (summarizer && mode !== 'sample') {
    papers = await Promise.all(
      papers.map(async (p) => {
        if (p.summaryKind === 'provided') return p;
        const s = await summarizer.summarize(p).catch(() => null);
        return s ? { ...p, summary: s, summaryKind: 'provided' as const } : p;
      }),
    );
  }
  return { items: papers, meta: { fetchedAt: new Date().toISOString(), mode, sources } };
}
