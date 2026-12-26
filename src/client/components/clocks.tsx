'use client';

// Six faces for the big clock on the signed-in homepage. They share one job: show hours
// and minutes large, and seconds when the style has room for them. The list of them is in
// lib/account.ts, the styling in day.css, and people pick one in account settings.

import localFont from 'next/font/local';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import type { ClockId } from '../../lib/account';
import { Scene } from './art';
import '../views/day.css';

// Downloaded only when a clock that uses them is on screen.
const flip = localFont({ src: '../fonts/jersey-10-latin-400-normal.woff2', variable: '--font-flip', preload: false, display: 'block' });
const arcade = localFont({ src: '../fonts/press-start-2p-latin-400-normal.woff2', variable: '--font-arcade', preload: false, display: 'block' });
const summit = localFont({ src: '../fonts/pixelify-sans-latin-700-normal.woff2', variable: '--font-summit', preload: false, display: 'block' });
export const clockFonts = `${flip.variable} ${arcade.variable} ${summit.variable}`;

interface Time {
  h: string;
  m: string;
  s: string;
}

// ── Alarm clock: seven segments on a 13 by 23 pixel grid ──
type Rect = [x: number, y: number, w: number, h: number];
const column = (x: number, y: number, left: boolean): Rect[] => [0, 1, 2].map((k) => [x + (left ? k : 2 - k), y + k, 1, 9 - 2 * k]);
const SEGMENTS: Record<string, Rect[]> = {
  a: [[1, 0, 11, 1], [2, 1, 9, 1], [3, 2, 7, 1]],
  b: column(10, 1.5, false),
  c: column(10, 12.5, false),
  d: [[3, 20, 7, 1], [2, 21, 9, 1], [1, 22, 11, 1]],
  e: column(0, 12.5, true),
  f: column(0, 1.5, true),
  g: [[3, 10, 7, 1], [2, 11, 9, 1], [3, 12, 7, 1]],
};
const LIT = ['abcdef', 'bc', 'abged', 'abgcd', 'fgbc', 'afgcd', 'afgedc', 'abc', 'abcdefg', 'abcdfg'];

function Segments({ digit, small = false }: { digit: string; small?: boolean }) {
  return (
    <svg viewBox="0 0 13 23" className={small ? 'small' : ''}>
      {Object.entries(SEGMENTS).map(([name, rects]) => (
        <g key={name} className={LIT[Number(digit)].includes(name) ? 'lit' : 'off'}>
          {rects.map(([x, y, width, height]) => (
            <rect key={`${x} ${y}`} x={x} y={y} width={width} height={height} />
          ))}
        </g>
      ))}
    </svg>
  );
}

function Alarm({ h, m, s }: Time) {
  return (
    <div className="clock-alarm">
      <Segments digit={h[0]} />
      <Segments digit={h[1]} />
      <svg viewBox="0 0 3 23">
        <g className="lit">
          <rect y="6" width="3" height="3" />
          <rect y="14" width="3" height="3" />
        </g>
      </svg>
      <Segments digit={m[0]} />
      <Segments digit={m[1]} />
      <Segments digit={s[0]} small />
      <Segments digit={s[1]} small />
    </div>
  );
}

// ── Flip board: the old top half folds down over the new one ──
function Card({ digit, small = false }: { digit: string; small?: boolean }) {
  const [shown, setShown] = useState(digit);
  const folding = shown !== digit;
  useEffect(() => {
    if (!folding) return;
    const id = window.setTimeout(() => setShown(digit), 230);
    return () => window.clearTimeout(id);
  }, [digit, folding]);
  return (
    <span className={`card ${small ? 'small' : ''}`}>
      <i>
        <span>{digit}</span>
      </i>
      <i className="low">
        <span>{shown}</span>
      </i>
      {folding && (
        <i key={shown} className="fold">
          <span>{shown}</span>
        </i>
      )}
    </span>
  );
}

function Flip({ h, m, s }: Time) {
  return (
    <div className="clock-flip">
      <Card digit={h[0]} />
      <Card digit={h[1]} />
      <span className="gap" />
      <Card digit={m[0]} />
      <Card digit={m[1]} />
      <span className="gap" />
      <Card digit={s[0]} small />
      <Card digit={s[1]} small />
    </div>
  );
}

