'use client';

import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Briefcase,
  Compass,
  CreditCard,
  Globe,
  HeartHandshake,
  Menu,
  Scale,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { GlassLayer } from '@/ui/liquid-glass';
import type { LocaleCode } from '@/ui/agency/types';

export interface NavItem {
  id: string;
  label: string;
  href: string;
  icon: 'work' | 'services' | 'lexicon' | 'pricing' | 'legal' | 'atlas' | 'humanitarian' | 'account';
}

interface FloatingPillNavProps {
  items: NavItem[];
  activePath: string;
  locale: LocaleCode;
  onLocaleChange: (loc: LocaleCode) => void;
  papTime: string;
  slotsOpen: string;
}

const ICONS: Record<NavItem['icon'], React.ReactNode> = {
  work: <Briefcase className="w-3.5 h-3.5 shrink-0" />,
  services: <Sparkles className="w-3.5 h-3.5 shrink-0" />,
  lexicon: <BookOpen className="w-3.5 h-3.5 shrink-0" />,
  pricing: <CreditCard className="w-3.5 h-3.5 shrink-0" />,
  legal: <Scale className="w-3.5 h-3.5 shrink-0" />,
  atlas: <Compass className="w-3.5 h-3.5 shrink-0" />,
  humanitarian: <HeartHandshake className="w-3.5 h-3.5 shrink-0" />,
  account: <ShieldCheck className="w-3.5 h-3.5 shrink-0" />,
};

/**
 * Center-Style Regal Newspaper Masthead + Sticky Floating Pill Glass Navbar (Mobile-First).
 */
