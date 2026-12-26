'use client';

// Page chrome: boxed top navigation, clock, status badge, account, mobile menu, footer.

import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { StatusReport } from '../../lib/types';
import { useFeed } from '../api';
import { useAuth } from '../auth';
import { Link } from '../router';
import { Kbd, Skeleton, useNow } from './ui';

export const NAV = [
  { href: '/', label: 'Today', key: '1' },
  { href: '/news', label: 'News', key: '2' },
  { href: '/tools', label: 'Tools', key: '3' },
  { href: '/papers', label: 'Papers', key: '4' },
  { href: '/vault', label: 'My Vault', key: '5' },
  { href: '/about', label: 'About', key: '6' },
] as const;

/** A pixel arrow leaning right. It is the whole About tab, and marks links that leave the site. */
export function ArrowIcon({ className = 'h-3 w-3' }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 12 12" shapeRendering="crispEdges" className={className} fill="currentColor">
      <path d="M3 0h9v9h-3V5H8v1H7v1H6v1H5v1H4v1H3v1H2v1H0v-2h1V9h1V8h1V7h1V6h1V5h1V4h1V3H3z" />
    </svg>
  );
}

/** Shared look for the bordered cells in the header. */
const cell = 'h-9 items-center gap-2 border border-line bg-surface/80 px-3 text-sm text-muted transition-colors duration-200 hover:border-faint hover:text-ink';

/** The vAult mark: a terminal prompt, with the cursor in the accent colour. */
export function Mark({ className = 'h-4 w-4', blink = false }: { className?: string; blink?: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" className={className} fill="none" strokeWidth="2.2">
      <path d="M2.5 4L8.5 10L2.5 16" className="stroke-current" />
      <path d="M10 16H18" className={`stroke-accent ${blink ? 'cursor-blink' : ''}`} />
    </svg>
  );
}

/** Pixel sun and moon. CSS shows the one for the current theme (see .sky-icon). */
export function SkyIcon() {
  return (
    <span aria-hidden="true" className="sky-icon">
      <svg className="moon" viewBox="0 0 16 16" shapeRendering="crispEdges" fill="#ffe2a3">
        <path d="M6 1h3v1H8v1H7v2H6v4h1v2h2v1h4v-1h1v1h-1v1h-1v1h-2v1H6v-1H4v-1H3v-1H2v-2H1V6h1V4h1V3h1V2h2z" />
        <path d="M11 2h1v1h1v1h-1v1h-1V4h-1V3h1zM13 7h1v1h-1z" fill="#ffffff" />
      </svg>
      <svg className="sun" viewBox="0 0 16 16" shapeRendering="crispEdges" fill="#e58a1f">
        <path d="M7 0h2v2H7zM7 14h2v2H7zM0 7h2v2H0zM14 7h2v2h-2zM2 2h2v2H2zM12 2h2v2h-2zM2 12h2v2H2zM12 12h2v2h-2z" />
        <path d="M6 4h4v1h1v1h1v4h-1v1h-1v1H6v-1H5v-1H4V6h1V5h1z" fill="#f6ab35" />
        <path d="M6 5h3v1H7v2H6V7H5V6h1z" fill="#ffe08a" />
      </svg>
    </span>
  );
}

function Clock() {
  const now = useNow(1000);
  // Rendered after mount: the server doesn't know the reader's time zone.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return <p className="label tabular-nums text-faint">--:--</p>;
  const date = new Date(now);
  const time = date.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit', hour12: false });
  const zone = new Intl.DateTimeFormat(undefined, { timeZoneName: 'short' }).formatToParts(date).find((p) => p.type === 'timeZoneName')?.value ?? '';
  return (
    <p className="label tabular-nums text-muted" title="Your local time">
      <time dateTime={date.toISOString().slice(0, 16)}>{time}</time> <span className="text-faint">[{zone}]</span>
    </p>
  );
}

const STATUS_COPY = {
  live: { label: 'Live', dot: 'bg-ok', text: 'All sources responding' },
  partial: { label: 'Partial', dot: 'bg-accent', text: 'Some sources are not responding' },
  sample: { label: 'Sample data', dot: 'bg-bad', text: 'Live sources unreachable; showing labelled placeholders' },
} as const;

export function useStatus() {
  const status = useFeed<StatusReport>('/api/status');
  const { reload } = status;
  useEffect(() => {
    const id = window.setInterval(reload, 120_000);
    return () => window.clearInterval(id);
  }, [reload]);
  return status;
}

