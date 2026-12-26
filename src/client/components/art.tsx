// vAult's pixel art. Every scene is an original drawing made by scripts/pixel-art and
// stored in public/art as a small looping image, with a still for people who prefer
// reduced motion. All of it is decorative, so it is hidden from assistive technology.

/** Where to keep the picture anchored when its box is a different shape. */
type Focus = string;

export function Scene({ name, className = '', focus = '50% 100%', eager = false, still = false }: { name: string; className?: string; focus?: Focus; eager?: boolean; still?: boolean }) {
  return (
    <picture>
      {!still && <source media="(prefers-reduced-motion: reduce)" srcSet={`/art/${name}-still.webp`} />}
      {/* eslint-disable-next-line @next/next/no-img-element -- animated, already tiny, and must not be resampled */}
      <img
        src={`/art/${name}${still ? '-still' : ''}.webp`}
        alt=""
        aria-hidden="true"
        draggable={false}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        className={`pixel absolute inset-0 h-full w-full object-cover ${className}`}
        style={{ objectPosition: focus }}
      />
    </picture>
  );
}

/** A dark and a light drawing of the same place. CSS shows one; the hidden one is lazy, so it isn't downloaded. */
function Themed({ name, focus, lightFocus = focus }: { name: string; focus?: Focus; lightFocus?: Focus }) {
  return (
    <>
      <Scene name={`${name}-dark`} focus={focus} className="only-dark" />
      <Scene name={`${name}-light`} focus={lightFocus} className="only-light" />
    </>
  );
}

/** Today: a mountain town at dusk, or an old oak at sunrise. */
export function HeroArt() {
  return (
    <>
      <Themed name="hero" focus="62% 100%" lightFocus="40% 100%" />
      <div aria-hidden="true" className="hero-scrim absolute inset-0" />
    </>
  );
}

/** About: coding by a pond in the forest, among songbirds by day and fireflies at night. */
export function ForestArt() {
  return (
    <>
      <Themed name="about" focus="74% 100%" />
      <div aria-hidden="true" className="hero-scrim absolute inset-0" />
      <div aria-hidden="true" className="moon-scrim only-dark absolute inset-0" />
    </>
  );
}

export type BannerName = 'news' | 'tools' | 'papers' | 'vault';

const BANNER_FOCUS: Record<BannerName, Focus> = { news: '70% 100%', tools: '72% 100%', papers: '80% 100%', vault: '84% 100%' };

/** The strip of scenery behind a page title, or under it on a phone if there it stands alone. */
export function BannerArt({ name, plainOnPhones = false }: { name: BannerName; plainOnPhones?: boolean }) {
  return (
    <>
      <Themed name={name} focus={BANNER_FOCUS[name]} />
      <div aria-hidden="true" className={`banner-scrim absolute inset-0 ${plainOnPhones ? 'max-md:hidden' : ''}`} />
    </>
  );
}

/** Today, under the news: a cat in a back lane, among fireflies at night and in the sun by day. */
export function LaneArt() {
  return <Themed name="lane" focus="62% 100%" />;
}

/** Login: a cat asleep on a hillside veranda. The same in both themes. */
export function VerandaArt() {
  return <Scene name="login" focus="100% 100%" eager />;
}