// ── Station board: 5 by 7 dot digits, and a row of dots that fills with the seconds ──
const DOTS = [
  '01110100011001110101110011000101110', '00100011000010000100001000010001110', '01110100010000100010001000100011111', '11111000100010000010000011000101110', '00010001100101010010111110001000010',
  '11111100001111000001000011000101110', '00110010001000011110100011000101110', '11111000010001000100010000100001000', '01110100011000101110100011000101110', '01110100011000101111000010001001100',
];
const COLUMNS = 30;

function Station({ h, m, s }: Time) {
  const lit = new Set<string>();
  let x = 3;
  for (const char of `${h}:${m}`) {
    if (char === ':') {
      lit.add(`${x},2`).add(`${x},4`);
      x += 2;
    } else {
      [...DOTS[Number(char)]].forEach((on, i) => on === '1' && lit.add(`${x + (i % 5)},${Math.floor(i / 5)}`));
      x += 6;
    }
  }
  return (
    <div className="clock-station">
      <svg viewBox={`0 0 ${COLUMNS} 9`}>
        {Array.from({ length: COLUMNS * 9 }, (_, i) => {
          const [cx, cy] = [i % COLUMNS, Math.floor(i / COLUMNS)];
          return <circle key={i} cx={cx + 0.5} cy={cy + 0.5} r=".4" className={cy === 8 && cx <= Number(s) / 2 ? 'second' : lit.has(`${cx},${cy}`) ? 'lit' : ''} />;
        })}
      </svg>
    </div>
  );
}

/** Follows the reader's own clock; ticks on the second. */
export function useTime(): { date: Date; h: string; m: string; s: string } {
  const [date, setDate] = useState(() => new Date());
  const timer = useRef(0);
  useEffect(() => {
    const tick = () => {
      setDate(new Date());
      timer.current = window.setTimeout(tick, 1005 - (Date.now() % 1000));
    };
    timer.current = window.setTimeout(tick, 1005 - (Date.now() % 1000));
    return () => window.clearTimeout(timer.current);
  }, []);
  const two = (n: number) => String(n).padStart(2, '0');
  return { date, h: two(date.getHours()), m: two(date.getMinutes()), s: two(date.getSeconds()) };
}

/** The homepage scenery with "Behind the summit" in it, when that is the clock: its digits stand behind the mountain or the leaves. */
export function Stage({ style, h, m, still = false }: Omit<Time, 's'> & { style: ClockId; still?: boolean }) {
  return (
    <div aria-hidden="true" className="stage">
      <Scene name="hero-dark" eager={!still} still={still} className="only-dark" />
      <Scene name="hero-light" eager={!still} still={still} className="only-light" />
      {style === 'summit' && (
        <>
          <span className="behind hours">{h}</span>
          <span className="behind minutes">{m}</span>
          {/* eslint-disable-next-line @next/next/no-img-element -- a cut-out of the scene above, pixel for pixel */}
          <img src="/art/hero-dark-front.webp" alt="" className="front only-dark" />
          {/* eslint-disable-next-line @next/next/no-img-element -- as above */}
          <img src="/art/hero-light-front.webp" alt="" className="front only-light" />
        </>
      )}
    </div>
  );
}

/** The clock where the text goes. "Behind the summit" is drawn in the scenery instead, so it shows nothing here. */
export function Clock({ style, h, m, s }: Time & { style: ClockId }) {
  if (style === 'alarm') return <Alarm h={h} m={m} s={s} />;
  if (style === 'flip') return <Flip h={h} m={m} s={s} />;
  if (style === 'station') return <Station h={h} m={m} s={s} />;
  if (style === 'pixel') return <div className="clock-pixel">{`${h}:${m}`}</div>;
  if (style === 'arcade')
    return (
      <div className="clock-arcade" style={{ '--time': `"${h}:${m}"` } as CSSProperties}>
        <span>{`${h}:${m}`}</span>
      </div>
    );
  return null;
}
