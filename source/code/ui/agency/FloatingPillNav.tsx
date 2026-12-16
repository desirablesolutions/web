'use client';

import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Briefcase,
  ChevronDown,
  Compass,
  CreditCard,
  Globe,
  HeartHandshake,
  Menu,
  Moon,
  Scale,
  ShieldCheck,
  Sparkles,
  Sun,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useStore } from '@nanostores/react';
import { GlassLayer } from '@/ui/liquid-glass';
import { applyTheme, themeStore } from '@/stores/theme';
import { useHolidayStore } from '@/stores/holiday';
import { useAudioStore } from '@/stores/audio';
import { Audio } from '@/services/Audio';
import { soundFX } from '@/ui/agency/SoundEffects';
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

const LANGUAGES: { code: string; label: string; native: LocaleCode }[] = [
  { code: 'EN', label: 'English', native: 'en' },
  { code: 'FR', label: 'Français', native: 'fr' },
  { code: 'HT', label: 'Kreyòl Ayisyen', native: 'ht' },
  { code: 'ES', label: 'Español', native: 'en' },
  { code: 'DE', label: 'Deutsch', native: 'en' },
  { code: 'PT', label: 'Português', native: 'en' },
];

/**
 * Modern Centered-Logo Sticky Floating Pill Navbar (Mobile-First, Mono B+W + Cobalt).
 */
