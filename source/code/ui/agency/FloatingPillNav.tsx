'use client';

import React, { useEffect, useState } from 'react';
import {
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
  icon: 'work' | 'services' | 'pricing' | 'legal' | 'atlas' | 'humanitarian' | 'account';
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
  pricing: <CreditCard className="w-3.5 h-3.5 shrink-0" />,
  legal: <Scale className="w-3.5 h-3.5 shrink-0" />,
  atlas: <Compass className="w-3.5 h-3.5 shrink-0" />,
  humanitarian: <HeartHandshake className="w-3.5 h-3.5 shrink-0" />,
  account: <ShieldCheck className="w-3.5 h-3.5 shrink-0" />,
};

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
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className="sticky top-3 z-50 px-3 sm:px-6 pointer-events-none">
      <div className="max-w-7xl mx-auto flex justify-center">
        <nav
          data-glass-host=""
          aria-label="Primary studio navigation"
          className={`pointer-events-auto relative w-full flex items-center justify-between gap-2 px-3 sm:px-5 py-2 rounded-full border transition-all duration-300 ${
            scrolled
              ? 'border-white/25 bg-[#070a26]/80 shadow-[0_18px_48px_rgba(0,0,0,0.55)] backdrop-blur-xl'
              : 'border-white/15 bg-[#0d1340]/65 shadow-[0_10px_30px_rgba(0,0,0,0.35)] backdrop-blur-lg'
          }`}
        >
          <GlassLayer
            material="clear"
            swell={false}
            optics={{ tintColor: '#070a26', tint: 0.58, borderColor: '#ffc21a', borderAlpha: 0.28 }}
          />

          {/* Brand Pill Anchor */}
          <a href="/" className="relative z-10 flex items-center gap-2.5 shrink-0 group">
            <span className="w-8 h-8 rounded-full bg-gradient-to-br from-[#2a45ff] via-[#ec1c40] to-[#ffc21a] flex items-center justify-center shadow-md shadow-[#2a45ff]/30">
              <span className="w-2.5 h-2.5 rounded-full bg-[#f1ead9]" />
            </span>
            <span className="ds-display text-base sm:text-lg font-bold tracking-tight text-[#f1ead9] group-hover:text-[#ffc21a] transition-colors">
              Desirable Solutions
            </span>
          </a>

          {/* Desktop Pill Links with Icons */}
          <div className="relative z-10 hidden lg:flex items-center gap-1">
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
                        ? 'bg-[#2a45ff]/85 text-white shadow-sm'
                        : 'text-slate-200/85 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    <span className={isActive ? 'text-[#ffc21a]' : 'text-[#16c7a8]'}>
                      {ICONS[item.icon]}
                    </span>
                    <span>{item.label}</span>
                  </a>
                );
              })}
          </div>

          {/* Right Controls: Locale + Live Clock + Account Pill */}
          <div className="relative z-10 flex items-center gap-2">
            <span className="hidden xl:inline-flex items-center gap-1.5 ds-mono text-[10px] px-2.5 py-1 rounded-full bg-[#16c7a8]/12 text-[#16c7a8] border border-[#16c7a8]/30">
              <span className="w-1.5 h-1.5 rounded-full bg-[#16c7a8] animate-pulse" />
              {slotsOpen} · {papTime}
            </span>

            <div
              className="hidden sm:flex items-center rounded-full border border-white/15 bg-[#070a26]/70 p-0.5 ds-mono text-[10px]"
              role="group"
              aria-label="Language switcher"
            >
              <Globe className="w-3 h-3 text-slate-400 ml-1.5 mr-1" />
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
                  ? 'bg-[#ffc21a] text-[#070a26]'
                  : 'bg-[#ffc21a]/90 text-[#070a26] hover:bg-[#ffc21a]'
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

      {/* Mobile-First Floating Pill Drawer */}
      {mobileOpen && (
        <div className="pointer-events-auto lg:hidden max-w-md mx-auto mt-2 rounded-3xl border border-white/20 bg-[#070a26]/95 backdrop-blur-xl p-4 shadow-2xl space-y-2">
          <div className="grid grid-cols-2 gap-2">
            {items.map((item) => (
              <a
                key={item.id}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-2 px-3 py-2.5 rounded-2xl text-xs font-medium border transition-colors ${
                  activePath === item.href
                    ? 'border-[#ffc21a]/50 bg-[#2a45ff]/30 text-white'
                    : 'border-white/10 bg-white/5 text-slate-200 hover:bg-white/10'
                }`}
              >
                <span className="text-[#ffc21a]">{ICONS[item.icon]}</span>
                <span>{item.label}</span>
              </a>
            ))}
          </div>
          <div className="flex items-center justify-between pt-2 border-t border-white/10">
            <span className="ds-mono text-[10px] text-[#16c7a8]">{slotsOpen} · {papTime}</span>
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
  );
};
