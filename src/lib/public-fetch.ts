// Fetching addresses that readers type in. Unlike http.ts, which only talks to sources
// listed in this project, this must assume the address is hostile:
//
// - only http(s) on the standard ports, with no embedded credentials;
// - never this machine or a private network. The check runs on the address actually
//   connected to, for every redirect, so a public name that points inward is refused;
// - bounded in time, size and number of redirects.

import { lookup as dnsLookup, type LookupAddress } from 'node:dns';
import http from 'node:http';
import https from 'node:https';
import { BlockList, isIP, type LookupFunction } from 'node:net';
import { createBrotliDecompress, createGunzip, createInflate } from 'node:zlib';
import { target, USER_AGENT } from './http';

const TIMEOUT_MS = 10_000;
const MAX_BYTES = 4_000_000;
const MAX_REDIRECTS = 5;

/** An error whose message is written for the reader. */
export class PublicFetchError extends Error {
  constructor(
    message: string,
    /** HTTP status, when the site answered. */
    readonly status?: number,
  ) {
    super(message);
  }
}

const PRIVATE = 'That address isn’t on the public internet.';

const blocked = new BlockList();
for (const [net, bits] of [
  ['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8], ['169.254.0.0', 16], ['172.16.0.0', 12],
  ['192.0.0.0', 24], ['192.0.2.0', 24], ['192.88.99.0', 24], ['192.168.0.0', 16], ['198.18.0.0', 15], ['198.51.100.0', 24],
  ['203.0.113.0', 24], ['224.0.0.0', 4], ['240.0.0.0', 4],
] as const) blocked.addSubnet(net, bits, 'ipv4');
// Of IPv6, only global unicast (2000::/3) is public; these are the exceptions inside it.
const globalV6 = new BlockList();
globalV6.addSubnet('2000::', 3, 'ipv6');
for (const [net, bits] of [['2001::', 23], ['2001:db8::', 32], ['2002::', 16], ['3fff::', 20]] as const) blocked.addSubnet(net, bits, 'ipv6');

export function isPublicAddress(ip: string): boolean {
  const family = isIP(ip);
  if (family === 4) return !blocked.check(ip, 'ipv4');
  if (family === 6) return globalV6.check(ip, 'ipv6') && !blocked.check(ip, 'ipv6');
  return false;
}

/** Validate what was typed. Throws PublicFetchError with a readable message. */
export function publicUrl(input: string): URL {
  let url: URL;
  try {
    url = new URL(input);
  } catch {
    throw new PublicFetchError('That doesn’t look like a web address.');
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') throw new PublicFetchError('Use a web address that starts with http or https.');
  if (url.username || url.password) throw new PublicFetchError('Remove the username and password from the address.');
  if (url.port) throw new PublicFetchError('Addresses with a port number aren’t supported.');
  const host = url.hostname.replace(/^\[|\]$/g, '');
  if (isIP(host) ? !isPublicAddress(host) : !host.includes('.') || /\.(localhost|local|internal|lan|home|arpa)\.?$/i.test(host)) throw new PublicFetchError(PRIVATE);
  return url;
}

/** DNS lookup that only ever hands back public addresses. */
const publicLookup: LookupFunction = (hostname, options, callback) => {
  dnsLookup(hostname, { ...options, all: true }, (err, found) => {
    if (err) return callback(err, '', 0);
    const ok = (found as LookupAddress[]).filter((a) => isPublicAddress(a.address));
    if (ok.length === 0) return callback(new PublicFetchError(PRIVATE), '', 0);
    if (options.all) return (callback as unknown as (e: null, a: LookupAddress[]) => void)(null, ok);
    callback(null, ok[0].address, ok[0].family);
  });
};

interface Hop {
  status: number;
  location?: string;
  contentType: string;
  body: Buffer;
}

function requestOnce(url: URL, accept: string, signal: AbortSignal): Promise<Hop> {
  return new Promise((resolve, reject) => {
    const req = (url.protocol === 'https:' ? https : http).get(
      url,
      { lookup: publicLookup, signal, agent: false, headers: { 'user-agent': USER_AGENT, accept, 'accept-encoding': 'gzip, br, deflate' } },
      (res) => {
        const status = res.statusCode ?? 0;
        const base = { status, location: res.headers.location, contentType: res.headers['content-type'] ?? '' };
        if (status < 200 || status >= 300) {
          res.destroy();
          return resolve({ ...base, body: Buffer.alloc(0) });
        }
        const encoding = (res.headers['content-encoding'] ?? '').toLowerCase();
        const unzip = encoding === 'gzip' || encoding === 'x-gzip' ? createGunzip() : encoding === 'br' ? createBrotliDecompress() : encoding === 'deflate' ? createInflate() : null;
        const stream = unzip ? res.pipe(unzip) : res;
        const chunks: Buffer[] = [];
        let size = 0;
        const fail = (err: Error) => {
          res.destroy();
          unzip?.destroy();
          reject(err);
        };
        res.on('error', fail);
        // A dropped connection ends the source without ending the unzipped stream.
        res.on('aborted', () => fail(new Error('aborted')));
        stream.on('error', fail);
        stream.on('data', (chunk: Buffer) => {
          size += chunk.length;
          if (size > MAX_BYTES) fail(new PublicFetchError('That page is too large to read.'));
          else chunks.push(chunk);
        });
        stream.on('end', () => resolve({ ...base, body: Buffer.concat(chunks) }));
      },
    );
    req.on('error', reject);
  });
}

function decode(body: Buffer, contentType: string): string {
  const declared = /charset=["']?([\w-]+)/i.exec(contentType)?.[1] ?? /^[^>]{0,200}encoding=["']([\w-]+)["']/i.exec(body.subarray(0, 200).toString('latin1'))?.[1];
  try {
    return new TextDecoder(declared ?? 'utf-8').decode(body);
  } catch {
    return new TextDecoder().decode(body);
  }
}

export interface PublicPage {
  /** Address after redirects. */
  url: string;
  text: string;
}

export async function fetchPublic(input: string, accept: string): Promise<PublicPage> {
  if (process.env.VAULT_OFFLINE === '1') throw new PublicFetchError('vAult is in offline mode.');
  let url = publicUrl(input);
  const signal = AbortSignal.timeout(TIMEOUT_MS);
  try {
    for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
      if (process.env.VAULT_UPSTREAM_REWRITE) {
        // Test hook, as in http.ts: everything goes to the local mock.
        const res = await fetch(target(url.href), { signal, headers: { accept } });
        if (!res.ok) throw new PublicFetchError(`The site answered with an error (${res.status}).`, res.status);
        return { url: url.href, text: await res.text() };
      }
      const res = await requestOnce(url, accept, signal);
      if (res.status >= 300 && res.status < 400 && res.location) {
        url = publicUrl(new URL(res.location, url).href);
        continue;
      }
      if (res.status < 200 || res.status >= 300) throw new PublicFetchError(`The site answered with an error (${res.status}).`, res.status);
      return { url: url.href, text: decode(res.body, res.contentType) };
    }
    throw new PublicFetchError('That address redirects too many times.');
  } catch (err) {
    if (err instanceof PublicFetchError) throw err;
    const e = err as Error & { code?: string };
    if (signal.aborted) throw new PublicFetchError('The site took too long to answer.');
    if (e.code === 'ENOTFOUND' || e.code === 'EAI_AGAIN') throw new PublicFetchError('No site was found at that address.');
    throw new PublicFetchError('Couldn’t connect to that site.');
  }
}
