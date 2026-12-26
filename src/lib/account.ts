// What people can change about their account. Shared by the server, which checks it, and
// the settings page, which offers it.

export const MAX_USERNAME = 30;

/** The faces of the big clock on the signed-in homepage. New accounts start with the first. */
export const CLOCKS = [
  { id: 'pixel', name: 'Pixel' },
  { id: 'alarm', name: 'Alarm clock' },
  { id: 'flip', name: 'Flip board' },
  { id: 'station', name: 'Station board' },
  { id: 'arcade', name: 'Arcade' },
  { id: 'summit', name: 'Behind the summit' },
] as const;
export type ClockId = (typeof CLOCKS)[number]['id'];

export const isClock = (value: unknown): value is ClockId => CLOCKS.some((c) => c.id === value);

/** Tidies a username, in any script, or returns null if it can't be used. */
export function cleanUsername(value: unknown): string | null {
  if (typeof value !== 'string' || value.length > 200) return null;
  const name = value.normalize('NFC').replace(/\s+/g, ' ').trim();
  // At least one visible character; no control characters, nor marks that would turn the text around them back to front.
  if (!/[\p{L}\p{N}\p{P}\p{S}]/u.test(name) || [...name].length > MAX_USERNAME || /[\p{Cc}\p{Cn}\p{Co}\u202a-\u202e\u2066-\u2069]/u.test(name)) return null;
  return name;
}

/** Accounts made before usernames existed go by the first part of their email address. */
export const nameFromEmail = (email: string): string => [...email.split('@')[0]].slice(0, MAX_USERNAME).join('');
