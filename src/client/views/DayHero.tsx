'use client';

// The top of the homepage for people who are signed in: a big clock over the scenery and a
// greeting. Which clock is chosen in account settings.

import { CLOCKS, isClock, type ClockId } from '../../lib/account';
import type { AuthUser } from '../auth';
import { Clock, clockFonts, Stage, useTime } from '../components/clocks';
import { SourceStrip } from '../components/SourceStrip';

/** The account's clock. Before it was kept there, the choice was kept in the browser. */
export function clockOf(user: AuthUser): ClockId {
  if (user.clock) return user.clock;
  try {
    const old = window.localStorage.getItem('vault:clock');
    if (isClock(old)) return old;
  } catch {
    /* storage is blocked: start with the first */
  }
  return CLOCKS[0].id;
}

const greeting = (hour: number) => (hour >= 5 && hour < 12 ? 'Good morning' : hour >= 12 && hour < 17 ? 'Good afternoon' : 'Good evening');

export function DayHero({ user }: { user: AuthUser }) {
  const time = useTime();
  const style = clockOf(user);
  return (
    <section aria-labelledby="hello" data-clock={style} className={`day relative -mt-14 overflow-hidden bg-bg text-ink ${clockFonts}`}>
      <Stage style={style} h={time.h} m={time.m} />
      <div aria-hidden="true" className="scrim" />
      <div className="relative mx-auto h-full max-w-[1280px] px-5 pt-[6.75rem] md:px-10">
        <p className="label text-ink">{time.date.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p>
        <p className="sr-only">
          <time dateTime={`${time.h}:${time.m}`}>
            It is {time.h}:{time.m}
          </time>
        </p>
        <div aria-hidden="true" className="mt-5">
          <Clock style={style} h={time.h} m={time.m} s={time.s} />
        </div>
        <h1 id="hello" className="hello display mt-6 max-w-3xl text-3xl normal-case leading-tight sm:text-4xl">
          {greeting(time.date.getHours())}, <span className="block break-words sm:inline">{user.username}</span>
        </h1>
      </div>
      <div className="absolute inset-x-0 bottom-0">
        <SourceStrip />
      </div>
    </section>
  );
}
