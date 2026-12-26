'use client';

// Pieces shared by the Tools pages: marks, badges, cards, the compare tray.

import { useState } from 'react';
import type { Feed, Tool, ToolCategory } from '../../lib/types';
import { useFeed } from '../api';
import { MAX_COMPARE, setCompare, toggleCompare, useCompare } from '../compare';
import { Link } from '../router';
import { External, SampleTag, SaveButton, Signal, Time, stagger } from './ui';

export const PRICING = {
  free: { label: 'Free', long: 'Free' },
  freemium: { label: 'Free plan', long: 'Free plan, with paid upgrades' },
  paid: { label: 'Paid', long: 'Paid' },
  unknown: { label: 'See site', long: 'Not listed' },
} as const;

/** Tile colours: [background, letter]. The letter is readable on each in both themes. */
const TILE: Record<ToolCategory, [string, string]> = {
  assistants: ['#e0633f', '#fff6e2'],
  writing: ['#f0b04a', '#2a1c10'],
  coding: ['#2c6f6b', '#f1fff9'],
  design: ['#b5487a', '#fff3f8'],
  image: ['#7d4a9a', '#fbf3ff'],
  video: ['#b0402f', '#fff3ec'],
  audio: ['#3f62ad', '#f2f6ff'],
  productivity: ['#8fb84e', '#17240a'],
  research: ['#33588a', '#eef6ff'],
  agents: ['#d98a2b', '#241505'],
  marketing: ['#c9743c', '#fff6ec'],
  business: ['#5a5f74', '#f5f6fb'],
  learning: ['#62b6a0', '#0a241d'],
  career: ['#4d7c8a', '#effaff'],
  developer: ['#3a4060', '#f0f2ff'],
};

/** The tool's own logo on a pixel tile, or its initial when it has none or it won't load. */
export function ToolMark({ tool, size = 'md' }: { tool: Pick<Tool, 'name' | 'category' | 'logo'>; size?: 'xs' | 'sm' | 'md' | 'lg' }) {
  const [failed, setFailed] = useState('');
  const box = { xs: 'h-7 w-7 text-base', sm: 'h-9 w-9 text-xl', md: 'h-12 w-12 text-[1.75rem]', lg: 'h-20 w-20 text-5xl' }[size];
  if (tool.logo && failed !== tool.logo) {
    return (
      <span aria-hidden="true" className={`pixel-tile block shrink-0 select-none bg-line p-px ${box}`}>
        {/* eslint-disable-next-line @next/next/no-img-element -- already the right size and format */}
        <img
          src={tool.logo}
          alt=""
          width={96}
          height={96}
          loading="lazy"
          decoding="async"
          draggable={false}
          referrerPolicy="no-referrer"
          onError={() => setFailed(tool.logo!)}
          className="pixel-tile h-full w-full bg-white object-cover"
        />
      </span>
    );
  }
  const [background, color] = TILE[tool.category];
  const initial = /[\p{L}\p{N}]/u.exec(tool.name)?.[0] ?? '?';
  return (
    <span aria-hidden="true" className={`pixel-tile display grid shrink-0 select-none place-items-center leading-none ${box}`} style={{ background, color }}>
      {initial}
    </span>
  );
}

export function PriceTag({ tool }: { tool: Tool }) {
  const tone = tool.pricing === 'free' ? 'border-ok/60 text-ok' : tool.pricing === 'freemium' ? 'border-line text-ink' : 'border-line text-muted';
  return <span className={`label shrink-0 border px-1.5 py-0.5 ${tone}`}>{PRICING[tool.pricing].label}</span>;
}

