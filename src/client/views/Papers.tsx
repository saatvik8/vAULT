'use client';

import { useEffect, useMemo, useState } from 'react';
import { queryPapers, type PaperView } from '../../lib/query';
import type { Feed, Paper } from '../../lib/types';
import { useFeed } from '../api';
import { PaperRow } from '../components/cards';
import { Page } from '../components/Shell';
import { Chip, EmptyState, External, FeedBody, FeedNotice, PageHeader, ShowMore, Tabs, Updated, useNow } from '../components/ui';
import { setQuery, useLocation } from '../router';

const PAGE = 20;
const NOTE: Record<PaperView, string> = {
  trending: 'Ranked by Hugging Face upvotes and comments, weighted towards recent papers.',
  latest: 'Newest submissions in cs.AI, cs.LG, cs.CL and cs.CV. Papers the community has upvoted are marked.',
  alphaxiv: 'What people on alphaXiv are reading now, in its own order, with its likes and views. Open a paper there to ask questions about it or join the discussion.',
};

export function PapersPage() {
  const feed = useFeed<Feed<Paper>>('/api/papers');
  const { query } = useLocation();
  const now = useNow();
  const asked = query.get('view');
  const view: PaperView = asked === 'latest' || asked === 'alphaxiv' ? asked : 'trending';
  const signalOnly = query.get('signal') === '1';
  const [shown, setShown] = useState(PAGE);
  useEffect(() => setShown(PAGE), [view, signalOnly]);

  const listed = useMemo(() => (feed.data ? queryPapers(feed.data.items, { view, signalOnly }) : []), [feed.data, view, signalOnly]);
  // If alphaXiv can't be reached, its tab still has something to read there.
  const standIn = view === 'alphaxiv' && listed.length === 0;
  const items = useMemo(() => (standIn && feed.data ? queryPapers(feed.data.items, { view: 'trending' }).filter((p) => p.alphaUrl).slice(0, PAGE) : listed), [standIn, feed.data, listed]);

  return (
    <>
      <PageHeader art="papers" eyebrow="04 · Papers" title="Papers" intro="Research worth your time: ranked by community signal rather than every new submission. From Hugging Face Papers, alphaXiv and arXiv.">
        <Updated meta={feed.data?.meta} state={feed} />
      </PageHeader>
      <Page>
        <div className="flex flex-col gap-4 border-b border-line py-5 sm:flex-row sm:items-end sm:justify-between">
          <Tabs
            label="View"
            value={view}
            onChange={(v) => setQuery({ view: v === 'trending' ? null : v, signal: null })}
            options={[
              { value: 'trending', label: 'Trending' },
              { value: 'alphaxiv', label: 'alphaXiv' },
              { value: 'latest', label: 'Latest' },
            ]}
          />
          {view === 'latest' && (
            <Chip active={signalOnly} onClick={() => setQuery({ signal: signalOnly ? null : '1' })}>
              With community signal only
            </Chip>
          )}
          {view === 'alphaxiv' && (
            <External href="https://www.alphaxiv.org/" className="label wipe normal-case text-muted hover:text-ink">
              Open alphaXiv ↗
            </External>
          )}
        </div>

        <FeedBody state={feed} rows={6}>
          {(data) => (
            <>
              <FeedNotice meta={data.meta} hasSample={data.items.some((i) => i.sample)} />
              <p className="mt-6 max-w-3xl text-[0.8125rem] leading-relaxed text-muted">
                {standIn && items.length > 0 ? 'alphaXiv’s own list isn’t available at the moment, so these are the papers trending on Hugging Face. Each one opens on alphaXiv.' : NOTE[view]}
              </p>
              {items.length === 0 ? (
                <EmptyState
                  title={view === 'latest' ? 'No papers match' : 'No trending papers right now'}
                  hint={
                    view !== 'latest'
                      ? 'Community signal isn’t available at the moment. The Latest view still lists new submissions.'
                      : 'No recent submissions have community upvotes yet. Turn the filter off to see everything.'
                  }
                >
                  {view !== 'latest' ? (
                    <Chip active={false} onClick={() => setQuery({ view: 'latest' })}>
                      Go to Latest
                    </Chip>
                  ) : (
                    <Chip active={false} onClick={() => setQuery({ signal: null })}>
                      Show all latest
                    </Chip>
                  )}
                </EmptyState>
              ) : (
                <>
                  <p className="sr-only" role="status">
                    {items.length} papers
                  </p>
                  <ul>
                    {items.slice(0, shown).map((paper, i) => (
                      <PaperRow key={paper.id} paper={paper} index={i % PAGE} now={now} rank={view === 'latest' ? undefined : i + 1} onAlpha={view === 'alphaxiv'} />
                    ))}
                  </ul>
                  <ShowMore shown={shown} total={items.length} onMore={() => setShown((s) => s + PAGE)} />
                </>
              )}
            </>
          )}
        </FeedBody>
      </Page>
    </>
  );
}
