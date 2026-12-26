'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { CLOCKS, MAX_USERNAME, type ClockId } from '../../lib/account';
import { useAuth, type AuthUser } from '../auth';
import { Clock, clockFonts, Stage, useTime } from '../components/clocks';
import { Page } from '../components/Shell';
import { Skeleton } from '../components/ui';
import { Link } from '../router';
import { clockOf } from './DayHero';

/** What the last change came to: saved, or why it wasn't. */
type Outcome = { ok: boolean; text: string } | null;

function Said({ id, outcome }: { id: string; outcome: Outcome }) {
  return (
    <p id={id} role="status" className={`min-h-6 text-sm leading-6 ${outcome?.ok ? 'text-ok' : 'text-bad'}`}>
      {outcome?.text}
    </p>
  );
}

function Username({ user }: { user: AuthUser }) {
  const { update } = useAuth();
  const [name, setName] = useState(user.username);
  const [busy, setBusy] = useState(false);
  const [outcome, setOutcome] = useState<Outcome>(null);
  const same = name.trim() === user.username;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy || same) return;
    setBusy(true);
    const problem = await update({ username: name });
    setBusy(false);
    setOutcome(problem ? { ok: false, text: problem } : { ok: true, text: 'Saved.' });
  };

  return (
    <form onSubmit={submit} className="max-w-md">
      <label htmlFor="username" className="block text-sm font-medium text-ink">
        Username
      </label>
      <div className="mt-2 flex gap-2">
        <input
          id="username"
          name="username"
          autoComplete="nickname"
          required
          maxLength={MAX_USERNAME}
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setOutcome(null);
          }}
          aria-describedby="username-hint username-said"
          className="h-11 min-w-0 flex-1 border border-line bg-surface px-3.5 text-[0.9375rem] text-ink transition-colors focus:border-faint"
        />
        <button type="submit" disabled={busy || same || !name.trim()} className="h-11 shrink-0 bg-ink px-5 text-[0.9375rem] font-medium text-bg transition-opacity hover:opacity-85 disabled:opacity-40">
          {busy ? 'Saving…' : 'Save'}
        </button>
      </div>
      <p id="username-hint" className="mt-2 text-sm text-muted">
        The homepage greets you with it.
      </p>
      <Said id="username-said" outcome={outcome} />
    </form>
  );
}

function ClockPicker({ user }: { user: AuthUser }) {
  const { update } = useAuth();
  const time = useTime();
  const [chosen, setChosen] = useState<ClockId>(() => clockOf(user));
  const [outcome, setOutcome] = useState<Outcome>(null);
  // Another tab or device may have changed it.
  useEffect(() => setChosen(clockOf(user)), [user]);

  const pick = async (id: ClockId) => {
    setChosen(id);
    setOutcome(null);
    const problem = await update({ clock: id });
    if (problem) setChosen(clockOf(user));
    setOutcome(problem ? { ok: false, text: problem } : { ok: true, text: `Saved. Your homepage now shows ${CLOCKS.find((c) => c.id === id)!.name}.` });
  };

  return (
    <fieldset className={clockFonts} aria-describedby="clock-said">
      <legend className="display text-2xl">Homepage clock</legend>
      <p className="mt-2 text-[0.9375rem] text-muted">Pick one and it is saved straight away, on all your devices.</p>
      <Said id="clock-said" outcome={outcome} />
      <div className="mt-3 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {CLOCKS.map((c) => (
          <label key={c.id} className="group cursor-pointer">
            <input type="radio" name="clock" value={c.id} checked={chosen === c.id} onChange={() => void pick(c.id)} className="peer sr-only" />
            <span
              data-clock={c.id}
              className="mini block border border-line outline outline-2 outline-offset-2 outline-transparent transition-[outline-color] duration-200 group-hover:outline-line peer-checked:outline-accent peer-focus-visible:outline-ink"
            >
              <Stage style={c.id} h={time.h} m={time.m} still />
              <span aria-hidden="true" className="face">
                <Clock style={c.id} h={time.h} m={time.m} s={time.s} />
              </span>
            </span>
            <span className="mt-3 flex items-baseline justify-between text-ink">
              {c.name}
              {chosen === c.id && <span className="label text-accent">In use</span>}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function SettingsPage() {
  const { user, loading } = useAuth();
  return (
    <Page>
      <h1 className="display pt-14 text-4xl leading-none md:pt-20 md:text-6xl">Account settings</h1>
      {loading ? (
        <Skeleton rows={4} />
      ) : !user ? (
        <div className="mt-8 max-w-md">
          <p className="leading-relaxed text-muted">Log in to choose a username and the clock on your homepage.</p>
          <Link href="/login" className="mt-6 inline-flex h-11 items-center bg-ink px-5 text-[0.9375rem] font-medium text-bg transition-opacity hover:opacity-85">
            Log in
          </Link>
        </div>
      ) : (
        <>
          <div className="mt-10 grid gap-x-14 gap-y-8 border-t border-line pt-8 md:grid-cols-2">
            <Username key={user.id} user={user} />
            <div>
              <p className="text-sm font-medium text-ink">Email</p>
              <p className="mt-2 flex min-h-11 items-center break-all text-[0.9375rem] text-muted">{user.email}</p>
            </div>
          </div>
          <div className="mt-10 border-t border-line pt-8">
            <ClockPicker user={user} />
          </div>
        </>
      )}
    </Page>
  );
}
