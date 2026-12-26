// Account and library storage.
//
// `AccountStore` is the boundary, with two implementations:
//   - RedisAccountStore: used whenever a Redis database is connected (see lib/redis.ts).
//     This is the one for Vercel, where files don't last.
//   - FileAccountStore: JSON files under ./data (or VAULT_DATA_DIR), for local use or a
//     single long-running server.

import { randomUUID } from 'node:crypto';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { ClockId } from '../account';
import { hasRedis, redis } from '../redis';

export interface User {
  id: string;
  email: string;
  passwordHash: string;
  createdAt: string;
  /** Absent on accounts made before usernames existed. */
  username?: string;
  /** The homepage clock, once one has been chosen. */
  clock?: ClockId;
}

/** The parts of an account its owner can change. */
export type UserSettings = Partial<Pick<User, 'username' | 'clock'>>;

export interface AccountStore {
  findByEmail(email: string): Promise<User | null>;
  findById(id: string): Promise<User | null>;
  /** Returns null when the email is already registered. */
  createUser(email: string, passwordHash: string, username: string): Promise<User | null>;
  /** Returns null when the account no longer exists. */
  updateUser(id: string, settings: UserSettings): Promise<User | null>;
  getVault(userId: string): Promise<unknown | null>;
  putVault(userId: string, state: unknown): Promise<void>;
}

export const dataDir = () => process.env.VAULT_DATA_DIR ?? join(process.cwd(), 'data');

async function readJson<T>(file: string, fallback: T): Promise<T> {
  try {
    return JSON.parse(await readFile(file, 'utf8')) as T;
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === 'ENOENT') return fallback;
    throw err;
  }
}

/** Write to a temp file, then rename, so a crash never leaves a half-written file. */
async function writeJson(file: string, value: unknown): Promise<void> {
  const tmp = `${file}.${randomUUID()}.tmp`;
  await writeFile(tmp, JSON.stringify(value), { mode: 0o600 });
  await rename(tmp, file);
}

class FileAccountStore implements AccountStore {
  /** Serialises writes so concurrent requests can't interleave read-modify-write. */
  private queue: Promise<unknown> = Promise.resolve();

  private exclusive<T>(task: () => Promise<T>): Promise<T> {
    const run = this.queue.then(task, task);
    this.queue = run.catch(() => undefined);
    return run;
  }

  private async dir(sub = ''): Promise<string> {
    const d = join(/*turbopackIgnore: true*/ dataDir(), sub);
    await mkdir(d, { recursive: true, mode: 0o700 });
    return d;
  }

  private async users(): Promise<User[]> {
    return readJson<User[]>(join(await this.dir(), 'users.json'), []);
  }

  async findByEmail(email: string): Promise<User | null> {
    return (await this.users()).find((u) => u.email === email) ?? null;
  }

  async findById(id: string): Promise<User | null> {
    return (await this.users()).find((u) => u.id === id) ?? null;
  }

  createUser(email: string, passwordHash: string, username: string): Promise<User | null> {
    return this.exclusive(async () => {
      const users = await this.users();
      if (users.some((u) => u.email === email)) return null;
      const user: User = { id: randomUUID(), email, passwordHash, createdAt: new Date().toISOString(), username };
      await writeJson(join(await this.dir(), 'users.json'), [...users, user]);
      return user;
    });
  }

  updateUser(id: string, settings: UserSettings): Promise<User | null> {
    return this.exclusive(async () => {
      const users = await this.users();
      const user = users.find((u) => u.id === id);
      if (!user) return null;
      Object.assign(user, settings);
      await writeJson(join(await this.dir(), 'users.json'), users);
      return user;
    });
  }

  private async vaultFile(userId: string): Promise<string> {
    if (!/^[0-9a-f-]{36}$/.test(userId)) throw new Error('invalid user id');
    return join(await this.dir('vaults'), `${userId}.json`);
  }

  async getVault(userId: string): Promise<unknown | null> {
    return readJson<unknown | null>(await this.vaultFile(userId), null);
  }

  putVault(userId: string, state: unknown): Promise<void> {
    return this.exclusive(async () => writeJson(await this.vaultFile(userId), state));
  }
}

class RedisAccountStore implements AccountStore {
  async findById(id: string): Promise<User | null> {
    const raw = await redis<string>('GET', `vault:user:${id}`);
    return raw ? (JSON.parse(raw) as User) : null;
  }

  async findByEmail(email: string): Promise<User | null> {
    const id = await redis<string>('GET', `vault:email:${email}`);
    return id ? this.findById(id) : null;
  }

  async createUser(email: string, passwordHash: string, username: string): Promise<User | null> {
    const user: User = { id: randomUUID(), email, passwordHash, createdAt: new Date().toISOString(), username };
    // Store the user first, then claim the email: NX lets only one sign-up win, and a
    // crash in between leaves an unused record instead of a locked email address.
    await redis('SET', `vault:user:${user.id}`, JSON.stringify(user));
    if ((await redis('SET', `vault:email:${email}`, user.id, 'NX')) === 'OK') return user;
    await redis('DEL', `vault:user:${user.id}`);
    return null;
  }

  async updateUser(id: string, settings: UserSettings): Promise<User | null> {
    const user = await this.findById(id);
    if (!user) return null;
    const next: User = { ...user, ...settings };
    await redis('SET', `vault:user:${id}`, JSON.stringify(next));
    return next;
  }

  async getVault(userId: string): Promise<unknown | null> {
    const raw = await redis<string>('GET', `vault:library:${userId}`);
    return raw ? JSON.parse(raw) : null;
  }

  async putVault(userId: string, state: unknown): Promise<void> {
    await redis('SET', `vault:library:${userId}`, JSON.stringify(state));
  }
}

/** False on Vercel until a database is connected: files written there are lost. */
export const accountsAvailable = () => hasRedis() || !process.env.VERCEL;

const g = globalThis as typeof globalThis & { __vaultStore?: AccountStore };
export const getStore = (): AccountStore => (g.__vaultStore ??= hasRedis() ? new RedisAccountStore() : new FileAccountStore());