const compact = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(n >= 10_000 ? 0 : 1).replace(/\.0$/, '')}k` : String(n));

/** GitHub stars and Hacker News points, where they were found. */
export function Signals({ tool }: { tool: Tool }) {
  if (!tool.stars && !tool.hnPoints) return null;
  return (
    <span className="label flex flex-wrap gap-x-3 text-faint">
      {tool.stars && (
        <span title={`${tool.stars.toLocaleString()} GitHub stars`}>
          <span aria-hidden="true">★ {compact(tool.stars)}</span>
          <span className="sr-only">{tool.stars.toLocaleString()} GitHub stars</span>
        </span>
      )}
      {tool.hnPoints && (
        <span title={`${tool.hnPoints.toLocaleString()} points on Hacker News stories naming it in the past year`}>
          <span aria-hidden="true">HN ▲ {compact(tool.hnPoints)}</span>
          <span className="sr-only">{tool.hnPoints.toLocaleString()} Hacker News points in the past year</span>
        </span>
      )}
    </span>
  );
}

export function CompareButton({ tool }: { tool: Tool }) {
  const picks = useCompare();
  if (!tool.slug) return null;
  const on = picks.includes(tool.slug);
  const full = !on && picks.length >= MAX_COMPARE;
  return (
    <button
      type="button"
      aria-pressed={on}
      disabled={full}
      title={full ? `You can compare ${MAX_COMPARE} tools at a time` : undefined}
      onClick={() => toggleCompare(tool.slug!)}
      className={`label inline-flex h-8 shrink-0 items-center gap-1.5 border px-3 transition-colors duration-200 disabled:opacity-40 ${
        on ? 'border-accent text-accent' : 'border-line text-muted hover:border-faint hover:text-ink'
      }`}
    >
      <span aria-hidden="true">{on ? '✓' : '⇄'}</span>
      Compare<span className="sr-only"> {tool.name}</span>
    </button>
  );
}

export const saved = (tool: Tool) => ({ kind: 'tool' as const, id: tool.id, title: tool.name, url: tool.url, subtitle: tool.tagline });

export function DirectoryCard({ tool, index }: { tool: Tool; index: number }) {
  const name = 'transition-colors duration-200 hover:text-accent';
  return (
    <li className="rise flex flex-col border border-line bg-surface/40 p-5 transition-colors duration-300 hover:border-faint hover:bg-surface" style={stagger(index)}>
      <div className="flex items-start gap-3.5">
        <ToolMark tool={tool} />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-lg font-medium leading-tight tracking-tight">
              {tool.slug ? (
                <Link href={`/tools/${tool.slug}`} className={name}>
                  {tool.name}
                </Link>
              ) : (
                <External href={tool.url} className={`break-words ${name}`}>
                  {tool.name}
                </External>
              )}
            </h3>
            <PriceTag tool={tool} />
          </div>
          <p className="label mt-1 text-faint">
            {tool.category}
            {tool.was && <span className="normal-case"> · was {tool.was}</span>}
            {tool.joined && <span className="text-accent"> · New</span>}
          </p>
        </div>
      </div>
      <p className="mt-4 text-[0.9375rem] leading-relaxed text-ink/90">{tool.tagline}</p>
      <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">
        {tool.goodFor ? (
          <>
            <span className="text-faint">Good for: </span>
            {tool.goodFor}
          </>
        ) : (
          <>
            Found on{' '}
            {tool.discussionUrl ? (
              <External href={tool.discussionUrl} className="underline decoration-line underline-offset-4 hover:text-accent">
                {tool.via}
              </External>
            ) : (
              tool.via
            )}
            {tool.addedAt && ` (${new Date(tool.addedAt).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })})`}. Not reviewed yet.
          </>
        )}
      </p>
      <div className="mt-4">
        <Signals tool={tool} />
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line pt-4">
        <SaveButton item={saved(tool)} />
        <CompareButton tool={tool} />
        <External href={tool.url} className="label ml-auto inline-flex h-8 items-center text-muted transition-colors hover:text-accent" label={`Visit ${tool.name}`}>
          Visit ↗
        </External>
      </div>
    </li>
  );
}

/** One line in the launches timeline. */
export function LaunchRow({ tool, index, now }: { tool: Tool; index: number; now: number }) {
  return (
    <li className="rise flex gap-4 border-b border-line py-5" style={stagger(index)}>
      <ToolMark tool={tool} size="sm" />
      <div className="min-w-0 flex-1">
        <h4 className="text-[1.0625rem] font-medium leading-snug tracking-tight">
          <External href={tool.url} className="group transition-colors duration-200 hover:text-accent">
            {tool.name}
            {tool.url && (
              <span aria-hidden="true" className="ml-1 text-[0.7em] text-faint group-hover:text-accent">
                ↗
              </span>
            )}
          </External>
        </h4>
        <p className="mt-0.5 text-[0.9375rem] leading-relaxed text-muted">{tool.tagline}</p>
        <p className="label mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-faint">
          {tool.sample && <SampleTag />}
          <span className="text-accent">{tool.category}</span>
          {tool.addedAt && <Time iso={tool.addedAt} now={now} />}
          {tool.via && <span>{tool.via}</span>}
          <Signal points={tool.points} comments={tool.comments} href={tool.discussionUrl} />
        </p>
      </div>
      <SaveButton item={saved(tool)} />
    </li>
  );
}

/** The tray for pages that don't already hold the directory: it's fetched once something is picked. */
export function CompareTrayLoader() {
  const picks = useCompare();
  return picks.length ? <LoadedTray /> : null;
}

function LoadedTray() {
  const feed = useFeed<Feed<Tool>>('/api/tools');
  return <CompareTray tools={feed.data?.items ?? []} />;
}

/** Appears at the bottom once something is picked. */
export function CompareTray({ tools }: { tools: Tool[] }) {
  const picks = useCompare();
  const chosen = picks.map((slug) => tools.find((t) => t.slug === slug)).filter((t): t is Tool => !!t);
  if (chosen.length === 0) return null;
  return (
    <div role="region" aria-label="Compare tools" className="pop fixed inset-x-3 bottom-3 z-40 mx-auto flex max-w-3xl flex-wrap items-center gap-3 border border-line bg-bg px-4 py-3 shadow-2xl shadow-black/40">
      <ul className="flex min-w-0 flex-1 flex-wrap gap-2">
        {chosen.map((t) => (
          <li key={t.id} className="flex items-center gap-2 border border-line bg-surface py-1 pl-1 pr-2 text-sm">
            <ToolMark tool={t} size="sm" />
            {t.name}
            <button type="button" onClick={() => toggleCompare(t.slug!)} aria-label={`Remove ${t.name} from comparison`} className="px-1 text-faint hover:text-bad">
              ×
            </button>
          </li>
        ))}
      </ul>
      <button type="button" onClick={() => setCompare([])} className="label h-9 px-2 text-muted hover:text-ink">
        Clear
      </button>
      {chosen.length > 1 ? (
        <Link href={`/tools/compare?t=${chosen.map((t) => t.slug).join(',')}`} className="label inline-flex h-9 items-center bg-ink px-4 text-bg transition-opacity hover:opacity-85">
          Compare {chosen.length}
        </Link>
      ) : (
        <span className="label text-faint">Pick another to compare</span>
      )}
    </div>
  );
}
