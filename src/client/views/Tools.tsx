'use client';

import { useEffect, useMemo, useState } from 'react';
import { queryTools, toolOfTheDay, type Cost, type ToolSort, type ToolView } from '../../lib/query';
import { isTask, TASKS } from '../../lib/tool-tasks';
import { TOOL_CATEGORIES, type Feed, type Tool, type ToolCategory } from '../../lib/types';
import { useFeed } from '../api';
import { Page } from '../components/Shell';
import { TaskSearch } from '../components/TaskSearch';
import { CompareButton, CompareTray, DirectoryCard, LaunchRow, PriceTag, saved, Signals, ToolMark } from '../components/tools';
import { Chip, EmptyState, External, FeedBody, FeedNotice, PageHeader, SaveButton, ShowMore, Tabs, Updated, useNow } from '../components/ui';
import { Link, setQuery, useLocation } from '../router';

const PAGE = 24;
const SORTS: { value: ToolSort; label: string }[] = [
  { value: 'popular', label: 'Popular' },
  { value: 'newest', label: 'Newest' },
  { value: 'discussed', label: 'Most discussed' },
  { value: 'stars', label: 'Most starred' },
  { value: 'name', label: 'A–Z' },
];
const COSTS: { value: Cost | null; label: string }[] = [
  { value: null, label: 'Any price' },
  { value: 'free-plan', label: 'Free to start' },
  { value: 'free', label: 'Free only' },
];
const SORT_NOTE: Record<ToolSort, string> = {
  popular: 'Ranked by GitHub stars and Hacker News points from the past year, whichever is stronger. Tools with neither come after, in our own order. Cards marked New joined by themselves and haven’t been reviewed.',
  newest: 'Tools that joined by themselves: well-received Show HN launches and fast-growing GitHub projects, latest first. Nobody has reviewed them yet.',
  discussed: 'Points on Hacker News stories naming the tool in the past year. Tools without any are left out.',
  stars: 'Tools with a GitHub repository, by stars.',
  name: 'Every tool, alphabetically. Cards marked New joined by themselves and haven’t been reviewed.',
};

/** "Today", "Yesterday", "Earlier this week", then by date. Uses the reader's own calendar. */
function dayLabel(iso: string, now: number): string {
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  const then = Date.parse(iso);
  const daysAgo = Math.ceil((start.getTime() - then) / 86400_000);
  if (daysAgo <= 0) return 'Today';
  if (daysAgo === 1) return 'Yesterday';
  if (daysAgo < 7) return new Date(then).toLocaleDateString(undefined, { weekday: 'long' });
  if (daysAgo < 14) return 'Last week';
  return 'Earlier';
}

function Spotlight({ tool }: { tool: Tool }) {
  return (
    <section aria-labelledby="tool-of-the-day" className="flex flex-col border border-line bg-surface/40 p-6 md:p-7">
      <h2 id="tool-of-the-day" className="label text-accent">
        Tool of the day
      </h2>
      <div className="mt-5 flex items-center gap-5">
        <ToolMark tool={tool} size="lg" />
        <div className="min-w-0">
          <h3 className="display text-3xl leading-none md:text-4xl">
            <Link href={`/tools/${tool.slug}`} className="transition-colors hover:text-accent">
              {tool.name}
            </Link>
          </h3>
          <p className="mt-3 flex flex-wrap items-center gap-3">
            <PriceTag tool={tool} />
            <span className="label text-faint">{tool.category}</span>
          </p>
        </div>
      </div>
      <p className="mt-6 text-lg leading-relaxed text-ink">{tool.tagline}</p>
      <p className="mt-2 leading-relaxed text-muted">
        <span className="text-faint">Good for: </span>
        {tool.goodFor}
      </p>
      <ul aria-label="Use it to" className="mt-5 flex flex-1 flex-wrap content-start gap-2">
        {tool.tasks?.map((id) => (
          <li key={id}>
            <Link href={`/tools?task=${id}`} className="inline-flex border border-line px-2.5 py-1 text-[0.8125rem] text-ink transition-colors hover:border-accent hover:text-accent">
              {TASKS[id].label}
            </Link>
          </li>
        ))}
      </ul>
      <div className="mt-5">
        <Signals tool={tool} />
      </div>
      <div className="mt-6 flex flex-wrap items-center gap-2">
        <External href={tool.url} className="inline-flex h-10 items-center bg-ink px-4 text-sm font-medium text-bg transition-opacity hover:opacity-85">
          Visit {tool.name} ↗
        </External>
        <SaveButton item={saved(tool)} />
        <CompareButton tool={tool} />
      </div>
    </section>
  );
}

