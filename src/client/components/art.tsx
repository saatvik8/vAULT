// vAult's two pieces of generated scenery, both decorative (aria-hidden): the lake
// behind the Today hero, and the green hills on the login page. Everything is drawn
// from a fixed hash using only + - * /, so the server and the browser produce the same
// markup and there are no scenery images to license or host.

/** Stable noise in [0, 1). */
function hash2(x: number, y: number): number {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/** A repeatable stream of values in [0, 1). */
function stream(seed: number) {
  let i = 0;
  return () => hash2(++i, seed);
}

const f = (n: number) => n.toFixed(1);

/** Smooth 1D noise in [-1, 1]. */
function wave(x: number, scale: number, seed: number): number {
  const u = x / scale + 64;
  const i = Math.floor(u);
  const t = u - i;
  const s = t * t * (3 - 2 * t);
  return (hash2(i, seed) * (1 - s) + hash2(i + 1, seed) * s) * 2 - 1;
}

const W = 1440;
const H = 900;

/** A filled ridge from the left edge to the right, closed at the bottom of the picture. */
function ridge(height: (x: number) => number, step = 12): string {
  let d = `M-20 ${H + 20}`;
  for (let x = -20; x <= W + 20; x += step) d += `L${x} ${f(height(x))}`;
  return `${d}L${W + 20} ${H + 20}Z`;
}

/** One tapering blade from its base to its tip, bending through a control point. */
function blade(x: number, y: number, tipX: number, tipY: number, bend: number, width: number): string {
  const mx = x + (tipX - x) * bend;
  const my = y + (tipY - y) * 0.6;
  return `M${f(x - width)} ${f(y)}Q${f(mx - width * 0.7)} ${f(my)} ${f(tipX)} ${f(tipY)}Q${f(mx + width * 0.7)} ${f(my)} ${f(x + width)} ${f(y)}Z`;
}

/* ── Today: reeds on a lake ─────────────────────────────────────────────── */

const SHORE = 712;

/** A stand of reeds: stems, some with seed heads, and long arching leaves. */
function reeds(seed: number, cx: number, foot: number, count: number, spread: number, tall: number): string {
  const r = stream(seed);
  let d = '';
  for (let i = 0; i < count; i++) {
    const off = (r() + r() - 1) * spread;
    const x = cx + off;
    const base = foot + (r() - 0.5) * tall * 0.13;
    const h = tall * (0.45 + 0.55 * r()) * (1 - 0.35 * ((off * off) / (spread * spread)));
    const lean = (off / spread) * h * 0.22 + (r() - 0.5) * h * 0.18;
    const w = 0.9 + tall / 170;
    d += blade(x, base, x + lean, base - h, 0.3, w);
    if (r() > 0.62) {
      // Seed head, following the last part of the stem.
      const a = 0.12;
      const hx = x + lean * (1 - a);
      const hy = base - h * (1 - a);
      const hw = w * 1.7;
      const hl = h * 0.13;
      const k = lean / h;
      d += `M${f(hx)} ${f(hy)}Q${f(hx - hw * 1.5)} ${f(hy - hl * 0.4)} ${f(hx + k * hl)} ${f(hy - hl)}Q${f(hx + hw * 1.5)} ${f(hy - hl * 0.6)} ${f(hx)} ${f(hy)}Z`;
    }
    const leaves = r() > 0.35 ? 2 : 1;
    for (let j = 0; j < leaves; j++) {
      const at = 0.2 + r() * 0.45;
      const side = r() > 0.5 ? 1 : -1;
      const lx = x + lean * at * at;
      const ly = base - h * at;
      const len = h * (0.22 + r() * 0.26);
      d += blade(lx, ly, lx + side * len * (0.45 + r() * 0.4), ly - len * (0.35 + r() * 0.65), 0.25, w * 1.1);
    }
  }
  return d;
}

/** Still water ringing the foot of a stand of reeds. */
function ripples(seed: number, cx: number, foot: number, spread: number): string {
  const r = stream(seed);
  let d = '';
  for (let i = 0; i < 7; i++) {
    const y = foot - 7 + i * 3.4;
    const x = cx + (r() - 0.5) * spread * 0.7;
    const len = spread * (0.5 + r() * 0.75);
    d += `M${f(x - len)} ${f(y)}Q${f(x)} ${f(y - 2)} ${f(x + len)} ${f(y)}Q${f(x)} ${f(y + 2)} ${f(x - len)} ${f(y)}Z`;
  }
  return d;
}

/** The low fringe of reeds along the far shore. */
function fringe(seed: number): string {
  const r = stream(seed);
  let d = '';
  for (let x = 0; x < W; x += 5 + r() * 9) {
    if (wave(x, 90, seed + 1) < -0.25) continue;
    const h = 18 + r() * 28;
    d += `M${f(x)} ${SHORE + 3}L${f(x + (r() - 0.5) * 9)} ${f(SHORE + 3 - h)}`;
  }
  return d;
}

/** Broken horizontal glints on the water. */
function glints(seed: number, cx: number, spread: number, count: number): string {
  const r = stream(seed);
  let d = '';
  for (let i = 0; i < count; i++) {
    const depth = r();
    const y = SHORE + 8 + depth * 150;
    const x = cx + (r() + r() - 1) * spread * (0.45 + depth);
    const len = 14 + r() * 80 * (0.4 + depth);
    d += `M${f(x - len)} ${f(y)}Q${f(x)} ${f(y - 1.6)} ${f(x + len)} ${f(y)}Q${f(x)} ${f(y + 1.6)} ${f(x - len)} ${f(y)}Z`;
  }
  return d;
}

const LAKE = {
  far: ridge((x) => 662 + wave(x, 210, 11) * 24 + wave(x, 66, 12) * 7),
  near: ridge((x) => 688 + wave(x, 260, 21) * 17 + wave(x, 48, 22) * 4 + wave(x, 15, 23) * 1.5, 8),
  fringe: fringe(31),
  sunPath: glints(41, 930, 210, 60),
  glints: glints(42, 700, 760, 60),
  middle: [reeds(51, 262, 850, 20, 46, 150), reeds(52, 610, 806, 9, 26, 92), reeds(53, 806, 838, 14, 40, 118), reeds(54, 1158, 822, 13, 36, 124)].join(''),
  ripples: [ripples(71, 262, 850, 60), ripples(72, 610, 806, 36), ripples(73, 806, 838, 52), ripples(74, 1158, 822, 48)].join(''),
  front: [reeds(61, 52, 925, 60, 104, 300), reeds(62, 1398, 925, 54, 98, 280), reeds(63, 1266, 915, 14, 40, 170)].join(''),
};

const stop = (name: string) => ({ stopColor: `var(--scene-${name})` });

/**
 * A reed-fringed lake as the sun clears the hills. One drawing for both themes: its
 * colours are the --scene-* tokens in globals.css, pale blue sunrise in light and
 * ember dusk in dark, so switching theme changes only the hour.
 */
export function HeroArt() {
  return (
    <svg aria-hidden="true" className="absolute inset-0 h-full w-full" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMax slice">
      <defs>
        <linearGradient id="ha-sky" x1="0" y1="0" x2="0" y2={SHORE} gradientUnits="userSpaceOnUse">
          <stop offset="0" style={stop('sky-1')} />
          <stop offset="0.38" style={stop('sky-2')} />
          <stop offset="0.66" style={stop('sky-3')} />
          <stop offset="0.85" style={stop('sky-4')} />
          <stop offset="1" style={stop('sky-5')} />
        </linearGradient>
        <radialGradient id="ha-glow" cx="930" cy="672" r="520" gradientUnits="userSpaceOnUse" gradientTransform="translate(0 235) scale(1 .65)">
          <stop offset="0" style={stop('sun')} stopOpacity="0.95" />
          <stop offset="0.3" style={stop('sun')} stopOpacity="0.4" />
          <stop offset="1" style={stop('sun')} stopOpacity="0" />
        </radialGradient>
        <linearGradient id="ha-far" x1="0" y1="630" x2="0" y2={SHORE} gradientUnits="userSpaceOnUse">
          <stop offset="0" style={stop('far')} />
          <stop offset="1" style={stop('far-mist')} />
        </linearGradient>
        <linearGradient id="ha-water" x1="0" y1={SHORE} x2="0" y2={H} gradientUnits="userSpaceOnUse">
          <stop offset="0" style={stop('water-1')} />
          <stop offset="0.45" style={stop('water-2')} />
          <stop offset="1" style={stop('water-3')} />
        </linearGradient>
        <linearGradient id="ha-page" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: 'var(--bg)' }} stopOpacity="0" />
          <stop offset="1" style={{ stopColor: 'var(--bg)' }} />
        </linearGradient>
        {/* Long soft streaks of cloud. */}
        <filter id="ha-clouds" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.0016 0.0125" numOctaves="4" seed="23" />
          <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  3.4 0 0 0 -1.62" result="shape" />
          <feFlood style={{ floodColor: 'var(--scene-cloud)' }} />
          <feComposite in2="shape" operator="in" />
        </filter>
        <linearGradient id="ha-cloud-fade" x1="0" y1="0" x2="0" y2={SHORE} gradientUnits="userSpaceOnUse">
          <stop offset="0.3" stopColor="#fff" stopOpacity="0.12" />
          <stop offset="0.7" stopColor="#fff" stopOpacity="0.9" />
          <stop offset="1" stopColor="#fff" stopOpacity="0.4" />
        </linearGradient>
        <mask id="ha-cloud-mask">
          <rect width={W} height={SHORE} fill="url(#ha-cloud-fade)" />
        </mask>
      </defs>
      <rect width={W} height={H} fill="url(#ha-sky)" />
      <g mask="url(#ha-cloud-mask)">
        <rect width={W} height={SHORE} filter="url(#ha-clouds)" />
      </g>
      <rect width={W} height={H} fill="url(#ha-glow)" />
      <circle cx="930" cy="652" r="34" style={{ fill: 'var(--scene-disc)' }} />
      <path d={LAKE.far} fill="url(#ha-far)" />
      <path d={LAKE.near} style={{ fill: 'var(--scene-near)' }} />
      <path d={LAKE.fringe} fill="none" strokeWidth="1.3" style={{ stroke: 'var(--scene-near)' }} />
      <rect y={SHORE} width={W} height={H - SHORE} fill="url(#ha-water)" />
      <path d={LAKE.glints} opacity="0.4" style={{ fill: 'var(--scene-glint)' }} />
      <path d={LAKE.sunPath} opacity="0.75" style={{ fill: 'var(--scene-disc)' }} />
      <path d={LAKE.middle} style={{ fill: 'var(--scene-reed-far)' }} />
      <path d={LAKE.ripples} style={{ fill: 'var(--scene-water-2)' }} />
      <path d={LAKE.front} style={{ fill: 'var(--scene-reed)' }} />
      {/* Everything dissolves into the page below. */}
      <rect y={H - 130} width={W} height={131} fill="url(#ha-page)" />
    </svg>
  );
}