export const FloatingPillNav: React.FC<FloatingPillNavProps> = ({
  items,
  activePath,
  locale,
  onLocaleChange,
}) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [selectedLangLabel, setSelectedLangLabel] = useState<string>(locale.toUpperCase());
  const theme = useStore(themeStore);
  const holiday = useHolidayStore((s) => s.holiday);
  const { isMuted, toggleGlobalMute } = useAudioStore();

  useEffect(() => {
    soundFX.setEnabled(!isMuted);
  }, [isMuted]);

  const handleToggleMute = () => {
    const nextMuted = !isMuted;
    toggleGlobalMute();
    soundFX.setEnabled(!nextMuted);
    try {
      const audio = Audio.getInstance() as unknown as { setMuted?: (m: boolean) => void };
      audio.setMuted?.(nextMuted);
    } catch {
      // ignore if AudioContext not yet initialized
    }
    if (!nextMuted) soundFX.pop(560);
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    applyTheme(theme);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    soundFX.chime();
  };

  const leftItems = items.filter((i) => ['work', 'services', 'lexicon', 'pricing'].includes(i.id));
  const rightItems = items.filter((i) => ['legal', 'atlas'].includes(i.id));

  return (
    <header className="sticky top-3 z-50 px-3 sm:px-6 pointer-events-none">
      <div className="max-w-7xl mx-auto flex justify-center">
        <nav
          data-glass-host=""
          aria-label="Primary studio navigation"
          className={`pointer-events-auto relative w-full flex items-center justify-between gap-2 px-3 sm:px-5 py-2 rounded-full border transition-all duration-300 ${
            holiday
              ? 'border-emerald-400/50 ring-1 ring-amber-400/30 bg-zinc-950/90 light:bg-white/90 shadow-[0_18px_48px_rgba(16,185,129,0.2)] backdrop-blur-xl'
              : scrolled
                ? 'border-white/20 bg-zinc-950/85 light:border-zinc-900/15 light:bg-white/85 shadow-[0_18px_48px_rgba(0,0,0,0.45)] backdrop-blur-xl'
                : 'border-white/15 bg-zinc-950/70 light:border-zinc-900/15 light:bg-white/75 shadow-[0_10px_28px_rgba(0,0,0,0.25)] backdrop-blur-lg'
          }`}
        >
          {holiday && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-1.5 inset-x-10 flex justify-between px-4"
            >
              {['#ef4444', '#fbbf24', '#10b981', '#60a5fa', '#fbbf24', '#ef4444', '#10b981'].map(
                (color, idx) => (
                  <span
                    key={idx}
                    className="w-2 h-2 rounded-full animate-pulse shadow-sm"
                    style={{
                      backgroundColor: color,
                      animationDelay: `${idx * 180}ms`,
                    }}
                  />
                ),
              )}
            </div>
          )}
          <GlassLayer
            material="clear"
            swell={false}
            optics={{ tintColor: theme === 'light' ? '#ffffff' : '#09090b', tint: 0.65, borderColor: '#2563eb', borderAlpha: 0.28 }}
          />

          {/* Left Nav Group (Desktop) */}
          <div className="relative z-10 hidden lg:flex items-center gap-1 flex-1">
            {leftItems.map((item) => {
              const isActive = activePath === item.href || (item.href !== '/' && activePath.startsWith(item.href));
              return (
                <a
                  key={item.id}
                  href={item.href}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                    isActive
                      ? 'bg-[#2563eb] text-white shadow-sm'
                      : 'text-zinc-300 light:text-zinc-700 hover:text-white light:hover:text-zinc-950 hover:bg-white/10 light:hover:bg-zinc-900/5'
                  }`}
                >
                  <span className={isActive ? 'text-white' : 'text-[#2563eb]'}>{ICONS[item.icon]}</span>
                  <span>{item.label}</span>
                </a>
              );
            })}
          </div>

          {/* Centered Brand Logo */}
          <a
            href="/"
            className="relative z-10 inline-flex items-center gap-2.5 px-2 shrink-0 group"
            aria-label="Desirable Solutions Home"
          >
            <span className="relative inline-flex items-center">
              <img
                src="/ds.svg"
                alt="Desirable Solutions"
                className="w-7 h-7 object-contain light:invert transition-transform duration-300 group-hover:scale-105"
              />
              {holiday && (
                <span
                  aria-hidden="true"
                  className="absolute -top-2 -right-2 text-xs select-none"
                >
                  ❄️
                </span>
              )}
            </span>
            <span className="ds-display text-lg sm:text-xl uppercase tracking-[0.14em] text-white light:text-zinc-950">
              Desirable Solutions
            </span>
          </a>

          {/* Right Nav Group + Dropdown Language Switcher + Theme Toggle + Account */}
          <div className="relative z-10 flex items-center justify-end gap-1.5 flex-1">
            <div className="hidden lg:flex items-center gap-1 mr-1">
              {rightItems.map((item) => {
                const isActive = activePath === item.href;
                return (
                  <a
                    key={item.id}
                    href={item.href}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                      isActive
                        ? 'bg-[#2563eb] text-white'
                        : 'text-zinc-300 light:text-zinc-700 hover:text-white light:hover:text-zinc-950 hover:bg-white/10 light:hover:bg-zinc-900/5'
                    }`}
                  >
                    <span className={isActive ? 'text-white' : 'text-[#2563eb]'}>{ICONS[item.icon]}</span>
                    <span>{item.label}</span>
                  </a>
                );
              })}
            </div>

            {/* Dropdown Language Switcher */}
            <div className="relative hidden sm:block">
              <button
                type="button"
                onClick={() => setLangOpen((v) => !v)}
                aria-expanded={langOpen}
                aria-label="Select language"
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full border border-white/15 light:border-zinc-900/15 bg-white/5 light:bg-zinc-900/5 text-[11px] ds-mono text-zinc-200 light:text-zinc-800 cursor-pointer hover:border-[#2563eb]"
              >
                <Globe className="w-3.5 h-3.5 text-[#2563eb]" />
                <span>{selectedLangLabel}</span>
                <ChevronDown className="w-3 h-3 opacity-70" />
              </button>
              {langOpen && (
                <div className="absolute right-0 mt-2 w-44 rounded-2xl border border-white/15 light:border-zinc-900/15 bg-zinc-950/95 light:bg-white/95 backdrop-blur-xl p-1.5 shadow-2xl z-50">
                  {LANGUAGES.map((lang) => (
                    <button
                      key={lang.code}
                      type="button"
                      onClick={() => {
                        setSelectedLangLabel(lang.code);
                        onLocaleChange(lang.native);
                        setLangOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs transition-colors cursor-pointer ${
                        selectedLangLabel === lang.code
                          ? 'bg-[#2563eb] text-white'
                          : 'text-zinc-200 light:text-zinc-800 hover:bg-white/10 light:hover:bg-zinc-900/5'
                      }`}
                    >
                      <span>{lang.label}</span>
                      <span className="ds-mono text-[10px] opacity-75">{lang.code}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Audio Mute / Unmute Button */}
            <button
              type="button"
              onClick={handleToggleMute}
              aria-pressed={isMuted}
              aria-label={isMuted ? 'Unmute site audio' : 'Mute site audio'}
              title={isMuted ? 'Unmute audio' : 'Mute audio'}
              className={`p-2 rounded-full border transition-colors cursor-pointer ${
                isMuted
                  ? 'border-red-500/40 bg-red-500/10 text-red-400'
                  : 'border-white/15 light:border-zinc-900/15 bg-white/5 light:bg-zinc-900/5 text-zinc-200 light:text-zinc-800 hover:border-[#2563eb]'
              }`}
            >
              {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            </button>

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
              className="p-2 rounded-full border border-white/15 light:border-zinc-900/15 bg-white/5 light:bg-zinc-900/5 text-zinc-200 light:text-zinc-800 hover:border-[#2563eb] cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            </button>

            <a
              href="/account"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-[#2563eb] text-white hover:brightness-110 transition-all"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Account</span>
            </a>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              className="lg:hidden p-2 rounded-full border border-white/15 light:border-zinc-900/15 bg-white/5 light:bg-zinc-900/5 text-zinc-100 light:text-zinc-900 cursor-pointer"
            >
              {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </nav>
      </div>

      {/* Robust Mobile-First Sidebar Drawer */}
      {mobileOpen && (
        <div className="pointer-events-auto lg:hidden fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-xs h-full bg-zinc-950 light:bg-white border-l border-white/15 light:border-zinc-900/15 p-5 flex flex-col justify-between overflow-y-auto shadow-2xl">
            <div className="space-y-5">
              <div className="flex items-center justify-between border-b border-white/10 light:border-zinc-900/10 pb-3">
                <a href="/" className="inline-flex items-center gap-2" onClick={() => setMobileOpen(false)}>
                  <img src="/ds.svg" alt="" className="w-6 h-6 light:invert" />
                  <span className="ds-display text-base uppercase tracking-[0.12em] text-zinc-50 light:text-zinc-950">
                    Desirable Solutions
                  </span>
                </a>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close navigation menu"
                  className="p-2 rounded-full border border-white/15 light:border-zinc-900/15 text-zinc-200 light:text-zinc-800 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 gap-1.5">
                {items.map((item) => (
                  <a
                    key={item.id}
                    href={item.href}
                    onClick={() => {
                      soundFX.click();
                      setMobileOpen(false);
                    }}
                    className={`flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-medium border transition-colors ${
                      activePath === item.href
                        ? 'border-[#2563eb] bg-[#2563eb] text-white'
                        : 'border-white/10 light:border-zinc-900/10 bg-white/5 light:bg-zinc-900/5 text-zinc-100 light:text-zinc-900'
                    }`}
                  >
                    <span>{ICONS[item.icon]}</span>
                    <span>{item.label}</span>
                  </a>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-white/10 light:border-zinc-900/10 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={handleToggleMute}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-3 py-2 rounded-xl border border-white/15 light:border-zinc-900/15 text-xs ds-mono text-zinc-200 light:text-zinc-800 cursor-pointer"
                >
                  {isMuted ? <VolumeX className="w-3.5 h-3.5 text-red-400" /> : <Volume2 className="w-3.5 h-3.5 text-[#2563eb]" />}
                  <span>{isMuted ? 'Muted' : 'Audio On'}</span>
                </button>
                <button
                  type="button"
                  onClick={toggleTheme}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-3 py-2 rounded-xl border border-white/15 light:border-zinc-900/15 text-xs ds-mono text-zinc-200 light:text-zinc-800 cursor-pointer"
                >
                  {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                  <span>{theme === 'dark' ? 'Light' : 'Dark'}</span>
                </button>
              </div>
              <div className="flex flex-wrap gap-1 justify-center">
                {LANGUAGES.map((lang) => (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => {
                      setSelectedLangLabel(lang.code);
                      onLocaleChange(lang.native);
                      soundFX.click();
                    }}
                    className={`px-2.5 py-1 rounded-full text-[10px] ds-mono cursor-pointer ${
                      selectedLangLabel === lang.code
                        ? 'bg-[#2563eb] text-white'
                        : 'border border-white/10 light:border-zinc-900/10 text-zinc-400 light:text-zinc-600'
                    }`}
                  >
                    {lang.code}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
