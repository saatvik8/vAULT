'use client';

import { useMemo, type ReactNode } from 'react';
import { TASK_IDS, TASKS } from '../../lib/tool-tasks';
import { TOOL_CATEGORIES, type Tool } from '../../lib/types';
import { MAX_COMPARE, setCompare } from '../compare';
import { Page } from '../components/Shell';
import { PRICING, saved, ToolMark } from '../components/tools';
import { EmptyState, External, PageHeader, SaveButton } from '../components/ui';
import { Link, setQuery, useLocation } from '../router';

export function ComparePage({ all }: { all: Tool[] }) {
  const { query } = useLocation();
  const raw = query.get('t') ?? '';
  const tools = useMemo(
    () =>
      [...new Set(raw.split(','))]
        .map((slug) => all.find((t) => t.slug === slug))
        .filter((t): t is Tool => !!t)
        .slice(0, MAX_COMPARE),
    [raw, all],
  );
  const choose = (slugs: string[]) => {
    setCompare(slugs);
    setQuery({ t: slugs.join(',') });
  };
  const slugs = tools.map((t) => t.slug!);
  const tasks = TASK_IDS.filter((id) => tools.some((t) => t.tasks?.includes(id)));

  const row = (label: string, cell: (t: Tool) => ReactNode) => (
    <tr key={label} className="border-b border-line align-top">
      <th scope="row" className="label w-40 py-4 pr-4 text-left font-normal text-faint">
        {label}
      </th>
      {tools.map((t) => (
        <td key={t.id} className="py-4 pr-6 text-[0.9375rem] leading-relaxed text-ink">
          {cell(t)}
        </td>
      ))}
    </tr>
  );

  return (
    <>
      <PageHeader art="tools" eyebrow="03 · Tools / compare" title="Compare" intro="Up to three tools side by side. The address of this page can be shared." />
      <Page>
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line py-5">
          <Link href="/tools" className="label text-muted hover:text-ink">
            ← All tools
          </Link>
          {tools.length < MAX_COMPARE && (
            <label className="label flex items-center gap-3 text-faint">
              Add a tool
              <select value="" onChange={(e) => e.target.value && choose([...slugs, e.target.value])} className="h-9 max-w-56 rounded-none border border-line bg-bg px-2 font-sans text-sm normal-case tracking-normal text-ink">
                <option value="">Choose…</option>
                {TOOL_CATEGORIES.map((c) => (
                  <optgroup key={c} label={c[0].toUpperCase() + c.slice(1)}>
                    {all
                      .filter((t) => t.category === c && !slugs.includes(t.slug!))
                      .map((t) => (
                        <option key={t.id} value={t.slug}>
                          {t.name}
                        </option>
                      ))}
                  </optgroup>
                ))}
              </select>
            </label>
          )}
        </div>
        {tools.length === 0 ? (
          <EmptyState title="Nothing to compare yet" hint="Choose a tool above, or press Compare on any card in the directory." />
        ) : (
          <div className="relative overflow-x-auto">
            <table className="w-full border-collapse" style={{ minWidth: `${10 + tools.length * 14}rem` }}>
              <thead>
                <tr className="border-b border-ink align-bottom">
                  <td className="w-40" />
                  {tools.map((t) => (
                    <th key={t.id} scope="col" className="py-6 pr-6 text-left font-normal">
                      <ToolMark tool={t} />
                      <Link href={`/tools/${t.slug}`} className="display mt-3 block text-2xl leading-tight hover:text-accent">
                        {t.name}
                      </Link>
                      <button type="button" onClick={() => choose(slugs.filter((s) => s !== t.slug))} className="label mt-2 text-faint hover:text-bad">
                        Remove<span className="sr-only"> {t.name}</span>
                      </button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {row('What it is', (t) => t.tagline)}
                {row('Good for', (t) => t.goodFor)}
                {row('Price', (t) => PRICING[t.pricing].long)}
                {row('Works on', (t) => t.platforms?.join(', '))}
                {row('On GitHub', (t) =>
                  t.repo ? (
                    <External href={`https://github.com/${t.repo}`} className="underline decoration-line underline-offset-4 hover:text-accent">
                      {t.stars ? `★ ${t.stars.toLocaleString('en')}` : t.repo}
                    </External>
                  ) : (
                    <span className="text-faint">Not listed</span>
                  ),
                )}
                {row('Hacker News, past year', (t) => (t.hnPoints ? `${t.hnPoints.toLocaleString('en')} points` : <span className="text-faint">Not found</span>))}
                {tasks.map((id) =>
                  row(TASKS[id].label, (t) =>
                    t.tasks?.includes(id) ? (
                      <span className="text-ok">
                        <span aria-hidden="true">✓</span>
                        <span className="sr-only">Yes</span>
                      </span>
                    ) : (
                      <span className="text-faint">
                        <span aria-hidden="true">–</span>
                        <span className="sr-only">Not a main use</span>
                      </span>
                    ),
                  ),
                )}
                {row('', (t) => (
                  <span className="flex flex-wrap items-center gap-3">
                    <SaveButton item={saved(t)} />
                    <External href={t.url} className="label text-muted hover:text-accent" label={`Visit ${t.name}`}>
                      Visit ↗
                    </External>
                  </span>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Page>
    </>
  );
}
