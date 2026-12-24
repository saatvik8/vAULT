'use client';

// Add and manage custom news sources.

import { useEffect, useRef, useState, type FormEvent } from 'react';
import type { FoundSource } from '../../lib/sources/custom';
import { CUSTOM_PREFIX, MAX_SOURCES, type SourceStatus } from '../../lib/types';
import { useVault } from '../vault/store';
import { Chip } from './ui';

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export function SourcesDialog({ open, onClose, status }: { open: boolean; onClose: () => void; status: SourceStatus[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const { sources, storage, addSource, setSourceAiOnly, removeSource } = useVault();
  const [url, setUrl] = useState('');
  const [aiOnly, setAiOnly] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const full = sources.length >= MAX_SOURCES;

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (open && !el.open) {
      setMessage(null);
      el.showModal();
      input.current?.focus();
    }
    if (!open && el.open) el.close();
  }, [open]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy || full) return;
    if (!url.trim()) return setMessage({ ok: false, text: 'Enter a website or feed address.' });
    setBusy(true);
    setMessage(null);
    try {
      const res = await fetch('/api/sources/find', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ url }) });
      const found = (await res.json()) as FoundSource & { error?: string };
      if (!res.ok) return setMessage({ ok: false, text: found.error ?? 'Something went wrong. Try again.' });
      if (sources.some((s) => s.url === found.url)) return setMessage({ ok: false, text: `${found.name} is already one of your sources.` });
      if (!(await addSource({ name: found.name, url: found.url, aiOnly }))) return setMessage({ ok: false, text: 'Couldn’t save that source. Try again.' });
      setUrl('');
      const shown = aiOnly ? found.aiCount : found.count;
      setMessage({
        ok: true,
        text:
          found.count === 0
            ? `Added ${found.name}. It has no stories from the last 90 days, so nothing will show until it posts again.`
            : shown === 0
              ? `Added ${found.name}. None of its recent stories mention AI; turn off “AI only” below to see them.`
              : `Added ${found.name} with ${plural(shown, 'recent story', 'recent stories')}.`,
      });
    } catch {
      setMessage({ ok: false, text: 'Couldn’t reach vAult. Check your connection and try again.' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      onClick={(e) => e.target === dialog.current && onClose()}
      aria-labelledby="sources-title"
      className="m-0 mx-auto mt-[8vh] w-[min(40rem,calc(100vw-1.5rem))] max-w-none overflow-hidden rounded-none border border-line bg-bg p-0 shadow-2xl shadow-black/50"
    >
      <div className="pop flex max-h-[82vh] flex-col">
        <div className="flex items-center justify-between gap-4 border-b border-line px-5 py-4">
          <h2 id="sources-title" className="display text-2xl">
            My sources
          </h2>
          <button type="button" onClick={onClose} className="label -mr-2 h-9 px-2 text-muted transition-colors hover:text-ink">
            Close
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-5">
          <form onSubmit={submit} noValidate>
            <label htmlFor="source-url" className="text-sm font-medium text-ink">
              Website or feed link
            </label>
            <div className="mt-2 flex flex-col gap-2 sm:flex-row">
              <input
                ref={input}
                id="source-url"
                type="url"
                inputMode="url"
                autoComplete="off"
                spellCheck={false}
                value={url}
                maxLength={2000}
                disabled={full}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="example.com or example.com/feed.xml"
                aria-describedby="source-hint source-message"
                className="h-11 min-w-0 flex-1 rounded-none border border-line bg-surface px-3.5 text-[0.9375rem] text-ink placeholder:text-faint focus:border-faint disabled:opacity-50"
              />
              <button type="submit" disabled={busy || full} className="h-11 shrink-0 bg-ink px-5 text-[0.9375rem] font-medium text-bg transition-opacity hover:opacity-85 disabled:opacity-50">
                {busy ? 'Looking…' : 'Add source'}
              </button>
            </div>
            <label className="mt-3 flex w-fit cursor-pointer items-center gap-2.5 text-sm text-ink">
              <input type="checkbox" checked={aiOnly} onChange={(e) => setAiOnly(e.target.checked)} className="h-4 w-4 accent-accent" />
              Only show its stories about AI
            </label>
            <p id="source-hint" className="mt-3 text-[0.8125rem] leading-relaxed text-muted">
              {full
                ? `You’ve reached the limit of ${MAX_SOURCES} sources. Remove one to add another.`
                : 'Works with any site that has an RSS or Atom feed. Paste the site’s address and vAult looks for the feed.'}
            </p>
            <p id="source-message" role="status" className={`text-sm leading-relaxed ${message ? 'mt-3' : ''} ${message?.ok ? 'text-ok' : 'text-bad'}`}>
              {message?.text}
            </p>
          </form>

          {sources.length > 0 && (
            <ul aria-label="Your sources" className="mt-6 border-t border-line">
              {sources.map((s) => {
                const state = status.find((x) => x.id === CUSTOM_PREFIX + s.id);
                return (
                  <li key={s.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-line py-3.5">
                    <div className="min-w-0 flex-1 basis-56">
                      <p className="truncate font-medium text-ink">{s.name}</p>
                      <p className="truncate text-[0.8125rem] text-muted" title={s.url}>
                        {new URL(s.url).hostname.replace(/^www\./, '')}
                        {state && (state.ok ? ` · ${plural(state.count, 'story', 'stories')}` : '')}
                        {state && !state.ok && <span className="text-bad"> · Not responding</span>}
                      </p>
                    </div>
                    <Chip active={s.aiOnly} onClick={() => setSourceAiOnly(s.id, !s.aiOnly)}>
                      AI only<span className="sr-only"> for {s.name}</span>
                    </Chip>
                    <button
                      type="button"
                      onClick={() => {
                        removeSource(s.id);
                        setMessage(null);
                        input.current?.focus();
                      }}
                      className="label h-8 border border-line px-3 text-muted transition-colors hover:border-bad hover:text-bad"
                    >
                      Remove<span className="sr-only"> {s.name}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <p className="border-t border-line px-5 py-3 text-[0.8125rem] text-muted">
          {storage === 'account' ? 'Saved to your account.' : 'Saved in this browser. Log in to keep your sources in an account.'}
        </p>
      </div>
    </dialog>
  );
}
