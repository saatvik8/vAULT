'use client';

import { useEffect, useMemo, useState } from 'react';
import { queryNews, type NewsSort } from '../../lib/query';
import { CUSTOM_PREFIX, TOPICS, type Topic } from '../../lib/types';
import { NewsRow } from '../components/cards';
import { Page } from '../components/Shell';
import { SourcesDialog } from '../components/SourcesDialog';
import { Chip, EmptyState, FeedBody, FeedNotice, PageHeader, ShowMore, Updated, useNow } from '../components/ui';
import { useNews } from '../news';
import { setQuery, useLocation } from '../router';
import { useVault } from '../vault/store';

const PAGE = 30;

export function NewsPage() {
  const feed = useNews();
  const { sources } = useVault();
  const [managing, setManaging] = useState(false);
  const { query } = useLocation();
  const now = useNow();
  const topic = (TOPICS as readonly string[]).includes(query.get('topic') ?? '') ? (query.get('topic') as Topic) : null;
  const sort: NewsSort = query.get('sort') === 'discussed' ? 'discussed' : 'newest';
  // Only offered (and only honoured) once the reader has sources of their own.
  const mine = sources.length > 0 && query.get('mine') === '1';
  const [shown, setShown] = useState(PAGE);
  useEffect(() => setShown(PAGE), [topic, sort, mine]);

  const own = useMemo(() => (feed.data?.items ?? []).filter((n) => n.sourceId.startsWith(CUSTOM_PREFIX)), [feed.data]);
  const pool = useMemo(() => (mine ? own : (feed.data?.items ?? [])), [mine, own, feed.data]);
  const items = useMemo(() => queryNews(pool, { topic, sort }), [pool, topic, sort]);
  const counts = useMemo(() => {
    const c = Object.fromEntries(TOPICS.map((t) => [t, 0])) as Record<Topic, number>;
    for (const n of pool) for (const t of n.topics) c[t]++;
    return c;
  }, [pool]);

  return (
    <>
      <PageHeader art="news" eyebrow="02 · News" title="News" intro="The latest from AI labs and tech publications, plus Hacker News stories about AI. Every headline links to its source.">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <Updated meta={feed.data?.meta} state={feed} />
          <button type="button" onClick={() => setManaging(true)} aria-haspopup="dialog" className="label inline-flex h-8 items-center gap-2 bg-ink px-3 text-bg transition-opacity hover:opacity-85">
            {sources.length ? `My sources ${sources.length}` : '+ Add a source'}
          </button>
        </div>
      </PageHeader>
      <SourcesDialog open={managing} onClose={() => setManaging(false)} status={feed.data?.meta.sources ?? []} />
      <Page>
        <div className="sticky top-14 z-30 -mx-5 flex flex-col gap-3 border-b border-line bg-bg/90 px-5 py-3 backdrop-blur-md md:-mx-10 md:flex-row md:items-center md:justify-between md:px-10">
          <div role="group" aria-label="Filter by topic" className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 md:mx-0 md:px-0">
            <Chip active={!topic} onClick={() => setQuery({ topic: null })} count={feed.data ? pool.length : undefined}>
              All
            </Chip>
            {TOPICS.map((t) => (
              <Chip key={t} active={topic === t} onClick={() => setQuery({ topic: topic === t ? null : t })} count={feed.data ? counts[t] : undefined}>
                {t}
              </Chip>
            ))}
            {sources.length > 0 && (
              <Chip active={mine} onClick={() => setQuery({ mine: mine ? null : '1' })} count={feed.data ? own.length : undefined}>
                My sources
              </Chip>
            )}
          </div>
          <div role="group" aria-label="Sort" className="flex items-center gap-2">
            <span className="label text-faint">Sort</span>
            <Chip active={sort === 'newest'} onClick={() => setQuery({ sort: null })}>
              Newest
            </Chip>
            <Chip active={sort === 'discussed'} onClick={() => setQuery({ sort: 'discussed' })}>
              Most discussed
            </Chip>
          </div>
        </div>

        <FeedBody state={feed} rows={8}>
          {(data) => (
            <>
              <FeedNotice meta={data.meta} hasSample={data.items.some((i) => i.sample)} />
              {sort === 'discussed' && items.length > 0 && (
                <p className="label mt-6 text-faint">Ranked by Hacker News points and comments. Stories not discussed there follow, newest first.</p>
              )}
              {items.length === 0 ? (
                <EmptyState
                  title={mine && !topic ? 'Nothing from your sources yet' : 'Nothing under this topic'}
                  hint={mine && !topic ? 'They have no recent stories that match. Open “My sources” to check them or turn off “AI only”.' : 'No recent stories match this filter. Try another topic or view everything.'}
                >
                  <Chip active={false} onClick={() => setQuery({ topic: null, mine: null })}>
                    Show all news
                  </Chip>
                </EmptyState>
              ) : (
                <>
                  <p className="sr-only" role="status">
                    {items.length} stories
                  </p>
                  <ul>
                    {items.slice(0, shown).map((item, i) => (
                      <NewsRow key={item.id} item={item} index={i % PAGE} now={now} />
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
