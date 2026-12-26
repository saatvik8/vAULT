'use client';

// The top of the homepage for people who are signed in: the time, what has come in since
// their last visit, and the first thing to open in each section.

import { useMemo, useState, type ReactNode } from 'react';
import { timeAgo } from '../../lib/text';
import type { NewsItem, Paper, Tool } from '../../lib/types';
import { Scene } from '../components/art';
import { Clock, clockFonts, CLOCKS, useTime, type ClockId } from '../components/clocks';
import { ToolMark } from '../components/tools';
import { External, useNow } from '../components/ui';
import { Link } from '../router';
import { lastVisit, sinceLast } from '../visit';
import './day.css';

const STYLE_KEY = 'vault:clock';

function useClockStyle(): [ClockId, (step: number) => void] {
  const [style, setStyle] = useState<ClockId>(() => {
    try {
      const saved = window.localStorage.getItem(STYLE_KEY);
      return (CLOCKS.find((c) => c.id === saved) ?? CLOCKS[0]).id;
    } catch {
      return CLOCKS[0].id;
    }
  });
  const change = (step: number) => {
    const next = CLOCKS[(CLOCKS.findIndex((c) => c.id === style) + step + CLOCKS.length) % CLOCKS.length].id;
    setStyle(next);
    try {
      window.localStorage.setItem(STYLE_KEY, next);
    } catch {
      /* it just won't be remembered */
    }
  };
  return [style, change];
}

const greeting = (hour: number) => (hour < 5 ? 'Up late.' : hour < 12 ? 'Good morning.' : hour < 17 ? 'Good afternoon.' : 'Good evening.');

function Lead({ label, href, className = '', children }: { label: string; href: string; className?: string; children: ReactNode }) {
  return (
    <div className={`min-w-0 flex-col py-5 md:px-7 md:first:pl-0 md:last:pr-0 ${className}`}>
      <Link href={href} className="label w-fit text-accent hover:text-ink">
        {label} →
      </Link>
      {children}
    </div>
  );
}

const lead = 'mt-1.5 line-clamp-2 font-medium leading-snug text-ink transition-colors hover:text-accent';

export function DayHero({ story, launch, paper, news, tools, papers }: { story?: NewsItem; launch?: Tool; paper?: Paper; news?: NewsItem[]; tools?: Tool[]; papers?: Paper[] }) {
  const time = useTime();
  const now = useNow();
  const [style, change] = useClockStyle();
  const [before] = useState(lastVisit);
  const hour = time.date.getHours();
  const words = useMemo(() => sinceLast(before, Date.now(), { news, tools, papers }), [before, news, tools, papers]);
  const name = CLOCKS.find((c) => c.id === style)!.name;
  const arrow = 'grid h-9 w-9 place-items-center border border-line bg-bg/75 text-muted transition-colors hover:border-faint hover:text-ink';

  return (
    <section aria-label="Today" data-clock={style} className={`day relative -mt-14 overflow-hidden bg-bg text-ink ${clockFonts}`}>
      <div aria-hidden="true" className="stage">
        <Scene name="hero-dark" eager className="only-dark" />
        <Scene name="hero-light" eager className="only-light" />
        {style === 'summit' && (
          <>
            <span className="behind hours">{time.h}</span>
            <span className="behind minutes">{time.m}</span>
            {/* eslint-disable-next-line @next/next/no-img-element -- a cut-out of the scene above, pixel for pixel */}
            <img src="/art/hero-dark-front.webp" alt="" className="front only-dark" />
            {/* eslint-disable-next-line @next/next/no-img-element -- as above */}
            <img src="/art/hero-light-front.webp" alt="" className="front only-light" />
          </>
        )}
      </div>
      <div aria-hidden="true" className="scrim" />

      <div className="relative mx-auto h-full max-w-[1280px] px-5 pt-[6.75rem] md:px-10">
        <p className="label text-ink">{time.date.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p>
        <h1 className="sr-only">
          <time dateTime={`${time.h}:${time.m}`}>
            It is {time.h}:{time.m}
          </time>
        </h1>
        <div aria-hidden="true" className="mt-5">
          <Clock style={style} h={time.h} m={time.m} s={time.s} />
        </div>
        <div className="words mt-6 max-w-[29.5rem]">
          <p className="note text-pretty leading-relaxed text-ink/90 sm:text-lg">
            {greeting(hour)} {words}
          </p>
          {CLOCKS.length > 1 && (
            <div role="group" aria-label="Clock style" className="mt-4 flex items-center gap-1.5">
              <button type="button" onClick={() => change(-1)} aria-label="Previous clock" className={arrow}>
                <span aria-hidden="true">←</span>
              </button>
              <button type="button" onClick={() => change(1)} aria-label="Next clock" className={arrow}>
                <span aria-hidden="true">→</span>
              </button>
              <span role="status" className="label flex h-9 items-center border border-line bg-bg/75 px-3 text-ink">
                {name}
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="absolute inset-x-0 bottom-0 border-t border-line bg-bg/85 backdrop-blur-sm">
        <div className="mx-auto grid max-w-[1280px] px-5 md:grid-cols-3 md:divide-x md:divide-line md:px-10">
          <Lead label="News" href="/news" className="flex">
            {story ? (
              <>
                <External href={story.url} className={lead}>
                  {story.title}
                </External>
                <p className="label mt-2 truncate text-faint">
                  {timeAgo(story.publishedAt, now)} · {story.source}
                </p>
              </>
            ) : (
              <p className="mt-1.5 text-muted">Loading…</p>
            )}
          </Lead>
          <Lead label="Tools" href="/tools?view=new" className="hidden md:flex">
            {launch ? (
              <div className="mt-1.5 flex min-w-0 gap-3">
                <ToolMark tool={launch} size="sm" />
                <div className="min-w-0">
                  <External href={launch.url} className="line-clamp-1 font-medium leading-snug text-ink transition-colors hover:text-accent">
                    {launch.name}
                  </External>
                  <p className="mt-0.5 line-clamp-2 text-sm leading-snug text-muted">{launch.tagline}</p>
                </div>
              </div>
            ) : (
              <p className="mt-1.5 text-muted">Loading…</p>
            )}
          </Lead>
          <Lead label="Papers" href="/papers" className="hidden md:flex">
            {paper ? (
              <>
                <External href={paper.absUrl} className={lead}>
                  {paper.title}
                </External>
                <p className="label mt-2 truncate text-faint">
                  {paper.upvotes ? `▲ ${paper.upvotes} · ` : ''}
                  {timeAgo(paper.publishedAt, now)}
                </p>
              </>
            ) : (
              <p className="mt-1.5 text-muted">Loading…</p>
            )}
          </Lead>
        </div>
      </div>
    </section>
  );
}
