'use client';

import React, { useState } from 'react';
import { CheckCircle2, Mail, Send } from 'lucide-react';
import { GlassCard } from '@/ui/liquid-glass';
import { BlurText, MagneticPill, ShinyText } from '@/ui/agency/ReactBitsEffects';
import { soundFX } from '@/ui/agency/SoundEffects';

export const NewsletterSection: React.FC = () => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    soundFX.chime();
    setSubscribed(true);
    setEmail('');
  };

  return (
    <section id="newsletter" className="py-16 px-4 sm:px-8 max-w-5xl mx-auto">
      <GlassCard
        blur={6}
        tint={0.72}
        className="border border-zinc-800 light:border-zinc-200 bg-zinc-950/85 light:bg-white/95 p-8 sm:p-12 text-center space-y-6 text-zinc-100 light:text-zinc-950"
      >
        <MagneticPill className="px-3.5 py-1 rounded-full bg-[var(--ds-accent,#2563eb)]/15 text-[var(--ds-accent,#2563eb)] ds-mono text-[11px] uppercase tracking-[0.2em]">
          <Mail className="w-3.5 h-3.5 mr-1.5" />
          Studio Dispatches
        </MagneticPill>

        <h2 className="ds-display text-3xl sm:text-5xl text-zinc-50 light:text-zinc-950">
          <BlurText text="Subscribe to the Sovereign Gazette" />
        </h2>

        <p className="text-sm sm:text-base text-zinc-300 light:text-zinc-700 max-w-xl mx-auto">
          Monthly architecture notes, new LOVE-UI templates, and 1/2 market case-study breakdowns—delivered without noise.
        </p>

        {subscribed ? (
          <div className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-emerald-500/15 border border-emerald-500/35 text-emerald-400 light:text-emerald-700 ds-mono text-xs font-semibold">
            <CheckCircle2 className="w-4 h-4" />
            <ShinyText text="Dispatch subscription confirmed." />
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="max-w-md mx-auto flex flex-col sm:flex-row gap-2.5">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@organization.com"
              className="flex-1 rounded-full border border-zinc-700 light:border-zinc-300 bg-zinc-900 light:bg-zinc-50 px-5 py-3 text-sm text-zinc-100 light:text-zinc-900 outline-none focus:border-[var(--ds-accent,#2563eb)]"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[var(--ds-accent,#2563eb)] text-white text-xs font-semibold cursor-pointer hover:brightness-110"
            >
              <Send className="w-3.5 h-3.5" />
              Subscribe
            </button>
          </form>
        )}
      </GlassCard>
    </section>
  );
};
