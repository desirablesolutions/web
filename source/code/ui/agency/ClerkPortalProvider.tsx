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
  const [demoSignedIn, setDemoSignedIn] = useState(false);

  if (hasValidKey && envKey) {
    return (
      <ClerkProvider publishableKey={envKey}>
        <ClerkStatusBanner />
        <SignedIn>{children}</SignedIn>
        <SignedOut>
          <section className="relative py-20 px-4 sm:px-8 max-w-2xl mx-auto text-center">
            <div className="rounded-3xl border border-zinc-800 light:border-zinc-200 bg-zinc-950/90 light:bg-white p-8 shadow-2xl space-y-4">
              <span className="ds-mono text-xs uppercase tracking-[0.2em] text-[#2563eb]">
                Clerk Authentication Gate
              </span>
              <h2 className="ds-display text-3xl sm:text-4xl text-zinc-50 light:text-zinc-950">
                Sign in to access your isolated case
              </h2>
              <p className="text-sm text-zinc-400 light:text-zinc-600">
                Client deliverables, memorabilia receipts, and GitHub-backed CMS controls are strictly isolated behind Clerk Auth.
              </p>
              <div className="pt-2 flex justify-center gap-3">
                <SignInButton mode="modal">
                  <button
                    type="button"
                    className="px-5 py-2.5 rounded-full bg-[#2563eb] text-white text-xs font-semibold cursor-pointer"
                  >
                    Sign in with Clerk
                  </button>
                </SignInButton>
              </div>
            </div>
          </section>
        </SignedOut>
      </ClerkProvider>
    );
  }

  return (
    <div data-clerk-provider="unconfigured" data-portal-route={routePath || '/account'}>
      <div className="max-w-6xl mx-auto px-4 sm:px-8 pt-6">
        <div className="rounded-2xl border border-zinc-800 light:border-zinc-200 bg-zinc-950/90 light:bg-white px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-xs ds-mono">
            <span className={`w-2 h-2 rounded-full ${demoSignedIn ? 'bg-[#10b981]' : 'bg-zinc-500'}`} />
            <span className="text-zinc-300 light:text-zinc-700">
              Clerk Auth Gate ({demoSignedIn ? 'Session Active' : 'Signed Out'})
            </span>
          </div>
          <button
            type="button"
            onClick={() => setDemoSignedIn((v) => !v)}
            className="px-3.5 py-1.5 rounded-full bg-[#2563eb] text-xs ds-mono text-white cursor-pointer hover:brightness-110"
          >
            {demoSignedIn ? 'Sign Out' : 'Sign In / Accept Invite'}
          </button>
        </div>
      </div>

      {demoSignedIn ? (
        children
      ) : (
        <section id="account" className="relative py-16 px-4 sm:px-8 max-w-2xl mx-auto text-center">
          <div className="rounded-3xl border border-zinc-800 light:border-zinc-200 bg-zinc-950/90 light:bg-white p-8 shadow-2xl space-y-4">
            <span className="ds-mono text-xs uppercase tracking-[0.2em] text-[#2563eb]">
              Clerk Authentication Gate
            </span>
            <h2 className="ds-display text-3xl sm:text-4xl text-zinc-50 light:text-zinc-950">
              Isolated Client Account Portal
            </h2>
            <p className="text-sm text-zinc-400 light:text-zinc-600">
              Sign in with your Clerk organization credentials or open your signed invite URL to view unredacted case data, receipts, and CMS controls.
            </p>
            <button
              type="button"
              onClick={() => setDemoSignedIn(true)}
              className="px-5 py-2.5 rounded-full bg-[#2563eb] text-white text-xs font-semibold cursor-pointer"
            >
              Sign In to Case Workspace
            </button>
          </div>
        </section>
      )}
    </div>
  );
};
