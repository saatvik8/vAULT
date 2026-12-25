'use client';

import { useMemo, type ReactNode } from 'react';
import { TASKS } from '../../lib/tool-tasks';
import type { Tool } from '../../lib/types';
import { NewsBrief } from '../components/cards';
import { Page } from '../components/Shell';
import { CompareButton, CompareTray, DirectoryCard, PRICING, saved, ToolMark } from '../components/tools';
import { External, PageHeader, SaveButton, useNow } from '../components/ui';
import { useNews } from '../news';
import { Link } from '../router';

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="border-b border-line py-3.5">
      <dt className="label text-faint">{label}</dt>
      <dd className="mt-1.5 leading-relaxed text-ink">{children}</dd>
    </div>
  );
}

export function ToolPage({ tool, others, all, term, measured }: { tool: Tool; others: Tool[]; all: Tool[]; term: string | null; measured: string }) {
  const news = useNews();
  const now = useNow();
  const stories = useMemo(() => {
    if (!term) return [];
    const re = new RegExp(`(^|[^\\p{L}\\p{N}])${term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|[^\\p{L}\\p{N}])`, 'iu');
    return (news.data?.items ?? []).filter((n) => !n.sample && re.test(n.title)).slice(0, 5);
  }, [news.data, term]);
  const date = new Date(`${measured}T12:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

  return (
    <>
      <PageHeader art="tools" eyebrow={`03 · Tools / ${tool.category}`} title={tool.name} intro={tool.tagline}>
        <div className="flex flex-wrap items-center gap-2">
          <External href={tool.url} className="label inline-flex h-8 items-center bg-ink px-3 text-bg transition-opacity hover:opacity-85">
            Visit site ↗
          </External>
          <SaveButton item={saved(tool)} />
          <CompareButton tool={tool} />
        </div>
      </PageHeader>
      <Page>
        <Link href="/tools" className="label mt-6 inline-block text-muted hover:text-ink">
          ← All tools
        </Link>
        <div className="mt-6 grid gap-x-14 gap-y-12 lg:grid-cols-[1fr_20rem]">
          <div className="min-w-0">
            <div className="flex items-start gap-5">
              <ToolMark tool={tool} size="lg" />
              <div>
                <h2 className="label text-faint">Good for</h2>
                <p className="mt-2 text-xl leading-snug md:text-2xl">{tool.goodFor}</p>
              </div>
            </div>
            <h2 className="label mt-10 text-faint">Use it to</h2>
            <ul className="mt-3 flex flex-wrap gap-2">
              {tool.tasks?.map((id) => (
                <li key={id}>
                  <Link href={`/tools?task=${id}`} className="inline-flex border border-line px-3 py-1.5 text-sm text-ink transition-colors hover:border-accent hover:text-accent">
                    {TASKS[id].label}
                  </Link>
                </li>
              ))}
            </ul>
            {stories.length > 0 && (
              <section aria-labelledby="in-the-news" className="mt-12">
                <h2 id="in-the-news" className="display border-b border-ink pb-3 text-2xl">
                  In the news
                </h2>
                <ol>
                  {stories.map((n, i) => (
                    <NewsBrief key={n.id} item={n} index={i} now={now} />
                  ))}
                </ol>
              </section>
            )}
          </div>

          <dl className="self-start border-t border-ink">
            <Fact label="Price">
              {PRICING[tool.pricing].long}
              <span className="block text-[0.8125rem] text-muted">Check the site for current prices.</span>
            </Fact>
            <Fact label="Works on">{tool.platforms?.join(', ')}</Fact>
            {tool.was && <Fact label="Previously called">{tool.was}</Fact>}
            {tool.repo && (
              <Fact label="On GitHub">
                <External href={`https://github.com/${tool.repo}`} className="break-words underline decoration-line underline-offset-4 hover:text-accent">
                  {tool.repo}
                </External>
                {tool.stars && <span className="block text-[0.8125rem] text-muted">★ {tool.stars.toLocaleString('en')} stars</span>}
              </Fact>
            )}
            {tool.hnPoints && (
              <Fact label="On Hacker News">
                {tool.hnPoints.toLocaleString('en')} points
                <span className="block text-[0.8125rem] text-muted">Stories naming it in the year to {date}.</span>
              </Fact>
            )}
          </dl>
        </div>

        {others.length > 0 && (
          <section aria-labelledby="alternatives" className="mt-16">
            <h2 id="alternatives" className="display border-b border-ink pb-3 text-2xl">
              Alternatives
            </h2>
            <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {others.map((t, i) => (
                <DirectoryCard key={t.id} tool={t} index={i} />
              ))}
            </ul>
          </section>
        )}
      </Page>
      <CompareTray tools={all} />
    </>
  );
}