/* ── Login: walkers in green hills ──────────────────────────────────────── */

const meadow = (x: number) => 606 + ((x - 560) * (x - 560)) / 11500 + wave(x, 300, 131) * 9;
const slope = (x: number) => 800 - x * 0.2 + ((x - 900) * (x - 900)) / 9000 + wave(x, 240, 141) * 12;
const verge = (x: number) => 838 + wave(x, 330, 151) * 26;

/** Short grass strokes scattered down a hillside from its crest. */
function turf(seed: number, top: (x: number) => number, depth: number, count: number, size: number): string {
  const r = stream(seed);
  let d = '';
  for (let i = 0; i < count; i++) {
    const x = r() * W;
    const down = r() * (0.35 + 0.65 * r());
    const y = top(x) + 3 + down * depth;
    const h = size * (0.6 + down + r() * 0.6);
    d += `M${f(x)} ${f(y)}l${f((r() - 0.3) * h * 0.55)} ${f(-h)}`;
  }
  return d;
}

function tallGrass(seed: number, count: number, tall: number, base: number): string {
  const r = stream(seed);
  let d = '';
  for (let i = 0; i < count; i++) {
    const x = -20 + ((i + r()) / count) * (W + 40);
    const h = tall * (0.45 + 0.55 * r()) * (1 + 0.35 * wave(x, 180, seed));
    const y = base + r() * 20;
    d += blade(x, y, x + (0.12 + r() * 0.5) * h * 0.7, y - h, 0.2, 1.5 + r() * 1.9);
  }
  return d;
}