export function StatusBadge() {
  const status = useStatus();
  if (!status.data) {
    return (
      <span className="label inline-flex h-9 items-center gap-2 border border-line px-3 text-faint">
        <span className="h-1.5 w-1.5 rounded-full bg-faint" aria-hidden="true" />
        {status.error ? 'Offline' : 'Checking'}
      </span>
    );
  }
  const copy = STATUS_COPY[status.data.mode];
  return (
    <span className="label inline-flex h-9 items-center gap-2 border border-line bg-surface/80 px-3 text-muted" title={`${copy.text} (${status.data.ok}/${status.data.total})`}>
      <span className={`pulse-dot h-1.5 w-1.5 rounded-full ${copy.dot}`} aria-hidden="true" />
      <span className="sr-only">Data status: </span>
      {copy.label}
      <span className="text-faint">
        {status.data.ok}/{status.data.total}
      </span>
    </span>
  );
}

function Wordmark() {
  return (
    <Link href="/" aria-label="vAult, home" className="inline-flex h-9 items-center gap-2 border border-line bg-surface/80 px-3 text-ink transition-colors duration-200 hover:border-faint">
      <Mark blink className="h-[1.125rem] w-[1.125rem]" />
      <span className="wordmark text-lg leading-none">vAult</span>
    </Link>
  );
}

/** Log in link for guests; account menu for signed-in users. */
function Account() {
  const { user, loading, logout } = useAuth();
  const menu = useRef<HTMLDetailsElement>(null);
  if (loading) return null;
  if (!user) {
    return (
      <Link href="/login" className={`hidden md:inline-flex ${cell}`}>
        Log in
      </Link>
    );
  }
  return (
    <details ref={menu} className="group/acct relative hidden md:block">
      <summary className={`inline-flex ${cell}`} aria-label={`Account: ${user.username}`}>
        <span className="grid h-5 w-5 place-items-center bg-ink text-[0.6875rem] font-semibold uppercase text-bg" aria-hidden="true">
          {[...user.username][0]}
        </span>
        <span aria-hidden="true" className="text-faint transition-transform duration-200 group-open/acct:rotate-180">
          ▾
        </span>
      </summary>
      <div className="pop absolute right-0 top-11 z-50 w-64 border border-line bg-bg p-4 shadow-2xl shadow-black/50">
        <p className="label text-faint">Signed in as</p>
        <p className="mt-1 truncate text-ink">{user.username}</p>
        <p className="truncate text-[0.8125rem] text-muted">{user.email}</p>
        <Link href="/settings" onClick={() => menu.current?.removeAttribute('open')} className="label mt-4 flex h-9 w-full items-center justify-center border border-line text-ink transition-colors hover:border-faint">
          Account settings
        </Link>
        <button type="button" onClick={() => void logout()} className="label mt-2 h-9 w-full border border-line text-muted transition-colors hover:border-faint hover:text-ink">
          Log out
        </button>
      </div>
    </details>
  );
}

