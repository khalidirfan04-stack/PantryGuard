import React, { useState } from 'react';
import { AuthMode } from '../types';

interface AuthViewProps {
  mode: AuthMode;
  onSwitchMode: (mode: AuthMode) => void;
  onEmailAuth: (payload: {
    mode: AuthMode;
    name: string;
    email: string;
    password: string;
  }) => Promise<void>;
  busy: boolean;
  errorMessage: string | null;
}

export const AuthView: React.FC<AuthViewProps> = ({
  mode,
  onSwitchMode,
  onEmailAuth,
  busy,
  errorMessage,
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const isSignUp = mode === 'signup';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy || !email.trim() || !password) return;
    if (isSignUp && !name.trim()) return;
    await onEmailAuth({
      mode,
      name: name.trim(),
      email: email.trim(),
      password,
    });
  };

  return (
    <div className="min-h-screen w-full bg-light-surface-container-low flex items-center justify-center px-gutter-lg md:px-gutter-xl py-section">
      <main className="w-full max-w-sm md:max-w-4xl grid grid-cols-1 md:grid-cols-2 gap-gutter-xl items-center">
        {/* Brand Column */}
        <section className="flex flex-col items-center text-center md:items-start md:text-left gap-gutter-md md:gap-gutter-lg md:p-gutter-xl">
          <div className="w-16 h-16 rounded-xl bg-light-primary text-light-on-primary flex items-center justify-center shadow-md">
            <span
              className="material-symbols-outlined text-display-lg-mobile md:text-display-lg"
              aria-hidden="true"
            >
              eco
            </span>
          </div>
          <div className="flex flex-col gap-gutter-xs md:gap-gutter-sm">
            <h1 className="font-headline text-display-lg-mobile md:text-display-lg text-light-on-surface text-balance">
              PantryGuard
            </h1>
            <p className="font-body text-body-lg text-light-on-surface-variant text-pretty max-w-prose">
              {isSignUp
                ? 'Save money and reduce food waste with simple expiry alerts, quick shopping lists, and instant backup.'
                : 'Track expiry dates across your fridge, freezer, pantry, and medicine cabinet. Get clear alerts before food goes to waste.'}
            </p>
          </div>
          {!isSignUp && (
            <div className="hidden md:flex flex-wrap gap-gutter-sm pt-gutter-xs">
              <span className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-status-red-container text-on-status-red-container font-body text-label-sm">
                Red: Expired
              </span>
              <span className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-status-amber-container text-on-status-amber-container font-body text-label-sm">
                Amber: ≤ 5 days
              </span>
              <span className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-status-green-container text-on-status-green-container font-body text-label-sm">
                Green: 6+ days
              </span>
            </div>
          )}
        </section>

        {/* Auth Card */}
        <section className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-xl md:p-section shadow-sm flex flex-col gap-gutter-lg">
          <div className="flex flex-col gap-gutter-xs">
            <h2 className="font-headline text-headline-md md:text-headline-lg text-light-on-surface">
              {isSignUp ? 'Create Account' : 'Welcome Back'}
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              {isSignUp
                ? 'Start tracking your fridge, freezer, pantry, and medicine.'
                : 'Log in to view your kitchen dashboard.'}
            </p>
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="rounded-md bg-status-red-container text-on-status-red-container px-gutter-md py-gutter-sm font-body text-body-md flex items-center gap-gutter-sm"
            >
              <span className="material-symbols-outlined text-title-md shrink-0" aria-hidden="true">
                error
              </span>
              <span>{errorMessage}</span>
            </div>
          )}

          <form
            className="flex flex-col gap-gutter-md md:gap-gutter-lg"
            onSubmit={(e) => void handleSubmit(e)}
          >
            {isSignUp && (
              <label className="flex flex-col gap-gutter-xs w-full">
                <span className="font-body text-label-md text-light-on-surface">Name</span>
                <div className="relative flex items-center">
                  <span
                    className="material-symbols-outlined absolute left-gutter-md text-light-on-surface-variant text-title-lg pointer-events-none"
                    aria-hidden="true"
                  >
                    person
                  </span>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    maxLength={80}
                    required
                    className="w-full pl-11 pr-gutter-lg py-gutter-md rounded-md bg-light-surface-container-low border border-light-outline-variant text-body-lg text-light-on-surface placeholder:text-light-on-surface-variant focus:bg-light-surface-container-lowest focus:border-light-primary focus:ring-2 focus:ring-light-primary focus:outline-none transition-colors duration-state-change"
                  />
                </div>
              </label>
            )}

            <label className="flex flex-col gap-gutter-xs w-full">
              <span className="font-body text-label-md text-light-on-surface">Email</span>
              <div className="relative flex items-center">
                <span
                  className="material-symbols-outlined absolute left-gutter-md text-light-on-surface-variant text-title-lg pointer-events-none"
                  aria-hidden="true"
                >
                  mail
                </span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  inputMode="email"
                  autoComplete="email"
                  maxLength={160}
                  required
                  className="w-full pl-11 pr-gutter-lg py-gutter-md rounded-md bg-light-surface-container-low border border-light-outline-variant text-body-lg text-light-on-surface placeholder:text-light-on-surface-variant focus:bg-light-surface-container-lowest focus:border-light-primary focus:ring-2 focus:ring-light-primary focus:outline-none transition-colors duration-state-change"
                />
              </div>
            </label>

            <label className="flex flex-col gap-gutter-xs w-full">
              <span className="font-body text-label-md text-light-on-surface">Password</span>
              <div className="relative flex items-center">
                <span
                  className="material-symbols-outlined absolute left-gutter-md text-light-on-surface-variant text-title-lg pointer-events-none"
                  aria-hidden="true"
                >
                  lock
                </span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={isSignUp ? 'At least 6 characters' : 'Enter your password'}
                  autoComplete={isSignUp ? 'new-password' : 'current-password'}
                  minLength={6}
                  required
                  className="w-full pl-11 pr-11 py-gutter-md rounded-md bg-light-surface-container-low border border-light-outline-variant text-body-lg text-light-on-surface placeholder:text-light-on-surface-variant focus:bg-light-surface-container-lowest focus:border-light-primary focus:ring-2 focus:ring-light-primary focus:outline-none transition-colors duration-state-change"
                />
                <button
                  type="button"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-gutter-sm p-gutter-xs rounded-full text-light-on-surface-variant hover:text-light-on-surface cursor-pointer min-w-[36px] min-h-[36px] flex items-center justify-center"
                >
                  <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                    {showPassword ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
            </label>

            <button
              type="submit"
              disabled={busy}
              className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-gutter-lg rounded-md bg-light-primary text-light-on-primary shadow-sm hover:bg-light-primary-container disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 active:scale-95 transition-colors duration-state-change cursor-pointer"
            >
              <span className="font-body text-title-md">
                {busy
                  ? isSignUp
                    ? 'Creating account...'
                    : 'Logging in...'
                  : isSignUp
                  ? 'Sign Up'
                  : 'Login'}
              </span>
            </button>
          </form>

          <div className="pt-gutter-sm border-t border-light-outline-variant flex items-center justify-center gap-gutter-xs">
            <span className="font-body text-body-md text-light-on-surface-variant">
              {isSignUp ? 'Already have an account?' : 'New to PantryGuard?'}
            </span>
            <button
              type="button"
              onClick={() => onSwitchMode(isSignUp ? 'login' : 'signup')}
              className="font-body text-label-lg text-light-primary hover:underline cursor-pointer"
            >
              {isSignUp ? 'Login' : 'Sign Up'}
            </button>
          </div>
        </section>
      </main>
    </div>
  );
};