export function ToolsPage() {
  const feed = useFeed<Feed<Tool>>('/api/tools');
  const { query } = useLocation();
  const now = useNow();

  const view: ToolView = query.get('view') === 'new' ? 'new' : 'popular';
  const category = (TOOL_CATEGORIES as readonly string[]).includes(query.get('category') ?? '') ? (query.get('category') as ToolCategory) : null;
  const cost = COSTS.find((c) => c.value && c.value === query.get('cost'))?.value ?? null;
  const rawTask = query.get('task');
  const task = view === 'popular' && isTask(rawTask) ? rawTask : null;
  const sort = SORTS.find((s) => s.value === query.get('sort'))?.value ?? 'popular';
  const q = query.get('q') ?? '';
  const [shown, setShown] = useState(PAGE);
  useEffect(() => setShown(PAGE), [view, category, cost, task, sort, q]);

  const all = useMemo(() => feed.data?.items ?? [], [feed.data]);
  const directory = useMemo(() => all.filter((t) => t.origin === 'curated'), [all]);
  const launches = useMemo(() => queryTools(all, { view: 'new' }), [all]);
  const scope = useMemo(() => ({ view, q, ...(view === 'popular' && { cost, task, sort }) }), [view, cost, task, sort, q]);
  const inScope = useMemo(() => queryTools(all, scope), [all, scope]);
  const items = useMemo(() => (category ? inScope.filter((t) => t.category === category) : inScope), [inScope, category]);
  const spotlight = useMemo(() => toolOfTheDay(directory, new Date(now)), [directory, now]);

  const filtered = Boolean(category || cost || q || task);
  const clear = () => setQuery({ category: null, cost: null, q: null, task: null });
  const groups = useMemo(() => {
    const out: { label: string; tools: Tool[] }[] = [];
    if (view !== 'new') return out;
    for (const t of items.slice(0, shown)) {
      const label = dayLabel(t.addedAt ?? '', now);
      if (out.at(-1)?.label !== label) out.push({ label, tools: [] });
      out.at(-1)!.tools.push(t);
    }
    return out;
  }, [view, items, shown, now]);

  return (
    <>
      <PageHeader art="tools" eyebrow="03 · Tools" title="Tools" intro="Say what you need done and find the tool for it, or see what launched today.">
        <Updated meta={feed.data?.meta} state={feed} />
      </PageHeader>
      <Page>
        <TaskSearch tools={directory} task={task} q={q} />

        {view === 'popular' && !filtered && spotlight && (
          <div className="grid gap-6 border-b border-line py-8 lg:grid-cols-2 lg:gap-8">
            <Spotlight tool={spotlight} />
            <section aria-labelledby="just-launched">
              <div className="flex items-baseline justify-between border-b border-ink pb-3">
                <h2 id="just-launched" className="display text-2xl">
                  Just launched
                </h2>
                <button type="button" onClick={() => setQuery({ view: 'new' })} className="label text-muted hover:text-ink">
                  All {launches.length} →
                </button>
              </div>
              <ul>
                {launches.slice(0, 4).map((t, i) => (
                  <LaunchRow key={t.id} tool={t} index={i} now={now} />
                ))}
              </ul>
            </section>
          </div>
        )}

        <div className="flex flex-col gap-5 border-b border-line py-5 xl:flex-row xl:items-end xl:justify-between">
          <Tabs
            label="View"
            value={view}
            onChange={(v) => setQuery({ view: v === 'popular' ? null : v, task: null, cost: null, sort: null, category: null })}
            options={[
              { value: 'popular', label: 'Directory' },
              { value: 'new', label: 'New launches' },
            ]}
          />
          {view === 'popular' && (
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
              <div role="group" aria-label="Price" className="flex gap-2">
                {COSTS.map((c) => (
                  <Chip key={c.label} active={cost === c.value} onClick={() => setQuery({ cost: c.value })}>
                    {c.label}
                  </Chip>
                ))}
              </div>
              <label className="label flex items-center gap-2 text-faint">
                Sort
                <select
                  value={sort}
                  onChange={(e) => setQuery({ sort: e.target.value === 'popular' ? null : e.target.value })}
                  className="label h-8 rounded-none border border-line bg-bg px-2 text-ink"
                >
                  {SORTS.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          )}
        </div>

        <div className="lg:grid lg:grid-cols-[11rem_1fr] lg:gap-12">
          <nav aria-label="Categories" className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 py-4 lg:sticky lg:top-20 lg:mx-0 lg:block lg:self-start lg:space-y-0.5 lg:overflow-visible lg:px-0 lg:py-8">
            <p className="label hidden pb-3 text-faint lg:block">Browse</p>
            {[null, ...TOOL_CATEGORIES].map((c) => {
              const active = category === c;
              const count = c ? inScope.filter((t) => t.category === c).length : inScope.length;
              if (c && count === 0 && !active) return null;
              return (
                <button
                  key={c ?? 'all'}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setQuery({ category: c })}
                  className={`label flex h-8 shrink-0 items-center justify-between gap-3 rounded-none border px-3 transition-colors duration-200 lg:h-9 lg:w-full lg:border-0 lg:border-l lg:px-4 ${
                    active ? 'border-ink bg-ink text-bg lg:border-accent lg:bg-transparent lg:text-accent' : 'border-line text-muted hover:text-ink'
                  }`}
                >
                  {c ?? 'All'}
                  {feed.data && <span className={active ? 'opacity-70' : 'text-faint'}>{count}</span>}
                </button>
              );
            })}
          </nav>

          <div className="min-w-0">
            <FeedBody state={feed} rows={5}>
              {(data) => (
                <>
                  <FeedNotice meta={data.meta} hasSample={view === 'new' && items.some((i) => i.sample)} />
                  <p className="mt-6 max-w-3xl text-[0.8125rem] leading-relaxed text-muted">
                    {view === 'popular' ? `${SORT_NOTE[sort]} Prices change; check the tool’s site.` : 'AI launches from Show HN and Product Hunt, newest first. These are found automatically and haven’t been reviewed.'}
                  </p>
                  {items.length === 0 ? (
                    <EmptyState title={filtered ? 'No tools match' : 'No launches yet'} hint={filtered ? 'Nothing fits these filters. Clear them, or describe the job in other words.' : 'New launches appear here as they are posted.'}>
                      {filtered && (
                        <Chip active={false} onClick={clear}>
                          Clear filters
                        </Chip>
                      )}
                    </EmptyState>
                  ) : (
                    <>
                      <p className="sr-only" role="status">
                        {items.length} tools
                      </p>
                      {view === 'popular' ? (
                        <ul className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                          {items.slice(0, shown).map((tool, i) => (
                            <DirectoryCard key={tool.id} tool={tool} index={i % PAGE} />
                          ))}
                        </ul>
                      ) : (
                        groups.map((g) => (
                          <section key={g.label} aria-label={g.label} className="mt-8">
                            <h3 className="display border-b border-ink pb-2 text-2xl">
                              {g.label} <span className="label align-middle text-faint">{g.tools.length}</span>
                            </h3>
                            <ul>
                              {g.tools.map((tool, i) => (
                                <LaunchRow key={tool.id} tool={tool} index={i} now={now} />
                              ))}
                            </ul>
                          </section>
                        ))
                      )}
                      <ShowMore shown={shown} total={items.length} onMore={() => setShown((s) => s + PAGE)} />
                    </>
                  )}
                </>
              )}
            </FeedBody>
          </div>
        </div>
      </Page>
      <CompareTray tools={directory} />
    </>
  );
}