function MobileMenu({ open, onClose, onSearch, onTheme }: { open: boolean; onClose: () => void; onSearch: () => void; onTheme: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const path = usePathname();
  const { user, logout } = useAuth();
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);

  return (
    <dialog ref={ref} onClose={onClose} aria-label="Menu" className="m-0 h-dvh max-h-none w-screen max-w-none bg-bg p-0 md:hidden">
      <div className="pop flex h-full flex-col px-5 pb-6">
        <div className="flex h-14 items-center justify-between">
          <span className="label text-faint">Menu</span>
          <button type="button" onClick={onClose} className="label -mr-2 h-10 px-2 text-muted">
            Close
          </button>
        </div>
        <nav aria-label="Main" className="mt-4 flex-1">
          <ul className="border-t border-line">
            {NAV.map((item, i) => (
              <li key={item.href} className="rise border-b border-line" style={{ animationDelay: `${i * 40}ms` }}>
                <Link
                  href={item.href}
                  onClick={onClose}
                  aria-current={path === item.href ? 'page' : undefined}
                  className={`display flex items-baseline justify-between py-4 text-3xl ${path === item.href ? 'text-accent' : 'text-ink'}`}
                >
                  <span className="flex items-center gap-3">
                    {item.label}
                    {item.href === '/about' && <ArrowIcon className="h-4 w-4" />}
                  </span>
                  <span className="label text-faint">0{item.key}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="mb-3 flex items-center justify-between gap-3 border border-line px-3 py-2.5">
          {user ? (
            <>
              <Link href="/settings" onClick={onClose} className="min-w-0 truncate text-sm text-ink underline decoration-faint underline-offset-4">
                Account settings
              </Link>
              <button type="button" onClick={() => void logout()} className="label shrink-0 text-muted">
                Log out
              </button>
            </>
          ) : (
            <>
              <span className="text-sm text-muted">Browsing as a guest</span>
              <Link href="/login" onClick={onClose} className="label shrink-0 text-accent">
                Log in →
              </Link>
            </>
          )}
        </div>
        <div className="flex items-center justify-between gap-3">
          <StatusBadge />
          <div className="flex gap-2">
            <button type="button" onClick={onTheme} className="label inline-flex h-10 items-center gap-2 border border-line px-4 text-muted">
              <SkyIcon /> Theme
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onSearch();
              }}
              className="label h-10 bg-ink px-4 text-bg"
            >
              Search
            </button>
          </div>
        </div>
      </div>
    </dialog>
  );
}

export function Header({ onSearch, onTheme }: { onSearch: () => void; onTheme: () => void }) {
  const path = usePathname();
  const [menu, setMenu] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-bg/70 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-[1280px] items-center gap-3 px-5 md:px-10">
        <Wordmark />

        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex h-9 items-stretch border border-line bg-surface/80 p-[3px]">
            {NAV.map((item) => {
              const active = path === item.href || (item.href !== '/' && path.startsWith(`${item.href}/`));
              return (
                <li key={item.href} className="flex">
                  <Link
                    href={item.href}
                    aria-current={active ? 'page' : undefined}
                    title={item.href === '/about' ? 'About vAult' : undefined}
                    className={`group/tab flex items-center gap-1.5 whitespace-nowrap px-2 text-sm transition-colors duration-200 lg:px-3 ${active ? 'bg-line text-ink' : 'text-muted hover:text-ink'}`}
                  >
                    {item.href === '/about' ? (
                      <>
                        <ArrowIcon className="h-3 w-3 transition-transform duration-200 ease-out-soft group-hover/tab:-translate-y-px group-hover/tab:translate-x-px group-hover/tab:text-accent" />
                        <span className="sr-only">{item.label}</span>
                      </>
                    ) : (
                      item.label
                    )}
                    <span className="label hidden text-faint xl:inline" aria-hidden="true">
                      {item.key}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <div className="mr-1 hidden xl:block">
            <Clock />
          </div>
          <div className="hidden lg:block">
            <StatusBadge />
          </div>
          <button type="button" onClick={onSearch} aria-keyshortcuts="K" className={`inline-flex ${cell} pr-2`}>
            Search <Kbd>K</Kbd>
          </button>
          <button type="button" onClick={onTheme} aria-keyshortcuts="T" aria-label="Switch between light and dark theme" title="Switch theme (T)" className={`hidden md:inline-flex ${cell} !px-2`}>
            <SkyIcon />
          </button>
          <Account />
          <button type="button" onClick={() => setMenu(true)} aria-haspopup="dialog" aria-expanded={menu} className="label h-9 border border-line bg-surface/80 px-3 text-ink md:hidden">
            Menu
          </button>
        </div>
      </div>
      <MobileMenu open={menu} onClose={() => setMenu(false)} onSearch={onSearch} onTheme={onTheme} />
    </header>
  );
}

export function Footer() {
  const hints: [string, string][] = [
    ['K', 'Search'],
    ['1–6', 'Sections'],
    ['R', 'Refresh'],
    ['T', 'Theme'],
    ['Esc', 'Close'],
  ];
  return (
    <footer className="mt-24 border-t border-line">
      <div className="mx-auto grid max-w-[1280px] gap-10 px-5 py-12 md:grid-cols-12 md:px-10">
        <div className="md:col-span-5">
          <p className="wordmark flex items-center gap-2.5 text-2xl">
            <Mark className="h-5 w-5" /> vAult
          </p>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted">
            One place to keep up with AI: what happened, what’s new to try, and what’s worth reading. Every item links to its original source.
          </p>
        </div>
        <div className="md:col-span-4">
          <p className="label text-faint">Sources</p>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            Publisher RSS feeds, Google News, Hacker News (Algolia API), Product Hunt, GitHub, arXiv API, Hugging Face Papers and alphaXiv. Thank you to arXiv for use of its
            open access interoperability.
          </p>
        </div>
        <div className="md:col-span-3">
          <p className="label text-faint">Keyboard</p>
          <ul className="mt-3 space-y-2">
            {hints.map(([key, what]) => (
              <li key={key} className="flex items-center gap-3 text-sm text-muted">
                <kbd className="kbd">{key}</kbd> {what}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}

export function Page({ children }: { children: ReactNode }) {
  return <div className="mx-auto max-w-[1280px] px-5 md:px-10">{children}</div>;
}

export function PageFallback() {
  return (
    <Page>
      <div className="pt-24">
        <Skeleton rows={6} />
      </div>
    </Page>
  );
}
