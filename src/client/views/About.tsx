'use client';

import { useMemo, useState, type ReactNode } from 'react';
import type { ContributionDay, GitHubCard } from '../../lib/types';
import { useFeed } from '../api';
import { ForestArt } from '../components/art';
import { ArrowIcon, Page, useStatus } from '../components/Shell';
import { External, stagger } from '../components/ui';
import { Link } from '../router';

const plural = (n: number, one: string, many = `${one}s`) => `${n.toLocaleString('en')} ${n === 1 ? one : many}`;
const longDate = (date: string) => new Date(`${date}T12:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

function Inside({ index, title, fact, href, children }: { index: number; title: string; fact: string; href: string; children: ReactNode }) {
  return (
    <li className="rise flex flex-col border-t border-ink pt-5" style={stagger(index)}>
      <h3 className="display text-2xl">
        <Link href={href} className="transition-colors hover:text-accent">
          {title}
        </Link>
      </h3>
      <p className="label mt-2 text-accent">{fact}</p>
      <p className="mt-3 text-[0.9375rem] leading-relaxed text-muted">{children}</p>
    </li>
  );
}

function Fact({ term, children }: { term: string; children: ReactNode }) {
  return (
    <div className="grid gap-x-8 gap-y-1 border-b border-line py-5 md:grid-cols-[12rem_1fr]">
      <dt className="text-ink">{term}</dt>
      <dd className="max-w-2xl leading-relaxed text-muted">{children}</dd>
    </div>
  );
}

const LEVELS = ['bg-line/70', 'bg-accent/35', 'bg-accent/60', 'bg-accent/80', 'bg-accent'];

/** The past year in pixels: a column a week, Sunday at the top. */
function Calendar({ days }: { days: ContributionDay[] }) {
  const { weeks, months, total } = useMemo(() => {
    const lead = days.length ? new Date(`${days[0].date}T00:00:00Z`).getUTCDay() : 0;
    const cells: (ContributionDay | null)[] = [...Array<null>(lead).fill(null), ...days];
    const weeks = Array.from({ length: Math.ceil(cells.length / 7) }, (_, i) => cells.slice(i * 7, i * 7 + 7));
    // Name a month above the first full week that starts in it, leaving room between names.
    const months: { at: number; name: string }[] = [];
    weeks.forEach((week, i) => {
      const first = week.find(Boolean);
      const name = first ? new Date(`${first.date}T00:00:00Z`).toLocaleDateString('en-GB', { month: 'short', timeZone: 'UTC' }) : '';
      if (name && months.at(-1)?.name !== name && i - (months.at(-1)?.at ?? -3) >= 3 && i < weeks.length - 2) months.push({ at: i, name });
    });
    return { weeks, months, total: days.reduce((n, d) => n + d.count, 0) };
  }, [days]);
  const columns = { gridTemplateColumns: `repeat(${weeks.length}, minmax(0, 1fr))` };

  return (
    <figure>
      <figcaption className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <span className="text-lg font-medium tracking-tight text-ink">{plural(total, 'contribution')} in the last year</span>
        <span className="label flex items-center gap-1.5 text-faint" aria-hidden="true">
          Less
          {LEVELS.map((c) => (
            <span key={c} className={`h-2.5 w-2.5 ${c}`} />
          ))}
          More
        </span>
      </figcaption>
      <div aria-hidden="true" className="mt-4">
        <div className="label grid h-5 text-faint" style={columns}>
          {months.map((m, i) => (
            // On a phone there is only room for every other month.
            <span key={m.at} style={{ gridColumnStart: m.at + 1 }} className={`row-start-1 w-0 whitespace-nowrap normal-case ${i % 2 ? 'max-sm:hidden' : ''}`}>
              {m.name}
            </span>
          ))}
        </div>
        <div className="grid gap-px sm:gap-0.5 lg:gap-[3px]" style={columns}>
          {weeks.map((week, i) => (
            <div key={i} className="grid content-start gap-px sm:gap-0.5 lg:gap-[3px]">
              {week.map((d, j) => (d ? <span key={d.date} title={`${d.count ? plural(d.count, 'contribution') : 'No contributions'} on ${longDate(d.date)}`} className={`aspect-square ${LEVELS[d.level]}`} /> : <span key={j} className="aspect-square" />))}
            </div>
          ))}
        </div>
      </div>
    </figure>
  );
}

function Avatar({ src, name }: { src: string; name: string }) {
  const [failed, setFailed] = useState(false);
  const box = 'pixel-tile h-28 w-28 shrink-0 sm:h-44 sm:w-44';
  if (failed) return <span className={`${box} display grid place-items-center bg-accent text-6xl text-bg`}>{name[0]}</span>;
  return (
    <span className={`${box} block bg-ink p-[3px]`}>
      {/* eslint-disable-next-line @next/next/no-img-element -- served by GitHub at the size asked for */}
      <img
        ref={(img) => {
          // It may have failed before the page became interactive, when onError wasn't listening yet.
          if (img?.complete && !img.naturalWidth) setFailed(true);
        }}
        src={`${src}${src.includes('?') ? '&' : '?'}s=352`}
        alt={`${name}’s profile picture`}
        width={176}
        height={176}
        onError={() => setFailed(true)}
        className="pixel-tile h-full w-full bg-surface object-cover"
      />
    </span>
  );
}

function Profile({ card: { profile, days } }: { card: GitHubCard }) {
  return (
    <div className="border border-line bg-surface/40">
      <div className="flex flex-col gap-6 p-6 sm:flex-row sm:items-center sm:gap-9 sm:p-9">
        <Avatar src={profile.avatar} name={profile.name} />
        <div className="min-w-0">
          <h3 className="display text-4xl leading-none md:text-5xl">{profile.name}</h3>
          {profile.bio && (
            <p dir="auto" className="mt-4 max-w-2xl text-[1.0625rem] leading-relaxed text-ink">
              {profile.bio}
            </p>
          )}
          <External href={profile.url} className="mt-6 inline-flex h-11 max-w-full items-center gap-2.5 bg-ink px-4 text-[0.9375rem] font-medium text-bg transition-opacity hover:opacity-85">
            <span className="truncate">github.com/{profile.login}</span> <ArrowIcon className="h-3 w-3 shrink-0" />
          </External>
        </div>
      </div>
      <div className="border-t border-line p-6 sm:p-9">
        <Calendar days={days} />
      </div>
    </div>
  );
}

/** `saved` is the card shipped with the site: it's on screen at once and replaced when GitHub answers. */
export function AboutPage({ saved, toolCount }: { saved: GitHubCard; toolCount: number }) {
  const live = useFeed<GitHubCard>('/api/github');
  const status = useStatus();
  const card = live.data ?? saved;
  const sources = (area: 'news' | 'tools' | 'papers') => status.data?.sources.filter((s) => s.area === area && s.id !== 'curated').length;
  const count = (area: 'news' | 'papers', usual: number) => plural(sources(area) ?? usual, 'source');

  return (
    <>
      <section aria-labelledby="about-title" className="relative -mt-14 overflow-hidden border-b border-line bg-bg text-ink">
        <ForestArt />
        <div className="rise relative mx-auto min-h-[41rem] max-w-[1280px] px-5 pb-56 pt-28 md:min-h-[min(50rem,92vh)] md:px-10 md:pb-72 md:pt-32">
          <p className="label text-ink">06 · About</p>
          <h1 id="about-title" className="display mt-5 max-w-2xl text-[2.125rem] leading-[1.08] sm:text-5xl md:text-6xl">
            One stop for what’s new in AI
          </h1>
          <p className="mt-5 max-w-lg text-base leading-relaxed text-ink/85 md:text-lg">
            vAult brings the latest AI news, papers and tools together on one site, and keeps what you save so you can come back to it.
          </p>
          <External href={card.profile.url} className="mt-8 inline-flex h-12 items-center gap-2.5 bg-ink px-5 text-[0.9375rem] font-medium text-bg transition-opacity hover:opacity-85">
            github.com/{card.profile.login} <ArrowIcon className="h-3 w-3" />
          </External>
        </div>
      </section>

      <Page>
        <section aria-labelledby="inside" className="pt-14 md:pt-20">
          <h2 id="inside" className="display text-3xl md:text-4xl">
            What’s inside
          </h2>
          <ul className="mt-8 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            <Inside index={0} title="News" fact={count('news', 26)} href="/news">
              Research labs, newsrooms, newsletters and Hacker News in one feed. Add any site you follow, and choose whether to see only its AI stories.
            </Inside>
            <Inside index={1} title="Tools" fact={`${toolCount} tools`} href="/tools">
              Say what you need done and find the tool for it. Compare up to three side by side. New launches arrive every day, and the ones that catch on join the list.
            </Inside>
            <Inside index={2} title="Papers" fact={count('papers', 3)} href="/papers">
              What researchers are reading on Hugging Face and alphaXiv, and the newest submissions to arXiv.
            </Inside>
            <Inside index={3} title="My Vault" fact="Yours" href="/vault">
              Save stories, tools and papers, add notes, and sort them into collections.
            </Inside>
          </ul>
        </section>

        <section aria-labelledby="works" className="pt-16 md:pt-24">
          <h2 id="works" className="display border-b border-ink pb-4 text-3xl md:text-4xl">
            How it works
          </h2>
          <dl>
            <Fact term="Kept fresh">News is gathered every ten minutes, tools and papers every half hour.</Fact>
            <Fact term="Straight to the source">Every item links to the original. vAult shows a headline and a line or two, never the whole article.</Fact>
            <Fact term="Open about ranking">Tools are ordered by GitHub stars and Hacker News points, papers by upvotes and comments. A tool that joined by itself is marked New until someone reviews it.</Fact>
            <Fact term="No account needed">Guests’ saved items stay in their own browser. With an account, the vault is there on every device.</Fact>
            <Fact term="Made with">Next.js, React, TypeScript and Tailwind CSS, hosted on Vercel. Every picture is original pixel art, drawn with code.</Fact>
            <Fact term="Thanks to">
              arXiv for use of its open access interoperability, Hugging Face, alphaXiv, Hacker News, Product Hunt and GitHub. Many tool details were checked against the{' '}
              <External href="https://tooldirectory.ai" className="underline decoration-line underline-offset-4 hover:text-accent">
                ToolDirectory.ai
              </External>{' '}
              open dataset (CC BY 4.0). Logos belong to their owners.
            </Fact>
          </dl>
        </section>

        <section aria-labelledby="maker" className="pt-16 md:pt-24">
          <h2 id="maker" className="display pb-6 text-3xl md:text-4xl">
            Who makes it
          </h2>
          <Profile card={card} />
        </section>
      </Page>
    </>
  );
}
