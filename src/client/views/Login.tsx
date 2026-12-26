'use client';

import { useState, type FormEvent } from 'react';
import { MAX_USERNAME } from '../../lib/account';
import { useAuth } from '../auth';
import { VerandaArt } from '../components/art';
import { Link, useNavigate } from '../router';

const field =
  'mt-2 block h-11 w-full border border-line bg-surface px-3.5 text-[0.9375rem] text-ink placeholder:text-faint transition-colors duration-200 focus:border-faint';
const secondary = 'flex h-11 w-full items-center justify-center border border-line bg-bg text-[0.9375rem] font-medium text-ink transition-colors duration-200 hover:border-faint';

export function LoginPage() {
  const { user, loading, login, register, logout } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const signup = mode === 'signup';

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    const problem = await (signup ? register(username, email, password) : login(email, password));
    setBusy(false);
    if (problem) setError(problem);
    else navigate('/');
  };

  return (
    // Always dark, in both themes: the panel belongs to the black frame around the scenery.
    <div data-theme="dark" className="flex min-h-dvh bg-bg p-2.5 text-ink sm:p-4">
      <div className="relative flex flex-1 items-center justify-center overflow-hidden border-2 border-line px-3 py-16 sm:border-4 sm:px-8 lg:justify-start lg:px-14 lg:py-10">
        <VerandaArt />

        <div className="rise relative w-full max-w-[26rem] border border-line bg-bg px-6 py-7 shadow-2xl shadow-black/40 sm:px-9 sm:py-8">
          <Link href="/" className="label inline-flex items-center gap-2 text-muted transition-colors hover:text-ink">
            ← Back to <span className="-ml-1 normal-case">vAult</span>
          </Link>
          <div className="mt-6 flex items-end gap-6">
            {/* eslint-disable-next-line @next/next/no-img-element -- small fixed-size local file */}
            <img src="/vault-stamp.webp" width={640} height={901} alt="vAULT, a postage stamp with Bharat written in Siddham script" className="w-32 shrink-0 sm:w-36" />
            <div className="min-w-0 pb-1">
              <h1 className="display text-3xl leading-[1.05]">{user ? 'You’re in' : signup ? 'Create account' : 'Log in'}</h1>
              {!loading && !user && (
                <p className="mt-3 text-[0.9375rem] leading-relaxed text-muted">
                  {signup ? 'Your saved items, in an account.' : 'Open your saved tools, stories and papers.'}
                </p>
              )}
            </div>
          </div>

          {loading ? (
            <p className="mt-6 text-sm text-muted" aria-live="polite">
              Checking your session…
            </p>
          ) : user ? (
            <div className="mt-4">
              <p className="text-[0.9375rem] leading-relaxed text-muted">
                Signed in as <span className="text-ink">{user.username}</span>. Your vault is saved to this account.
              </p>
              <Link href="/vault" className="mt-8 flex h-11 w-full items-center justify-center bg-ink text-[0.9375rem] font-medium text-bg transition-opacity hover:opacity-85">
                Open My Vault
              </Link>
              <button type="button" onClick={() => void logout()} className={`${secondary} mt-3`}>
                Log out
              </button>
            </div>
          ) : (
            <>
              <form onSubmit={submit} className="mt-6" noValidate>
                {signup && (
                  <div className="mb-4">
                    <label htmlFor="username" className="block text-sm font-medium text-ink">
                      Username
                    </label>
                    <input
                      id="username"
                      name="username"
                      autoComplete="nickname"
                      required
                      maxLength={MAX_USERNAME}
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="What should vAult call you?"
                      className={field}
                    />
                  </div>
                )}
                <label htmlFor="email" className="block text-sm font-medium text-ink">
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  name="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className={field}
                />
                <label htmlFor="password" className="mt-4 block text-sm font-medium text-ink">
                  Password
                </label>
                <input
                  id="password"
                  type="password"
                  name="password"
                  autoComplete={signup ? 'new-password' : 'current-password'}
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={signup ? 'At least 8 characters' : 'Your password'}
                  aria-describedby={error ? 'login-error' : undefined}
                  className={field}
                />
                <p id="login-error" role="alert" className={`text-sm leading-relaxed text-bad ${error ? 'mt-4' : ''}`}>
                  {error}
                </p>
                <button
                  type="submit"
                  disabled={busy}
                  className="mt-6 flex h-11 w-full items-center justify-center bg-ink text-[0.9375rem] font-medium text-bg transition-opacity hover:opacity-85 disabled:opacity-50"
                >
                  {busy ? 'One moment…' : signup ? 'Create account' : 'Log in'}
                </button>
              </form>

              <p className="mt-4 text-center text-[0.8125rem] text-muted">
                {signup ? 'Already have an account?' : 'Don’t have an account?'}{' '}
                <button
                  type="button"
                  onClick={() => {
                    setMode(signup ? 'login' : 'signup');
                    setError(null);
                  }}
                  className="font-medium text-ink underline decoration-faint underline-offset-4 hover:decoration-ink"
                >
                  {signup ? 'Log in' : 'Sign up'}
                </button>
              </p>

              <div className="my-5 flex items-center gap-3" aria-hidden="true">
                <span className="h-px flex-1 bg-line" />
                <span className="label text-faint">or</span>
                <span className="h-px flex-1 bg-line" />
              </div>
              <Link href="/" className={secondary}>
                Continue as a guest
              </Link>
              <p className="mt-3 text-center text-[0.8125rem] leading-relaxed text-faint">Guests can save too; items stay in this browser.</p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