function bushes(seed: number): string {
  const r = stream(seed);
  let d = '';
  for (let i = 0; i < 46; i++) {
    const x = 60 + r() * 470 + (i % 3 === 0 ? 640 : 0);
    const y = meadow(x) - 4 + r() * 16;
    const w = 8 + r() * 19;
    d += `M${f(x - w)} ${f(y)}Q${f(x - w * 0.9)} ${f(y - w * 0.75)} ${f(x)} ${f(y - w * 0.7)}Q${f(x + w * 0.95)} ${f(y - w * 0.6)} ${f(x + w)} ${f(y)}Z`;
  }
  return d;
}

/** Blue ranges, back to front, each dissolving into mist at its foot. */
const RANGES = [
  { d: ridge((x) => 392 + wave(x, 330, 101) * 44 + wave(x, 90, 102) * 9), top: 340, foot: 520, colour: '#8fbfd8' },
  { d: ridge((x) => 372 + ((x - 1010) * (x - 1010)) / 5200 + wave(x, 210, 103) * 20 + wave(x, 56, 104) * 5), top: 350, foot: 560, colour: '#3f8dbd' },
  { d: ridge((x) => 470 + wave(x, 380, 105) * 40 + wave(x, 80, 106) * 8), top: 430, foot: 590, colour: '#5fa3c9' },
  { d: ridge((x) => 528 + wave(x, 290, 107) * 28 + wave(x, 60, 108) * 5), top: 500, foot: 625, colour: '#7db4cf' },
];

