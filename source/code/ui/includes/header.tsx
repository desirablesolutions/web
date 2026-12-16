import React, { useState, useEffect, useRef } from 'react';
import { useAudioStore } from '@/stores/audio';
import { useThemeStore } from '@/stores/theme';
import { useBannerStore } from '@/stores/banner';
import { useHolidayStore } from '@/stores/holiday';
import { Audio } from '@/services/Audio';
import { Volume2, VolumeX, Menu, Sun, Moon, ArrowRight, Search } from 'lucide-react';
import { useConf } from '@/hooks/useConf';
import { useNavLinks, type NavLink } from '@/hooks/useNavLinks';
import { useLocaleInit } from '@/hooks/useLocaleInit';
import { navIcon } from '@/ui/components/icons';
import { LanguageSwitcher } from '@/ui/components/language-switcher';
import { SearchModal } from '@/ui/components/search-modal';
import { ProfilePill } from '@/ui/includes/profile';
import { asset } from '@/utils/assets';
import { mergeClasses } from '@/utils/styles';
import {
  Globe,
  X,
  ChevronDown,
  Crown,
  BadgeCheck,
  GitBranch,
  LifeBuoy,
} from 'lucide-react';
import { i18n as i18nConf, profile as profileConf } from '@/configs/confs';
import { site } from '@/configs/confs';
import { useTelemetryStore } from '@/stores/telemetry';
import { useAccount } from '@/hooks/useAccount';
import { useAudioFeedback } from '@/hooks/useAudioFeedback';

/* ── Exported subcomponents, single-file, lowercase-isolate hygiene ───────── */

/**
 * ISACTIVEROUTE — conf-free route matcher for active nav styling.
 * Exact match for `/`; prefix match everywhere else (chapter pages inherit
 * their section's active state).
 */
export const isActiveRoute = (currentPath: string, href: string): boolean => {
  if (href === '/') return currentPath === '/';
  return currentPath === href || currentPath.startsWith(`${href}/`);
};

/**
 * HOLIDAYFOLIAGE — delicate holly & pine sprig perched in front of the brand
 * logo when Holiday Mode is enabled (pointer-events-none, theme-agnostic).
 */
const HolidayFoliage: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 44 26"
    aria-hidden="true"
    className={mergeClasses(
      'pointer-events-none absolute -bottom-1 -right-1.5 w-7 h-4 drop-shadow-[0_1px_3px_rgba(0,0,0,0.65)]',
      className,
    )}
  >
    {/* Left notched holly leaf */}
    <path
      d="M21 15 C16 11, 9 9, 3 13 C6 15, 5 18, 9 19 C13 20, 17 18, 21 15 Z"
      fill="#15803d"
      stroke="#4ade80"
      strokeWidth="0.7"
    />
    {/* Right pine/holly leaf */}
    <path
      d="M23 15 C28 11, 35 9, 41 13 C38 15, 39 18, 35 19 C31 20, 27 18, 23 15 Z"
      fill="#166534"
      stroke="#4ade80"
      strokeWidth="0.7"
    />
    {/* Center spruce sprout */}
    <path
      d="M22 14 C20 9, 20 5, 22 2 C24 5, 24 9, 22 14 Z"
      fill="#16a34a"
      stroke="#86efac"
      strokeWidth="0.6"
    />
    {/* Three glossy holly berries */}
    <circle cx="19.5" cy="15.5" r="2.7" fill="#dc2626" stroke="#fca5a5" strokeWidth="0.5" />
    <circle cx="24.5" cy="15.5" r="2.7" fill="#b91c1c" stroke="#fca5a5" strokeWidth="0.5" />
    <circle cx="22" cy="12.5" r="2.9" fill="#ef4444" stroke="#fecaca" strokeWidth="0.5" />
    {/* Tiny specular glint */}
    <circle cx="21.2" cy="11.7" r="0.8" fill="#fef2f2" opacity="0.9" />
  </svg>
);

/**
 * LOGOMARK — static triquetra svg (see `asset('logo')`), with the plugbar
 * glow reserved for hover so the resting state stays calm.
 */
