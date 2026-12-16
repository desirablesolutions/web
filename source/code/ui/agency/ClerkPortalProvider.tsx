import React, { useState } from 'react';
import {
  ClerkProvider,
  SignedIn,
  SignedOut,
  SignInButton,
  SignUpButton,
  UserButton,
  useUser,
} from '@clerk/clerk-react';

interface ClerkPortalProviderProps {
  publishableKey?: string;
  routePath?: string;
  children: React.ReactNode;
}

const ClerkStatusBanner: React.FC = () => {
  const { user } = useUser();
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-8 pt-6">
      <div className="rounded-2xl border border-white/15 bg-[#0d1340]/90 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 text-xs ds-mono">
          <span className="w-2 h-2 rounded-full bg-[#16c7a8]" />
          <SignedIn>
            <span className="text-slate-200">
              Clerk Session Active ·{' '}
              <span className="text-[#ffc21a]">
                {user?.primaryEmailAddress?.emailAddress || user?.fullName || 'Verified Client'}
              </span>
            </span>
          </SignedIn>
          <SignedOut>
            <span className="text-slate-300">
              Clerk Auth Protected · Sign in to access private deliverables & studio threads
            </span>
          </SignedOut>
        </div>

        <div className="flex items-center gap-2">
          <SignedOut>
            <SignInButton mode="modal">
              <button
                type="button"
                className="px-3.5 py-1.5 rounded-xl bg-[#2a45ff] text-white text-xs ds-mono font-semibold cursor-pointer hover:brightness-110"
              >
                Sign in with Clerk
              </button>
            </SignInButton>
            <SignUpButton mode="modal">
              <button
                type="button"
                className="px-3.5 py-1.5 rounded-xl bg-[#070a26] border border-white/20 text-slate-200 text-xs ds-mono cursor-pointer hover:border-[#ffc21a]"
              >
                Create Account
              </button>
            </SignUpButton>
          </SignedOut>
          <SignedIn>
            <UserButton />
          </SignedIn>
        </div>
      </div>
    </div>
  );
};

export const ClerkPortalProvider: React.FC<ClerkPortalProviderProps> = ({
  publishableKey,
  routePath,
  children,
}) => {
  const envKey =
    publishableKey ||
    (typeof import.meta !== 'undefined'
      ? (import.meta.env?.PUBLIC_CLERK_PUBLISHABLE_KEY as string | undefined)
      : undefined);

  const hasValidKey = Boolean(envKey && (envKey.startsWith('pk_test_') || envKey.startsWith('pk_live_')));
  const [demoSignedIn, setDemoSignedIn] = useState(true);

  if (hasValidKey && envKey) {
    return (
      <ClerkProvider publishableKey={envKey}>
        <ClerkStatusBanner />
        {children}
      </ClerkProvider>
    );
  }

  return (
    <div data-clerk-provider="unconfigured" data-portal-route={routePath || '/portal'}>
      <div className="max-w-6xl mx-auto px-4 sm:px-8 pt-6">
        <div className="rounded-2xl border border-white/15 bg-[#0d1340]/90 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-xs ds-mono">
            <span className={`w-2 h-2 rounded-full ${demoSignedIn ? 'bg-[#ffc21a]' : 'bg-slate-500'}`} />
            <span className="text-slate-300">
              Clerk Auth Wired ({demoSignedIn ? 'Demo Preview Mode' : 'Signed Out'}) · Set{' '}
              <code className="text-[#16c7a8]">PUBLIC_CLERK_PUBLISHABLE_KEY</code> for live SSO
            </span>
          </div>
          <button
            type="button"
            onClick={() => setDemoSignedIn((v) => !v)}
            className="px-3.5 py-1.5 rounded-xl bg-[#070a26] border border-white/20 text-xs ds-mono text-slate-200 cursor-pointer hover:border-[#ffc21a]"
          >
            {demoSignedIn ? 'Switch to Signed-Out View' : 'Enter Demo Portal'}
          </button>
        </div>
      </div>

      {demoSignedIn ? (
        children
      ) : (
        <section id="portal" className="relative py-20 px-4 sm:px-8 max-w-3xl mx-auto text-center">
          <div className="rounded-2xl border border-white/15 bg-[#0d1340]/95 p-8 shadow-2xl">
            <span className="ds-mono text-xs uppercase tracking-[0.2em] text-[#16c7a8]">
              Clerk Authentication Gate
            </span>
            <h2 className="ds-display text-3xl font-semibold text-white mt-2">
              Sign in to open your Case Portal
            </h2>
            <p className="text-sm text-slate-300 mt-3">
              Configure <code className="text-[#ffc21a]">PUBLIC_CLERK_PUBLISHABLE_KEY</code> in{' '}
              <code>source/.env</code> to activate live Clerk Sign-In &amp; Sign-Up modals.
            </p>
            <button
              type="button"
              onClick={() => setDemoSignedIn(true)}
              className="mt-6 px-5 py-2.5 rounded-xl bg-[#2a45ff] text-white text-xs ds-mono font-semibold cursor-pointer hover:brightness-110"
            >
              Continue in Demo Mode
            </button>
          </div>
        </section>
      )}
    </div>
  );
};