const HILLS = {
  meadow: ridge(meadow),
  slope: ridge(slope),
  verge: ridge(verge),
  bushes: bushes(161),
  meadowTurf: turf(171, meadow, 170, 420, 7),
  slopeTurf: turf(172, slope, 330, 1300, 10),
  slopeLight: turf(173, slope, 260, 700, 9),
  grassBack: tallGrass(181, 230, 92, 902),
  grassLit: tallGrass(182, 120, 104, 906),
  grassFront: tallGrass(183, 210, 74, 912),
};

interface Walker {
  x: number;
  size: number;
  top: string;
  legs: string;
  hat: string;
  cloak?: boolean;
}

const WALKERS: Walker[] = [
  { x: 742, size: 0.94, top: '#d9694c', legs: '#22334a', hat: '#f2e3bd' },
  { x: 798, size: 0.86, top: '#2f5f95', legs: '#1d2a3d', hat: '#c79a5c', cloak: true },
  { x: 962, size: 0.98, top: '#f0dfb6', legs: '#23252b', hat: '#ecd9ab' },
  { x: 1002, size: 0.58, top: '#e0a13f', legs: '#2c3b30', hat: '#f2e3bd' },
  { x: 1042, size: 0.9, top: '#8c3f4d', legs: '#241d2b', hat: '#d8b271', cloak: true },
  { x: 1204, size: 1, top: '#2c6c8c', legs: '#1b2532', hat: '#f2e3bd' },
];