export const LogoMark: React.FC<{
  src?: string;
  alt: string;
  className?: string;
  holiday?: boolean;
}> = ({ src = asset('logo'), alt, className = 'w-11 h-11 sm:w-13 sm:h-13', holiday = false }) => (
  <span className="relative inline-flex shrink-0 items-center justify-center">
    <img
      src={src}
      alt={alt}
      className={`${className} shrink-0 object-contain filter drop-shadow-[0_0_10px_rgba(56,189,248,0.55)] transition-all duration-300`}
    />
    {holiday && <HolidayFoliage />}
  </span>
);

/**
 * THEMESWITCH — paired sun/moon button (mobile & desktop share it).
 */
export const ThemeSwitch: React.FC<{
  onClick: () => void;
  light: boolean;
  labels: { toggle: string; toLight: string; toDark: string };
  className?: string;
}> = ({ onClick, light, labels, className = '' }) => (
  <button
    type="button"
    onClick={onClick}
    className={`p-2 sm:p-2.5 rounded-full border border-cyan-500/30 bg-slate-900/80 hover:bg-slate-800 hover:border-cyan-400 hover:scale-110 active:scale-95 transition-all shadow-xs cursor-pointer flex items-center justify-center min-w-[36px] min-h-[36px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${className}`}
    title={light ? labels.toDark : labels.toLight}
    aria-label={labels.toggle}
  >
    {light ? (
      <Moon className="w-4 h-4 text-sky-500 hover:-rotate-12 transition-transform" />
    ) : (
      <Sun className="w-4 h-4 text-amber-400 hover:rotate-45 transition-transform" />
    )}
  </button>
);

/**
 * NAVITEM — one header nav link: left icon from the route conf, future-vibe
 * hover (icon slide + glow, cyan wash, sweep underline that grows from left).
 * `active` marks the current route: persistent hairline underline, brighter
 * ink and a calm icon glow — subtle, clean, high-tech.
 */
export const NavItem: React.FC<{
  link: NavLink;
  onNavigate: (e: React.MouseEvent<HTMLAnchorElement>, href: string) => void;
  active?: boolean;
}> = ({ link, onNavigate, active = false }) => {
  const Icon = navIcon(link.icon);
  return (
    <a
      key={link.id}
      href={link.href}
      onClick={(e) => onNavigate(e, link.href)}
      className={`group relative flex items-center gap-2 px-2 py-1.5 min-h-[30px] min-w-0 rounded-md transition-colors whitespace-nowrap overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
        active ? 'text-cyan-100' : 'text-slate-300 hover:text-cyan-300'
      }`}
      title={link.label}
      aria-current={active ? 'page' : undefined}
    >
      {Icon && (
        <Icon
          className={`w-3.5 h-3.5 shrink-0 transition-all duration-300 group-hover:text-cyan-300 group-hover:drop-shadow-[0_0_6px_rgba(56,189,248,0.9)] group-hover:-translate-x-0.5 ${
            active
              ? 'text-cyan-300 drop-shadow-[0_0_6px_rgba(56,189,248,0.55)]'
              : 'text-cyan-400/70'
          }`}
        />
      )}
      {/* Label rides cleanly on desktop: full title renders without clipping */}
      <span
        className={`whitespace-nowrap transition-all duration-300 ease-out ${
          active ? 'opacity-100 font-semibold' : 'opacity-85 group-hover:opacity-100'
        }`}
      >
        {link.label}
      </span>
      {/* Future sweep: a light streak that enters from the left edge on hover */}
      <span
        aria-hidden="true"
        className="absolute inset-y-0 left-0 w-px bg-gradient-to-b from-transparent via-cyan-400/0 to-transparent scale-y-0 group-hover:via-cyan-400/60 group-hover:scale-y-100 transition-all duration-300"
      />
      <span
        aria-hidden="true"
        className={`absolute bottom-0 left-1.5 right-1.5 h-px bg-gradient-to-r from-cyan-400/70 via-sky-300/40 to-transparent origin-left transition-transform duration-300 ease-out ${
          active ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
        }`}
      />
      {/* Active positional beacon — a single calm node on the rail */}
      <span
        aria-hidden="true"
        className={`absolute -top-px left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-cyan-300 shadow-[0_0_8px_rgba(56,189,248,0.8)] transition-opacity duration-300 ${
          active ? 'opacity-100' : 'opacity-0 group-hover:opacity-40'
        }`}
      />
    </a>
  );
};