export const FloatingPillNav: React.FC<FloatingPillNavProps> = ({
  items,
  activePath,
  locale,
  onLocaleChange,
  papTime,
  slotsOpen,
}) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      {/* Centered Broadsheet Newspaper Masthead (Scrolls naturally above sticky pill) */}
      <div className="pt-8 pb-3 px-4 sm:px-8 max-w-6xl mx-auto text-center">
        <div className="ds-broadsheet-rule py-2 flex flex-wrap items-center justify-between gap-2 text-[10px] sm:text-[11px] ds-mono uppercase tracking-[0.2em] text-[#f1ead9]/75">
          <span>VOL. IV · NO. 12</span>
          <span className="text-[#ffc21a]">ATLANTA ✦ PORT-AU-PRINCE ✦ PARIS</span>
          <span>
            {slotsOpen} · {papTime}
          </span>
        </div>

        <a
          href="/"
          className="inline-flex flex-col items-center justify-center gap-2 pt-4 pb-2 group"
        >
          <img
            src="/ds.svg"
            alt="Desirable Solutions Monogram"
            className="w-12 h-12 sm:w-14 sm:h-14 object-contain drop-shadow-[0_4px_18px_rgba(255,194,26,0.28)] group-hover:scale-105 transition-transform duration-300"
          />
          <span className="ds-display text-3xl sm:text-5xl md:text-6xl uppercase tracking-[0.14em] text-[#f1ead9] group-hover:text-[#ffc21a] transition-colors">
            Desirable Solutions
          </span>
          <span className="ds-editorial italic text-xs sm:text-sm tracking-[0.18em] text-[#f1ead9]/70">
            The Sovereign Creative, Mathematical &amp; Case Systems Gazette
          </span>
        </a>
      </div>

      {/* Centered Sticky Floating Pill Liquid-Glass Navbar */}
      <header className="sticky top-3 z-50 px-3 sm:px-6 pointer-events-none">
        <div className="max-w-5xl mx-auto flex justify-center">
          <nav
            data-glass-host=""
            aria-label="Primary studio navigation"
            className={`pointer-events-auto relative inline-flex w-full sm:w-auto items-center justify-between sm:justify-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 rounded-full border transition-all duration-300 ${
              scrolled
                ? 'border-[#ffc21a]/35 bg-[#050714]/85 shadow-[0_18px_48px_rgba(0,0,0,0.65)] backdrop-blur-xl'
                : 'border-white/15 bg-[#0d1340]/65 shadow-[0_10px_28px_rgba(0,0,0,0.4)] backdrop-blur-lg'
            }`}
          >
            <GlassLayer
              material="clear"
              swell={false}
              optics={{ tintColor: '#050714', tint: 0.62, borderColor: '#ffc21a', borderAlpha: 0.3 }}
            />

            {/* Compact Monogram when scrolled or on mobile */}
            <a
              href="/"
              className="relative z-10 inline-flex items-center gap-2 pl-1 pr-2 shrink-0"
              aria-label="Desirable Solutions Home"
            >
              <img src="/ds.svg" alt="" className="w-6 h-6 object-contain" />
              <span className="sm:hidden ds-display text-sm uppercase tracking-[0.12em] text-[#f1ead9]">
                Desirable
              </span>
            </a>

            {/* Centered Desktop Pill Links with Icons */}
            <div className="relative z-10 hidden lg:flex items-center gap-0.5">
              {items
                .filter((i) => i.id !== 'account')
                .map((item) => {
                  const isActive = activePath === item.href;
                  return (
                    <a
                      key={item.id}
                      href={item.href}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                        isActive
                          ? 'bg-[#ffc21a] text-[#050714] font-semibold shadow-sm'
                          : 'text-[#f1ead9]/85 hover:text-white hover:bg-white/10'
                      }`}
                    >
                      <span className={isActive ? 'text-[#050714]' : 'text-[#ffc21a]'}>
                        {ICONS[item.icon]}
                      </span>
                      <span>{item.label}</span>
                    </a>
                  );
                })}
            </div>

            {/* Right Controls inside Centered Pill */}
            <div className="relative z-10 flex items-center gap-1.5">
              <div
                className="hidden sm:flex items-center rounded-full border border-white/15 bg-[#050714]/75 p-0.5 ds-mono text-[10px]"
                role="group"
                aria-label="Language switcher"
              >
                <Globe className="w-3 h-3 text-slate-400 ml-1.5 mr-0.5" />
                {(['en', 'fr', 'ht'] as LocaleCode[]).map((loc) => (
                  <button
                    key={loc}
                    type="button"
                    onClick={() => onLocaleChange(loc)}
                    className={`px-2 py-0.5 rounded-full uppercase transition-colors cursor-pointer ${
                      locale === loc
                        ? 'bg-[#2a45ff] text-white font-semibold'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {loc}
                  </button>
                ))}
              </div>

              <a
                href="/account"
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                  activePath === '/account' || activePath === '/dashboard'
                    ? 'bg-[#16c7a8] text-[#050714]'
                    : 'bg-[#ffc21a] text-[#050714] hover:brightness-110'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Account</span>
              </a>

              <button
                type="button"
                onClick={() => setMobileOpen((v) => !v)}
                aria-label="Toggle navigation menu"
                className="lg:hidden p-2 rounded-full border border-white/15 bg-white/5 text-slate-100 cursor-pointer"
              >
                {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
              </button>
            </div>
          </nav>
        </div>

        {/* Mobile-First Centered Pill Drawer */}
        {mobileOpen && (
          <div className="pointer-events-auto lg:hidden max-w-md mx-auto mt-2 rounded-3xl border border-[#ffc21a]/25 bg-[#050714]/95 backdrop-blur-xl p-4 shadow-2xl space-y-3">
            <div className="grid grid-cols-2 gap-2">
              {items.map((item) => (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-2 px-3 py-2.5 rounded-2xl text-xs font-medium border transition-colors ${
                    activePath === item.href
                      ? 'border-[#ffc21a]/60 bg-[#ffc21a]/15 text-[#ffc21a]'
                      : 'border-white/10 bg-white/5 text-[#f1ead9] hover:bg-white/10'
                  }`}
                >
                  <span className="text-[#ffc21a]">{ICONS[item.icon]}</span>
                  <span>{item.label}</span>
                </a>
              ))}
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-white/10">
              <span className="ds-mono text-[10px] text-[#16c7a8]">
                {slotsOpen} · {papTime}
              </span>
              <div className="flex items-center gap-1 ds-mono text-[10px]">
                {(['en', 'fr', 'ht'] as LocaleCode[]).map((loc) => (
                  <button
                    key={loc}
                    type="button"
                    onClick={() => onLocaleChange(loc)}
                    className={`px-2 py-0.5 rounded-full uppercase ${
                      locale === loc ? 'bg-[#2a45ff] text-white' : 'text-slate-400'
                    }`}
                  >
                    {loc}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </header>
    </>
  );
};