/** A small figure seen from behind, feet at the origin. */
function Figure({ x, size, top, legs, hat, cloak }: Walker) {
  return (
    <g transform={`translate(${x} ${f(slope(x) + 16)}) scale(${size})`}>
      <path d="M-24 3Q0 -4 46 5Q12 10 -24 3Z" fill="#16301f" opacity="0.45" />
      <path d="M-9 -36H9L8 1H2L0 -24L-3 1H-9Z" fill={legs} />
      {cloak ? (
        <path d="M-6 -73Q0 -77 6 -73Q14 -52 18 -20Q0 -14 -18 -20Q-14 -52 -6 -73Z" fill={top} />
      ) : (
        <path d="M-8 -72Q0 -76 8 -72Q15 -58 16 -40L11 -38L10 -31H-10L-11 -38L-17 -40Q-15 -58 -8 -72Z" fill={top} />
      )}
      <path d="M2 -74Q9 -68 10 -34L14 -40Q14 -60 8 -72Z" fill="#fff1cf" opacity="0.22" />
      <circle cy="-78" r="6.5" fill="#4a2f22" />
      <path d="M-15 -80Q-7 -82 -7 -87Q0 -94 7 -87Q7 -82 15 -80Q0 -76 -15 -80Z" fill={hat} />
    </g>
  );
}

/** Morning in green hills with misty blue ranges behind. The same in both themes. */
export function HillsArt() {
  return (
    <svg aria-hidden="true" className="absolute inset-0 h-full w-full" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMaxYMax slice">
      <defs>
        <linearGradient id="hl-sky" x1="0" y1="0" x2="0" y2="560" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#84bdd3" />
          <stop offset="0.42" stopColor="#a9d2da" />
          <stop offset="0.72" stopColor="#f3dcc6" />
          <stop offset="1" stopColor="#f8cfb4" />
        </linearGradient>
        {RANGES.map((range, i) => (
          <linearGradient key={range.colour} id={`hl-range-${i}`} x1="0" y1={range.top} x2="0" y2={range.foot} gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor={range.colour} />
            <stop offset="0.45" stopColor={range.colour} stopOpacity="0.92" />
            <stop offset="1" stopColor="#e3eff0" />
          </linearGradient>
        ))}
        <linearGradient id="hl-meadow" x1="0" y1="600" x2="1440" y2="760" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#7d9a57" />
          <stop offset="0.5" stopColor="#a3b065" />
          <stop offset="1" stopColor="#dcb76c" />
        </linearGradient>
        <linearGradient id="hl-slope" x1="700" y1="600" x2="560" y2="900" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#5b8350" />
          <stop offset="0.5" stopColor="#3b6643" />
          <stop offset="1" stopColor="#234a35" />
        </linearGradient>
        <filter id="hl-grain" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" seed="5" />
          <feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.5 0" />
        </filter>
      </defs>
      <rect width={W} height={H} fill="url(#hl-sky)" />
      {RANGES.map((range, i) => (
        <path key={range.colour} d={range.d} fill={`url(#hl-range-${i})`} />
      ))}
      <path d={HILLS.meadow} fill="url(#hl-meadow)" />
      <path d={HILLS.meadowTurf} fill="none" stroke="#5f7f45" strokeWidth="1.2" opacity="0.5" />
      <path d={HILLS.bushes} fill="#4a7048" />
      <path d={HILLS.slope} fill="url(#hl-slope)" />
      <path d={HILLS.slopeTurf} fill="none" stroke="#1f4531" strokeWidth="1.5" opacity="0.55" />
      <path d={HILLS.slopeLight} fill="none" stroke="#a9bd72" strokeWidth="1.3" opacity="0.6" />
      {WALKERS.map((walker) => (
        <Figure key={walker.x} {...walker} />
      ))}
      <path d={HILLS.verge} fill="#25492f" />
      <path d={HILLS.grassBack} fill="#3d6b40" />
      <path d={HILLS.grassLit} fill="#d2bb74" />
      <path d={HILLS.grassFront} fill="#1f4230" />
      <rect width={W} height={H} filter="url(#hl-grain)" opacity="0.1" style={{ mixBlendMode: 'overlay' }} />
    </svg>
  );
}