/**
 * MOBILESIDEBAR — canonical mobile/tablet navigation surface.
 *
 * Single source of truth for the mobile navigation surface:
 *  - Fixed plate at z-plate with pointer-events-auto so outside taps and clicks reliably close.
 *  - Locks body scroll while open, closes on Escape, on backdrop tap/click, and on outside touch.
 *  - Quick-action icon grid: support, fund, network, cart.
 */
const routeBadgeFor = (path: string | undefined): string => {
  const clean = (path ?? '/').replace(/^\/+|\/+$/g, '');
  if (!clean) return 'O.S';
  return clean.split('/')[0]!.toUpperCase();
};

export const MobileSidebar: React.FC<{
  id?: string;
  open: boolean;
  onClose: () => void;
  onOpenSearch?: () => void;
  secondaryLinks?: { label: string; href: string }[];
}> = ({ id, open, onClose, onOpenSearch, secondaryLinks: _secondaryLinks }) => {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const { locale, setLocale } = useTelemetryStore();
  const content = useConf('header');
  const i18nLabels = useConf('i18n');
  const navLinks = useNavLinks();
  const sidebarLinks = [...(content.sidebarLinks ?? [])].sort((a, b) =>
    a.label.localeCompare(b.label),
  );
  const holiday = useHolidayStore((s) => s.holiday);
  const { isMuted } = useAudioStore();
  const { account } = useAccount();
  const { playHover } = useAudioFeedback();
  const [accountOpen, setAccountOpen] = useState(false);

  const handleSidebarMute = () => {
    const nextMuted = Audio.getInstance().toggleMute();
    if (!nextMuted) Audio.getInstance().playButtonBoop();
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);

    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';

    closeButtonRef.current?.focus();

    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
    };
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent | TouchEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('touchstart', handleOutside, { passive: true });
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('touchstart', handleOutside);
    };
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    const panel = panelRef.current;
    if (!panel) return;
    const onFocusIn = (e: FocusEvent) => {
      if (!panel.contains(e.target as Node)) {
        closeButtonRef.current?.focus();
      }
    };
    document.addEventListener('focusin', onFocusIn);
    return () => document.removeEventListener('focusin', onFocusIn);
  }, [open]);

  if (!open) return null;

  return (
    <div
      id={id}
      className="fixed inset-0 z-plate xl:hidden pointer-events-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Site navigation"
    >
      {/* Scrim with explicit close trigger */}
      <button
        type="button"
        aria-label="Close navigation"
        onClick={onClose}
        className="absolute inset-0 w-full h-full bg-slate-950/80 backdrop-blur-md animate-[fadeInScrim_0.2s_ease-out] cursor-pointer"
      />

      {/* Panel — surface contract: the canvas stays black in both themes,
          the panel re-skins white frosted glass in light */}
      <div
        ref={panelRef}
        className="absolute top-0 right-0 h-full w-[min(22rem,88vw)] overflow-y-auto overflow-x-hidden
                   surface backdrop-blur-2xl border-l border-cyan-500/30
                   shadow-[-16px_0_60px_rgba(0,0,0,0.7)]
                   flex flex-col z-10
                   animate-[slideInRight_0.28s_cubic-bezier(0.22,1,0.36,1)]"
      >
        {/* ── Brand lockup & close ─────────────────── */}
        <div className="flex items-center justify-between gap-3 px-5 h-16 shrink-0 border-b border-slate-800/80">
          <a
            href="/"
            onClick={onClose}
            className="flex items-center gap-3 min-w-0 group"
            title={site.name}
          >
            <LogoMark alt="LOGOS Sacred Geometry Triquetra" className="w-11 h-11" holiday={holiday} />
            <span className="flex flex-col min-w-0">
              <span className="font-['Cinzel',serif] font-black text-base tracking-wider text-slate-100 flex items-center gap-1.5 truncate-token">
                LOGOS
                <span className="text-cyan-400 text-[10px] px-1 py-0.5 rounded-sm bg-cyan-950/80 border border-cyan-500/30">
                  {content.brand.badge}
                </span>
              </span>
              <span className="font-mono text-[9px] tracking-widest text-slate-400 uppercase truncate-token">
                {content.status.subTitle}
              </span>
            </span>
          </a>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close navigation"
            className="shrink-0 p-2.5 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 hover:text-cyan-300 hover:border-cyan-400 transition-colors cursor-pointer min-w-[40px] min-h-[40px] flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* ── Scrollable Icon Links Container (Primary + Potent Sidebar Links) ── */}
        <nav
          className="flex flex-col px-3 py-3 gap-0.5 max-h-[42vh] overflow-y-auto overscroll-contain sidebar-scroll shrink-0 border-b border-slate-800/60"
          aria-label="Primary"
        >
          {navLinks.map((link) => {
            const Icon = navIcon(link.icon);
            const active = isActiveRoute(
              typeof window !== 'undefined' ? window.location.pathname : '',
              link.href,
            );
            return (
              <a
                key={link.href}
                href={link.href}
                onClick={onClose}
                className={`group flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-sm font-mono whitespace-nowrap transition-colors ${
                  active
                    ? 'text-cyan-100 bg-slate-900/70'
                    : 'text-slate-300 hover:text-cyan-300 hover:bg-slate-900/70'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0 truncate-token">
                  {Icon && (
                    <Icon
                      className={`w-4 h-4 shrink-0 transition-all duration-300 group-hover:text-cyan-300 group-hover:-translate-x-0.5 group-hover:drop-shadow-[0_0_6px_rgba(56,189,248,0.9)] ${
                        active ? 'text-cyan-300 drop-shadow-[0_0_6px_rgba(56,189,248,0.55)]' : 'text-cyan-400/70'
                      }`}
                    />
                  )}
                  {link.label}
                </span>
                <span className={`flex items-center gap-1.5 shrink-0 text-[10px] transition-colors ${
                  active ? 'text-cyan-400' : 'text-slate-500 group-hover:text-cyan-400'
                }`}>
                  {active && (
                    <span aria-hidden="true" className="w-1 h-1 rounded-full bg-cyan-300 shadow-[0_0_8px_rgba(56,189,248,0.8)]" />
                  )}
                  <ArrowRight className="w-3 h-3" />
                </span>
              </a>
            );
          })}

          {sidebarLinks.map((link) => {
            const Icon = navIcon(link.icon);
            const active = isActiveRoute(
              typeof window !== 'undefined' ? window.location.pathname : '',
              link.href,
            );
            return (
              <a
                key={link.href}
                href={link.href}
                onClick={onClose}
                className={`group flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-sm font-mono whitespace-nowrap transition-colors ${
                  active
                    ? 'text-yellow-200 bg-slate-900/70'
                    : 'text-slate-300 hover:text-yellow-300 hover:bg-slate-900/70'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0 truncate-token">
                  {Icon && (
                    <Icon
                      className={`w-4 h-4 shrink-0 transition-all duration-300 group-hover:text-yellow-300 group-hover:-translate-x-0.5 ${
                        active ? 'text-yellow-300' : 'text-yellow-400'
                      }`}
                    />
                  )}
                  {link.label}
                </span>
                <ArrowRight className="w-3 h-3 text-slate-500 group-hover:text-yellow-400 shrink-0" />
              </a>
            );
          })}
        </nav>

        {/* ── Language & Internationalization ────── */}
        <div className="px-5 py-4">
          <div className="flex items-center justify-between gap-3">
            <span className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5 text-cyan-400" />
              {i18nLabels.menuTitle}
            </span>
            <div className="flex flex-wrap justify-end gap-1">
              {i18nConf.languages.map((l) => (
                <button
                  key={l.code}
                  type="button"
                  onClick={() => setLocale(l.code)}
                  className={`px-2.5 py-1 rounded-md text-[10px] font-mono cursor-pointer transition-colors whitespace-nowrap ${
                    locale === l.code
                      ? 'bg-cyan-400 text-slate-950 font-bold'
                      : 'surface border border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {l.code.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* ── Account Accordion Container (folds up like tabs do, matching Collections style) ────── */}
        <div className="px-5 pb-3">
          <div className="rounded-2xl border border-slate-800/80 surface overflow-hidden transition-all duration-300">
            {/* Accordion Tab Header */}
            <button
              type="button"
              onClick={() => {
                setAccountOpen(!accountOpen);
                playHover();
              }}
              className="w-full h-11 px-3.5 flex items-center justify-between text-[10px] uppercase tracking-widest text-slate-400 font-semibold hover:text-cyan-300 hover:bg-cyan-500/10 transition-colors cursor-pointer group"
              aria-expanded={accountOpen}
              aria-controls="mobile-account-actions"
            >
              <span className="flex items-center gap-2 min-w-0">
                <span className="relative flex shrink-0">
                  <span className="flex w-6 h-6 rounded-full bg-gradient-to-br from-cyan-500/30 via-sky-500/20 to-emerald-500/25 border border-cyan-400/50 items-center justify-center font-mono text-[10px] font-bold text-cyan-200">
                    {account.name.slice(0, 1).toUpperCase()}
                  </span>
                  <span
                    className={`absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full border border-slate-950 ${
                      account.online ? 'bg-emerald-400 animate-pulse' : 'bg-slate-500'
                    }`}
                  />
                </span>
                <span className="font-mono text-xs font-bold text-slate-200 group-hover:text-cyan-200 truncate-token">
                  {account.name}
                </span>
              </span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-slate-500 group-hover:text-cyan-400 shrink-0 transition-transform duration-300 ease-in-out ${
                  accountOpen ? 'rotate-180 text-cyan-400' : ''
                }`}
              />
            </button>

            {/* Collapsible Accordion Body */}
            <div
              id="mobile-account-actions"
              className={`transition-all duration-300 ease-in-out overflow-hidden ${
                accountOpen ? 'max-h-72 opacity-100 p-2.5 pt-0' : 'max-h-0 opacity-0 pointer-events-none'
              }`}
            >
              <div className="pt-2 border-t border-slate-800/60 flex flex-col gap-1">
                {/* User handle badge row */}
                <div className="flex items-center justify-between px-2.5 py-1.5 rounded-lg surface border border-slate-800/60 text-[11px] font-mono">
                  <span className="text-slate-400">{account.handle}</span>
                  <span className="text-[10px] text-emerald-400 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    {account.statusLabel}
                  </span>
                </div>

                {/* Plan Row */}
                <div className="flex items-center justify-between px-2.5 py-2 rounded-xl text-xs font-mono text-slate-300 hover:text-cyan-200 hover:bg-cyan-500/10 transition-colors">
                  <span className="flex items-center gap-2 text-slate-400">
                    <Crown className="w-3.5 h-3.5 text-amber-400" />
                    {profileConf.labels.plan}
                  </span>
                  <span className="font-semibold text-slate-200">{account.plan}</span>
                </div>

                {/* Member Status Row */}
                <div className="flex items-center justify-between px-2.5 py-2 rounded-xl text-xs font-mono text-slate-300 hover:text-cyan-200 hover:bg-cyan-500/10 transition-colors">
                  <span className="flex items-center gap-2 text-slate-400">
                    <BadgeCheck className="w-3.5 h-3.5 text-cyan-400" />
                    {profileConf.labels.memberStatus}
                  </span>
                  <span className="text-cyan-300">{account.statusLabel}</span>
                </div>

                {/* Kernel Version Row */}
                <div className="flex items-center justify-between px-2.5 py-2 rounded-xl text-xs font-mono text-slate-300 hover:text-cyan-200 hover:bg-cyan-500/10 transition-colors">
                  <span className="flex items-center gap-2 text-slate-400">
                    <GitBranch className="w-3.5 h-3.5 text-purple-400" />
                    {profileConf.labels.version}
                  </span>
                  <span className="text-slate-400">{account.version}</span>
                </div>

                {/* Help & Support Action Row */}
                <a
                  href={profileConf.menu.helpHref}
                  onClick={onClose}
                  className="flex items-center justify-between px-2.5 py-2 rounded-xl text-xs font-mono text-slate-300 hover:text-cyan-200 hover:bg-cyan-950/40 transition-colors border border-transparent hover:border-cyan-500/30"
                >
                  <span className="flex items-center gap-2 text-slate-400">
                    <LifeBuoy className="w-3.5 h-3.5 text-rose-400" />
                    {profileConf.labels.help}
                  </span>
                  <span className="text-cyan-400 text-[11px] flex items-center gap-1">
                    open <ArrowRight className="w-3 h-3" />
                  </span>
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* ── Quick Search & Audio Mute (Mobile Sidebar) ───────────────────── */}
        <div className="px-5 pb-3 space-y-2">
          {onOpenSearch && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenSearch();
              }}
              className="w-full flex items-center justify-between gap-2 px-4 py-2.5 rounded-2xl surface border border-cyan-500/40 text-cyan-300 font-mono text-xs hover:bg-cyan-500/10 transition-colors cursor-pointer"
            >
              <span className="inline-flex items-center gap-2">
                <Search className="w-4 h-4" />
                <span>Search...</span>
              </span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}

          <button
            type="button"
            data-no-click-sfx="true"
            onClick={handleSidebarMute}
            aria-label={isMuted ? content.labels.audioUnmute : content.labels.audioMute}
            className={`w-full flex items-center gap-2 px-4 py-2.5 rounded-2xl surface border font-mono text-xs transition-colors cursor-pointer ${
              !isMuted
                ? 'border-cyan-500/40 text-cyan-300 hover:bg-cyan-500/10'
                : 'border-slate-700/80 text-slate-400 hover:text-slate-200 hover:border-cyan-500/40'
            }`}
          >
            {!isMuted ? (
              <Volume2 className="w-4 h-4 shrink-0" />
            ) : (
              <VolumeX className="w-4 h-4 shrink-0" />
            )}
            <span>{!isMuted ? 'Mute' : 'Unmute'}</span>
          </button>
        </div>

        {/* ── Socials Icon List ───────────────────────────────────────── */}
        <div className="px-5 pb-3">
          <div className="rounded-2xl border border-slate-800/80 surface px-3.5 py-3">
            <div className="text-[10px] font-mono uppercase tracking-widest text-slate-400 font-semibold mb-2.5">
              Socials
            </div>
            <div
              id="actionbars:sidebar"
              data-actionbar="sidebar"
              className="grid grid-cols-5 gap-2"
            >
              {[
                {
                  name: 'GitHub',
                  href: 'https://github.com/logos-os',
                  path: 'M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z',
                },
                {
                  name: 'X (Twitter)',
                  href: 'https://x.com/logos_os',
                  path: 'M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z',
                },
                {
                  name: 'YouTube',
                  href: 'https://youtube.com/@logos-os',
                  path: 'M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z',
                },
                {
                  name: 'Discord',
                  href: 'https://discord.gg/logos-os',
                  path: 'M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994.021-.041.001-.09-.041-.106a13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028z',
                },
                {
                  name: 'LinkedIn',
                  href: 'https://linkedin.com/company/logos-os',
                  path: 'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z',
                },
              ].map((social) => (
                <a
                  key={social.name}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={onClose}
                  title={social.name}
                  aria-label={social.name}
                  className="aspect-square rounded-xl surface border border-slate-700/70 hover:border-cyan-400/60 text-slate-300 hover:text-cyan-300 hover:scale-105 active:scale-95 transition-all flex items-center justify-center"
                >
                  <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4" aria-hidden="true">
                    <path d={social.path} />
                  </svg>
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="flex-1" />

        {/* ── Status footer ──────────────────────── */}
        <div className="px-5 py-4 border-t border-slate-800/80 backdrop-blur-2xl bg-slate-950/40 light:bg-white/40 shrink-0">
          <div className="flex items-center gap-2 font-mono text-[10px] text-slate-400 whitespace-nowrap">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse shrink-0" />
            <span className="truncate-token">{content.status.statusText}</span>
            <span className="text-slate-600">|</span>
            <span className="text-cyan-400 shrink-0">{content.status.versionText}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ── Main view ────────────────────────────────────────────────────────────── */

export interface HeaderProps {
  logoSrc?: string;
  route?: string;
}

/**
 * HEADER — floating pill nav composed from conf objects:
 *  - `header.edn` styles/copy, `routes.edn` nav rows (labels + icons).
 *  - Logo is the STATIC svg mark; the glow only intensifies on hover.
 */
export const Header: React.FC<HeaderProps> = ({ logoSrc, route = '/' }) => {
  const content = useConf('header');
  const navLinks = useNavLinks();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [currentPath, setCurrentPath] = useState(route);
  useLocaleInit();

  const { isMuted } = useAudioStore();
  const { theme, toggleTheme, hydrateTheme } = useThemeStore();
  const { isBannerVisible } = useBannerStore();
  const { holiday, hydrateHoliday } = useHolidayStore();

  // Adopt persisted theme & holiday mode once
  useEffect(() => {
    hydrateTheme();
    hydrateHoliday();
  }, [hydrateTheme, hydrateHoliday]);

  // Sync only if client pathname differs from SSR route prop (prevents hydration flash)
  useEffect(() => {
    const pathname = window.location.pathname;
    if (pathname && pathname !== currentPath) {
      setCurrentPath(pathname);
    }
  }, [currentPath]);

  // The audio store is a MIRROR of the controller's mute state — the navbar
  // mute button is the only control that changes master mute itself.
  useEffect(() => {
    return Audio.getInstance().onMuteChange((muted: boolean) => {
      useAudioStore.getState().setMuted(muted);
    });
  }, []);

  const handleAudioClick = () => {
    const nextMuted = Audio.getInstance().toggleMute();
    if (!nextMuted) Audio.getInstance().playButtonBoop();
  };

  const handleThemeToggle = () => {
    Audio.getInstance().playChirp();
    toggleTheme();
  };

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    Audio.getInstance().playTick();
    setSidebarOpen(false);
    if (href.startsWith('#')) {
      e.preventDefault();
      const lenis = (window as any).__lenis;
      if (lenis) {
        lenis.scrollTo(href, { offset: -60, duration: 1.4 });
      } else {
        const el = document.querySelector(href);
        el?.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  return (
    <header
      id="global-site-header"
      className={mergeClasses(
        'sticky z-header inset-x-0 flex justify-center pointer-events-none',
        content.styles.outerWrapper,
        content.styles.outer,
        isBannerVisible ? 'top-12 sm:top-15' : 'top-1.5 sm:top-3',
      )}
    >
      <div className="w-full max-w-[98vw] 2xl:max-w-[1520px] flex flex-col items-center">
        {/* Main Floating Pillbar */}
        <div
          className={mergeClasses(
            'pointer-events-auto w-full xl:w-fit xl:max-w-[98vw] relative pl-3 pr-3 sm:pl-5 sm:pr-5 flex items-center justify-between gap-2 sm:gap-3.5',
            content.styles.innerPill,
            content.styles.inner,
            content.styles.pillHeight,
          )}
        >
          {/* MOBILE ONLY: Light/Dark Mode Toggle on Far Left */}
          <ThemeSwitch
            light={theme !== 'dark'}
            onClick={handleThemeToggle}
            labels={{
              toggle: content.labels.themeToggle,
              toLight: content.labels.themeToLight,
              toDark: content.labels.themeToDark,
            }}
            className="sm:hidden"
          />

          {/* BRAND LOCKUP: Dead Center on Mobile, Left-Aligned on Desktop — static mark */}
          <a
            href="/"
            className="absolute left-1/2 -translate-x-1/2 sm:static sm:translate-x-0 flex items-center gap-2.5 sm:gap-3 group shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded-2xl z-10"
            title={content.brand.title}
            aria-label={content.brand.homeLabel}
          >
            <span className="relative inline-flex shrink-0 items-center justify-center">
              <img
                src={logoSrc ?? asset('logo')}
                alt={content.brand.logoAlt}
                className="w-11 h-11 sm:w-13 sm:h-13 shrink-0 object-contain filter drop-shadow-[0_0_12px_rgba(56,189,248,0.75)] group-hover:drop-shadow-[0_0_20px_rgba(56,189,248,0.95)] group-hover:scale-110 group-hover:rotate-6 active:scale-95 transition-all duration-300"
              />
              {holiday && <HolidayFoliage className="-bottom-0.5 -right-1.5 w-8 h-5" />}
            </span>

            <div className="hidden sm:flex items-center gap-2 text-left">
              <span className="font-['Cinzel',serif] font-black text-sm sm:text-base tracking-wider text-slate-100 uppercase leading-none group-hover:text-cyan-300 transition-colors">
                {content.brand.name}
              </span>
              <span className="text-cyan-400 text-[10px] px-1.5 py-0.5 rounded-sm bg-cyan-950/80 border border-cyan-500/30 uppercase font-mono">
                {routeBadgeFor(currentPath)}
              </span>
            </div>
          </a>

          {/* Desktop Navigation Links (Centered, alphabetically sorted; excludes architecture & manifesto for compactness) */}
          <nav className="hidden xl:flex min-w-0 items-center gap-4 text-xs font-mono tracking-wider">
            {navLinks
              .filter((link) => link.id !== 'architecture' && link.id !== 'manifesto')
              .map((link) => (
                <NavItem
                  key={link.id}
                  link={link}
                  onNavigate={handleNavClick}
                  active={isActiveRoute(currentPath, link.href)}
                />
              ))}
          </nav>

          {/* MOBILE ONLY: Burger Toggle on Far Right */}
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="sm:hidden p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-cyan-400 hover:border-cyan-500/40 transition-colors cursor-pointer shrink-0 z-20"
            aria-label={content.labels.openMenu}
            aria-expanded={sidebarOpen}
            aria-controls="mobile-sidebar"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* DESKTOP RIGHT ACTIONS */}
          <div className="hidden sm:flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <LanguageSwitcher className="relative hidden md:block" />

            {/* Profile sign-in pill (conf-driven archetype member) */}
            <ProfilePill className="hidden md:block" />

            {/* Desktop Theme Mode Toggle (Light / Dark) */}
            <ThemeSwitch
              light={theme !== 'dark'}
              onClick={handleThemeToggle}
              labels={{
                toggle: content.labels.themeToggle,
                toLight: content.labels.themeToLight,
                toDark: content.labels.themeToDark,
              }}
            />

            {/* Desktop Search Button (beside Mute) */}
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="hidden sm:flex p-2 sm:p-2.5 rounded-full border border-slate-700 bg-slate-900 text-slate-300 hover:text-cyan-300 hover:border-cyan-500/50 transition-all cursor-pointer min-w-[36px] min-h-[36px] hover:scale-110 active:scale-95 items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
              title="Search routes, sectors, world & actions"
              aria-label="Search LOGOS-OS"
            >
              <Search className="w-4 h-4" />
            </button>

            {/* Master Audio Mute Button (controls UI SFX + scroll song; no drone) */}
            <button
              type="button"
              data-no-click-sfx="true"
              onClick={handleAudioClick}
              className={`hidden sm:flex p-2 sm:p-2.5 rounded-full border transition-all cursor-pointer min-w-[36px] min-h-[36px] hover:scale-110 active:scale-95 items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                !isMuted
                  ? 'bg-cyan-950/80 border-cyan-400 text-cyan-300'
                  : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-slate-200 hover:border-cyan-500/50'
              }`}
              title={isMuted ? content.labels.audioUnmute : content.labels.audioMute}
              aria-label={content.labels.audioToggle}
            >
              {!isMuted ? (
                <Volume2 className="w-4 h-4" />
              ) : (
                <VolumeX className="w-4 h-4" />
              )}
            </button>

            {/* Live App Link */}
            <a
              href={content.app.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative hidden sm:flex px-3.5 py-1.5 rounded-full text-xs font-mono font-bold tracking-wider bg-gradient-to-r from-cyan-400 via-sky-300 to-emerald-400 hover:from-cyan-300 hover:to-emerald-300 hover:scale-105 active:scale-95 text-slate-950 shadow-[0_0_15px_rgba(56,189,248,0.35)] transition-all items-center gap-1.5 overflow-hidden cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
              title={content.app.title}
            >
              <img
                src={asset('logo')}
                alt=""
                aria-hidden="true"
                className="w-3.5 h-3.5 object-contain filter drop-shadow group-hover:rotate-12 transition-transform duration-300"
              />
              <span>{content.app.label}</span>
            </a>

            {/* Tablet/Medium Screen sidebar toggle (xl:hidden) */}
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="xl:hidden p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-cyan-400 hover:border-cyan-500/40 transition-colors cursor-pointer"
              aria-label={content.labels.openMenu}
              aria-expanded={sidebarOpen}
              aria-controls="mobile-sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Canonical mobile sidebar */}
      <MobileSidebar
        id="mobile-sidebar"
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onOpenSearch={() => setSearchOpen(true)}
        secondaryLinks={content.secondaryLinks}
      />
      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </header>
  );
};

export default Header;
