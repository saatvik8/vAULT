// The logo of a newly launched tool: /api/logo?host=example.com, or ?ph=12345 for a
// Product Hunt post. Tools in the directory have theirs in public/logos.
//
// Only logos of tools on our own list are looked up, and only two icon services are asked,
// never the site itself. The CDN keeps the answer, so each one is fetched about once a month.

import { getTools } from '../lib/feeds';
import { request } from '../lib/http';
import { guard, type Handler } from './request';

const HOST = /^(?=.{4,100}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z][a-z0-9-]{1,23}$/;
const TYPES = /^image\/(png|jpeg|webp|gif|x-icon|vnd\.microsoft\.icon)$/;
const MAX_BYTES = 200_000;
/** Smaller than this would be a smudge on the tile; an initial looks better. */
const MIN_PX = 24;

const services = [
  (host: string) => `https://t1.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=${encodeURIComponent(`https://${host}`)}&size=128`,
  (host: string) => `https://icons.duckduckgo.com/ip3/${host}.ico`,
];

const none = () => new Response(null, { status: 404, headers: { 'cache-control': 'public, max-age=600, s-maxage=3600' } });

/** Where a Product Hunt post sends its visitors. */
async function siteOfPost(id: string): Promise<string> {
  const res = await request(`https://www.producthunt.com/r/p/${id}`, { redirect: 'manual' });
  const host = new URL(res.headers.get('location') ?? '').hostname.replace(/^www\./, '').toLowerCase();
  return /(^|\.)producthunt\.com$/.test(host) ? '' : host;
}

/** Width of a PNG; other formats are taken as they are. */
function pngWidth(bytes: Uint8Array): number | null {
  const isPng = bytes.length > 24 && bytes[0] === 0x89 && bytes[1] === 0x50;
  return isPng ? new DataView(bytes.buffer, bytes.byteOffset).getUint32(16) : null;
}

async function icon(url: string): Promise<{ type: string; bytes: Uint8Array<ArrayBuffer> } | null> {
  const res = await request(url, { headers: { accept: 'image/*' } });
  const type = (res.headers.get('content-type') ?? '').split(';')[0].trim();
  if (!res.ok || !TYPES.test(type) || Number(res.headers.get('content-length') ?? 0) > MAX_BYTES) return null;
  const bytes = new Uint8Array(await res.arrayBuffer());
  return bytes.length > 60 && bytes.length <= MAX_BYTES && (pngWidth(bytes) ?? MIN_PX) >= MIN_PX ? { type, bytes } : null;
}

export const logo: Handler = guard(async (req) => {
  const query = new URL(req.url).searchParams;
  const post = query.get('ph') ?? '';
  let host = (query.get('host') ?? '').toLowerCase();
  const address = post ? `/api/logo?ph=${post}` : `/api/logo?host=${host}`;
  const { items } = await getTools();
  if (!items.some((t) => t.logo === address)) return none();
  try {
    if (/^\d{1,12}$/.test(post)) host = await siteOfPost(post);
    if (!HOST.test(host)) return none();
  } catch {
    return none();
  }
  for (const service of services) {
    const found = await icon(service(host)).catch(() => null);
    if (!found) continue;
    return new Response(found.bytes, {
      headers: {
        'content-type': found.type,
        'cache-control': 'public, max-age=604800, s-maxage=2592000, stale-while-revalidate=2592000',
        'content-security-policy': "default-src 'none'",
      },
    });
  }
  return none();
});
