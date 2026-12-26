'use client';

// Signed-in state for the whole app. Guests are fully supported: `user` is null and
// the library stays in the browser.

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { ClockId } from '../lib/account';

export interface AuthUser {
  id: string;
  email: string;
  username: string;
  /** null until one is chosen in account settings */
  clock: ClockId | null;
}

interface AuthContextValue {
  user: AuthUser | null;
  /** true until the first session check finishes */
  loading: boolean;
  /** Resolve to an error message, or null on success. */
  login(email: string, password: string): Promise<string | null>;
  register(username: string, email: string, password: string): Promise<string | null>;
  update(settings: { username?: string; clock?: ClockId }): Promise<string | null>;
  logout(): Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

/**
 * Notes on this device whether someone is signed in, so the next visit can hold back the
 * guest homepage while the session is checked (see the script in app/layout.tsx).
 */
function remember(signedIn: boolean): void {
  try {
    if (signedIn) window.localStorage.setItem('vault:account', '1');
    else window.localStorage.removeItem('vault:account');
  } catch {
    /* the guest page may flash by; nothing else depends on this */
  }
}

async function send(method: 'POST' | 'PATCH', path: string, payload?: unknown): Promise<{ ok: boolean; data: { user?: AuthUser; error?: string } }> {
  try {
    const res = await fetch(path, {
      method,
      headers: { 'content-type': 'application/json' },
      body: payload ? JSON.stringify(payload) : undefined,
    });
    return { ok: res.ok, data: await res.json().catch(() => ({})) };
  } catch {
    return { ok: false, data: { error: 'Could not reach vAult. Check your connection and try again.' } };
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setState] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const setUser = useCallback((next: AuthUser | null) => {
    remember(!!next);
    setState(next);
  }, []);

  useEffect(() => {
    fetch('/api/auth/me', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : { user: null }))
      .then((d: { user: AuthUser | null }) => setUser(d.user))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, [setUser]);

  // The page's first script hides the guest homepage from people who were signed in (see layout.tsx).
  // Show things again only once the right homepage is in place, so the wrong one never flashes by.
  useEffect(() => {
    if (!loading) delete document.documentElement.dataset.account;
  }, [loading]);

  const submit = useCallback(async (method: 'POST' | 'PATCH', path: string, payload: unknown) => {
    const { ok, data } = await send(method, path, payload);
    if (ok && data.user) {
      setUser(data.user);
      return null;
    }
    return data.error ?? 'Something went wrong. Try again.';
  }, [setUser]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      login: (email, password) => submit('POST', '/api/auth/login', { email, password }),
      register: (username, email, password) => submit('POST', '/api/auth/register', { username, email, password }),
      update: (settings) => submit('PATCH', '/api/auth/me', settings),
      logout: async () => {
        await send('POST', '/api/auth/logout');
        setUser(null);
      },
    }),
    [user, loading, submit, setUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
