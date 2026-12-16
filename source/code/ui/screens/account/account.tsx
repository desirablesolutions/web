import React, { useEffect, useState } from 'react';
import { confSurface } from '@/configs/surface';
import { appMeta } from '@/configs/loader';
import { profile as profileConf } from '@/configs/confs';
import { routeList } from '@/routes';
import { useAccount } from '@/hooks/useAccount';
import { useTelemetryStore, type CurrencyCode } from '@/stores/telemetry';
import { useThemeStore } from '@/stores/theme';
import { useAudioStore } from '@/stores/audio';
import { useCartStore } from '@/stores/cart';
import { asset } from '@/utils/assets';
import {
  Activity,
  ArrowRight,
  BadgeCheck,
  Check,
  CheckCircle2,
  Copy,
  Crown,
  ExternalLink,
  GitBranch,
  Handshake,
  LayoutDashboard,
  LifeBuoy,
  Minus,
  Moon,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Sun,
  Trash2,
  Volume2,
  VolumeX,
} from 'lucide-react';

type AccountTabId = 'overview' | 'cart' | 'plan' | 'status' | 'version' | 'help';

interface AccountConfProps {
  badge: string;
  titleLead: string;
  titleAccent: string;
  subtitle: string;
  tabs: { id: AccountTabId; label: string; href: string }[];
  planDetails: {
    headline: string;
    description: string;
    entitlements: string[];
    ctaLabel: string;
    ctaHref: string;
  };
  statusDetails: {
    headline: string;
    description: string;
    metrics: { label: string; value: string }[];
  };
  versionDetails: {
    headline: string;
    description: string;
    runtime: string;
    changelogHref: string;
  };
  helpDetails: {
    headline: string;
    description: string;
    links: { label: string; href: string }[];
  };
}

const accountView = confSurface.resolveView<AccountConfProps>('account');

const SAMPLE_CONTRACTS = [
  {
    id: 'cod-01',
    title: 'Haiti Offline Mesh Relay',
    role: 'Patron & Verification Peer',
    status: 'ACTIVE',
    surplus: '+18% local resilience',
    href: '/world',
  },
  {
    id: 'cod-02',
    title: 'Open-Audit Kernel Commons',
    role: 'Citizen Micro-Union',
    status: 'VERIFIED',
    surplus: '0% rent extraction',
    href: '/economy',
  },
  {
    id: 'cod-03',
    title: 'Architect Preservation Covenant',
    role: 'Founding Supporter',
    status: 'LIVE',
    surplus: 'Direct life preservation',
    href: '/manifesto',
  },
];

function tabFromPath(pathname: string): AccountTabId {
  const clean = pathname.replace(/\/+$/, '');
  if (clean.endsWith('/account/cart')) return 'cart';
  if (clean.endsWith('/account/plan')) return 'plan';
  if (clean.endsWith('/account/status')) return 'status';
  if (clean.endsWith('/account/version')) return 'version';
  if (clean.endsWith('/account/help')) return 'help';
  return 'overview';
}

export const AccountDashboardView: React.FC = () => {
  const content = accountView.props;
  const { account } = useAccount();
  const { telemetry, locale, currency, setCurrency, formatAmount } = useTelemetryStore();
  const { theme, toggleTheme } = useThemeStore();
  const { isAudioActive, isMuted } = useAudioStore();
  const { items: cartItems, updateQty, removeItem, clear: clearCart } = useCartStore();
  const cartCount = cartItems.reduce((s, c) => s + c.qty, 0);
  const cartTotal = cartItems.reduce((s, c) => s + c.price * c.qty, 0);
  const [copiedHash, setCopiedHash] = useState(false);
  const [activeTab, setActiveTab] = useState<AccountTabId>(() =>
    typeof window !== 'undefined' ? tabFromPath(window.location.pathname) : 'overview',
  );

  useEffect(() => {
    const syncTab = () => setActiveTab(tabFromPath(window.location.pathname));
    syncTab();
    window.addEventListener('popstate', syncTab);
    return () => window.removeEventListener('popstate', syncTab);
  }, []);

  const navigateTab = (id: AccountTabId, href: string) => {
    setActiveTab(id);
    if (typeof window !== 'undefined' && window.location.pathname !== href) {
      window.history.pushState({}, '', href);
    }
  };

  const progressPct = Math.min(
    100,
    Math.round((telemetry.amountRaised / Math.max(1, telemetry.goalAmount)) * 100),
  );

  const copyHash = () => {
    navigator.clipboard?.writeText(appMeta.hash).catch(() => {});
    setCopiedHash(true);
    setTimeout(() => setCopiedHash(false), 1800);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pb-24">
      {/* Masthead */}
      <header className="text-center pt-6 sm:pt-10 pb-8">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyan-950/80 surface light:bg-cyan-50/90 border border-cyan-500/40 text-cyan-300 font-mono text-xs uppercase tracking-widest mb-5 shadow-[0_0_15px_rgba(56,189,248,0.2)]">
          <img
            src={asset('logo')}
            alt=""
            className="w-3.5 h-3.5 object-contain filter drop-shadow-[0_0_4px_rgba(56,189,248,0.9)]"
          />
          <span>{content.badge}</span>
        </div>

        <h1 className="font-['Cinzel',serif] text-4xl sm:text-5xl font-black tracking-tight text-slate-100 uppercase">
          {content.titleLead}{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-sky-200 to-amber-300">
            {content.titleAccent}
          </span>
        </h1>

        <p className="mt-3 text-sm sm:text-base font-mono text-slate-300 max-w-2xl mx-auto">
          {content.subtitle}
        </p>
      </header>

      {/* Sovereign Identity & Quick Environment Strip */}
      <div id="identity" className="mb-6 p-5 sm:p-6 rounded-3xl surface border border-cyan-500/30 backdrop-blur-xl flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-cyan-500/30 via-sky-500/20 to-emerald-500/25 border border-cyan-400/50 flex items-center justify-center font-mono text-lg font-bold text-cyan-200">
            {account.name.slice(0, 1).toUpperCase()}
          </div>
          <div>
            <div className="font-['Cinzel',serif] text-lg font-bold text-slate-100 flex flex-wrap items-center gap-2">
              <span>{account.name}</span>
              <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-cyan-950/80 border border-cyan-500/40 text-cyan-300 uppercase">
                {account.tier}
              </span>
            </div>
            <div className="text-xs font-mono text-slate-400">
              {account.handle} · {account.plan} · {locale.toUpperCase()}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-950/60 border border-emerald-500/35 font-mono text-[11px] text-emerald-300">
            <span className={`w-2 h-2 rounded-full ${account.online ? 'bg-emerald-400 animate-pulse' : 'bg-slate-500'}`} />
            {account.statusLabel}
          </span>
          <button
            type="button"
            onClick={toggleTheme}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full surface border border-slate-700/80 hover:border-cyan-400/50 font-mono text-[11px] text-slate-200 cursor-pointer transition-colors"
            title="Toggle light/dark theme"
          >
            {theme === 'dark' ? <Moon className="w-3.5 h-3.5 text-cyan-300" /> : <Sun className="w-3.5 h-3.5 text-amber-400" />}
            <span>{theme.toUpperCase()}</span>
          </button>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full surface border border-slate-700/80 font-mono text-[11px] text-slate-300">
            {isAudioActive && !isMuted ? (
              <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
            ) : (
              <VolumeX className="w-3.5 h-3.5 text-slate-500" />
            )}
            <span>{isAudioActive && !isMuted ? 'AUDIO ON' : 'MUTED'}</span>
          </span>
        </div>
      </div>

      {/* Executive & Citizen KPI Strip */}
      <div id="telemetry" className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 mb-7">
        <div className="p-4 rounded-2xl surface border border-slate-800/80">
          <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-widest text-slate-400">
            <span>Preservation Fund</span>
            <Activity className="w-3.5 h-3.5 text-cyan-400" />
          </div>
          <div className="mt-1.5 font-mono text-lg sm:text-xl font-bold text-cyan-300">
            {formatAmount(telemetry.amountRaised)}
          </div>
          <div className="mt-1 text-[11px] font-mono text-slate-400">
            {progressPct}% of {formatAmount(telemetry.goalAmount)} ({telemetry.donorCount} patrons)
          </div>
        </div>

        <div className="p-4 rounded-2xl surface border border-slate-800/80">
          <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-widest text-slate-400">
            <span>Contracts of Desire</span>
            <Handshake className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="mt-1.5 font-mono text-lg sm:text-xl font-bold text-emerald-300">
            {SAMPLE_CONTRACTS.length} Active
          </div>
          <div className="mt-1 text-[11px] font-mono text-slate-400">
            0% rent · Open-audit commons
          </div>
        </div>

        <div className="p-4 rounded-2xl surface border border-slate-800/80">
          <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-widest text-slate-400">
            <span>Sovereign Trust</span>
            <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
          </div>
          <div className="mt-1.5 font-mono text-lg sm:text-xl font-bold text-amber-300">
            960 XP
          </div>
          <div className="mt-1 text-[11px] font-mono text-slate-400">
            {routeList.length} verified routes
          </div>
        </div>

        <div className="p-4 rounded-2xl surface border border-slate-800/80">
          <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-widest text-slate-400">
            <span>Kernel Build</span>
            <GitBranch className="w-3.5 h-3.5 text-purple-400" />
          </div>
          <div className="mt-1.5 font-mono text-lg sm:text-xl font-bold text-purple-300">
            {profileConf.version}
          </div>
          <button
            type="button"
            onClick={copyHash}
            className="mt-1 inline-flex items-center gap-1 text-[11px] font-mono text-slate-400 hover:text-cyan-300 cursor-pointer"
          >
            <span>sha256:{appMeta.hash.slice(0, 8)}</span>
            {copiedHash ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
          </button>
        </div>
      </div>

      {/* Subroute Floating Glass Nav */}
      <nav aria-label="Account sections" className="aa-sticky-filter sticky top-28 sm:top-36 z-30 mb-8">
        <div className="aa-filterbar px-3 py-2.5 rounded-3xl sm:rounded-full surface backdrop-blur-2xl border border-cyan-500/30 shadow-[0_12px_36px_rgba(0,0,0,0.4)] flex flex-wrap items-center justify-center gap-1.5">
          {content.tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <a
                key={tab.id}
                href={tab.href}
                onClick={(e) => {
                  e.preventDefault();
                  navigateTab(tab.id, tab.href);
                }}
                aria-current={isActive ? 'page' : undefined}
                className={`px-4 py-1.5 rounded-full font-mono text-[11px] uppercase tracking-wider transition-all ${
                  isActive
                    ? 'bg-cyan-400 text-slate-950 font-bold shadow-[0_0_16px_rgba(56,189,248,0.35)]'
                    : 'text-slate-300 hover:text-cyan-300 hover:bg-slate-800/60'
                }`}
              >
                {tab.label}
              </a>
            );
          })}
        </div>
      </nav>

      {/* Active Subroute View */}
      <div id="workspace">
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Active Mutual-Support Contracts Panel */}
          <section className="p-6 rounded-3xl surface border border-cyan-500/25 backdrop-blur-xl">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <h2 className="font-['Cinzel',serif] text-xl font-bold text-slate-100">
                  Active Contracts of Desire
                </h2>
                <p className="text-xs font-mono text-slate-400">
                  Voluntary mutual-support micro-unions anchored to verifiable public telemetry.
                </p>
              </div>
              <div className="flex items-center gap-1 font-mono text-[10px]">
                {(['USD', 'EUR', 'GBP'] as CurrencyCode[]).map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCurrency(c)}
                    className={`px-2.5 py-1 rounded-full border cursor-pointer transition-colors ${
                      currency === c
                        ? 'bg-cyan-400 text-slate-950 border-cyan-400 font-bold'
                        : 'border-slate-700 text-slate-400 hover:text-cyan-300'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
              {SAMPLE_CONTRACTS.map((c) => (
                <a
                  key={c.id}
                  href={c.href}
                  className="group p-4 rounded-2xl bg-slate-950/60 border border-slate-800 hover:border-cyan-400/50 transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="font-mono text-[10px] px-2 py-0.5 rounded-full bg-emerald-950/70 border border-emerald-500/35 text-emerald-300">
                        {c.status}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-cyan-300 transition-colors" />
                    </div>
                    <div className="font-semibold text-sm text-slate-100 group-hover:text-cyan-200 transition-colors">
                      {c.title}
                    </div>
                    <div className="mt-1 text-xs font-mono text-slate-400">{c.role}</div>
                  </div>
                  <div className="mt-3 pt-2.5 border-t border-slate-800/80 font-mono text-[11px] text-cyan-300">
                    {c.surplus}
                  </div>
                </a>
              ))}
            </div>
          </section>

          {/* 4 Sub-section Navigation Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {[
              { icon: Crown, title: 'Plan & Patronage', desc: `${account.plan} (${account.tier})`, href: '/account/plan', id: 'plan' as const },
              { icon: BadgeCheck, title: 'Member Status & Telemetry', desc: `${account.statusLabel} · 960 Trust XP`, href: '/account/status', id: 'status' as const },
              { icon: GitBranch, title: 'Kernel Version & Provenance', desc: `${profileConf.version} · sha256:${appMeta.hash.slice(0, 10)}`, href: '/account/version', id: 'version' as const },
              { icon: LifeBuoy, title: 'Help & Support', desc: 'Manifesto, updates, architecture & GitHub', href: '/account/help', id: 'help' as const },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <a
                  key={card.id}
                  href={card.href}
                  onClick={(e) => {
                    e.preventDefault();
                    navigateTab(card.id, card.href);
                  }}
                  className="group p-6 rounded-3xl surface border border-slate-700/70 hover:border-cyan-500/50 backdrop-blur-xl transition-all hover:-translate-y-1 flex flex-col justify-between"
                >
                  <div>
                    <div className="w-10 h-10 rounded-2xl bg-cyan-950/70 border border-cyan-500/30 flex items-center justify-center mb-4">
                      <Icon className="w-5 h-5 text-cyan-400" />
                    </div>
                    <h2 className="font-['Cinzel',serif] text-xl font-bold text-slate-100 group-hover:text-cyan-300 transition-colors">
                      {card.title}
                    </h2>
                    <p className="mt-1.5 text-xs font-mono text-slate-400">{card.desc}</p>
                  </div>
                  <div className="mt-5 inline-flex items-center gap-1.5 text-xs font-mono text-cyan-400">
                    <span>Open</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </div>
                </a>
              );
            })}
          </div>
        </div>
      )}

      {activeTab === 'plan' && (
        <div className="p-7 rounded-3xl surface border border-cyan-500/30 backdrop-blur-xl">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
            <div className="flex items-center gap-2 text-xs font-mono text-cyan-400 uppercase tracking-widest">
              <Crown className="w-4 h-4" />
              <span>{account.plan}</span>
            </div>
            <div className="flex items-center gap-1 font-mono text-[10px]">
              {(['USD', 'EUR', 'GBP'] as CurrencyCode[]).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCurrency(c)}
                  className={`px-2.5 py-1 rounded-full border cursor-pointer transition-colors ${
                    currency === c
                      ? 'bg-cyan-400 text-slate-950 border-cyan-400 font-bold'
                      : 'border-slate-700 text-slate-400 hover:text-cyan-300'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
          <h2 className="font-['Cinzel',serif] text-2xl font-bold text-slate-100">{content.planDetails.headline}</h2>
          <p className="mt-2 text-sm text-slate-300">{content.planDetails.description}</p>
          <ul className="mt-6 space-y-2.5">
            {content.planDetails.entitlements.map((item) => (
              <li key={item} className="flex items-center gap-2.5 text-sm font-mono text-slate-200">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <a
            href={content.planDetails.ctaHref}
            className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-cyan-400 text-slate-950 font-mono text-xs font-bold uppercase tracking-wider hover:bg-cyan-300 transition-colors"
          >
            <span>{content.planDetails.ctaLabel}</span>
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>
      )}

      {activeTab === 'status' && (
        <div className="p-7 rounded-3xl surface border border-cyan-500/30 backdrop-blur-xl">
          <div className="flex items-center gap-2 text-xs font-mono text-emerald-400 uppercase tracking-widest mb-2">
            <BadgeCheck className="w-4 h-4" />
            <span>{account.statusLabel} · {theme.toUpperCase()} · {locale.toUpperCase()}</span>
          </div>
          <h2 className="font-['Cinzel',serif] text-2xl font-bold text-slate-100">{content.statusDetails.headline}</h2>
          <p className="mt-2 text-sm text-slate-300">{content.statusDetails.description}</p>

          <div className="mt-5 p-4 rounded-2xl bg-slate-950/70 border border-slate-800">
            <div className="flex items-center justify-between text-xs font-mono mb-2">
              <span className="text-slate-400">Preservation Fund ({telemetry.donorCount} supporters)</span>
              <span className="text-cyan-300 font-bold">
                {formatAmount(telemetry.amountRaised)} / {formatAmount(telemetry.goalAmount)} ({progressPct}%)
              </span>
            </div>
            <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-cyan-400 via-emerald-400 to-amber-300 transition-all duration-500"
                style={{ width: `${Math.max(4, progressPct)}%` }}
              />
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {content.statusDetails.metrics.map((m) => (
              <div key={m.label} className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800">
                <div className="text-[10px] font-mono uppercase tracking-widest text-slate-400">{m.label}</div>
                <div className="mt-1 font-mono text-base font-bold text-cyan-300">{m.value}</div>
              </div>
            ))}
            <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800">
              <div className="text-[10px] font-mono uppercase tracking-widest text-slate-400">Audio Engine</div>
              <div className="mt-1 font-mono text-base font-bold text-emerald-300">
                {isAudioActive && !isMuted ? 'ACTIVE · UNMUTED' : 'STANDBY / MUTED'}
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800">
              <div className="text-[10px] font-mono uppercase tracking-widest text-slate-400">Registered Routes</div>
              <div className="mt-1 font-mono text-base font-bold text-amber-300">{routeList.length} Active Routes</div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'version' && (
        <div className="p-7 rounded-3xl surface border border-cyan-500/30 backdrop-blur-xl">
          <div className="flex items-center gap-2 text-xs font-mono text-purple-400 uppercase tracking-widest mb-2">
            <GitBranch className="w-4 h-4" />
            <span>{profileConf.version}</span>
          </div>
          <h2 className="font-['Cinzel',serif] text-2xl font-bold text-slate-100">{content.versionDetails.headline}</h2>
          <p className="mt-2 text-sm text-slate-300">{content.versionDetails.description}</p>
          <div className="mt-6 space-y-2.5 font-mono text-xs">
            <div className="flex justify-between py-2 border-b border-slate-800">
              <span className="text-slate-400">Runtime</span>
              <span className="text-slate-200">{content.versionDetails.runtime}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-slate-800">
              <span className="text-slate-400">Conf Schema Version</span>
              <span className="text-cyan-300">{appMeta.schemaVersion}</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-slate-800 gap-2">
              <span className="text-slate-400">Bundle SHA-256</span>
              <button
                type="button"
                onClick={copyHash}
                className="inline-flex items-center gap-1.5 text-emerald-300 hover:text-emerald-200 cursor-pointer"
                title="Copy full SHA-256 hash"
              >
                <span>{appMeta.hash.slice(0, 20)}…</span>
                {copiedHash ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
            <div className="flex justify-between py-2 border-b border-slate-800">
              <span className="text-slate-400">Generated At</span>
              <span className="text-slate-300">{appMeta.generatedAt || 'build-time'}</span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-slate-400">Compiled Modules</span>
              <span className="text-amber-300">{appMeta.moduleCount} EDN modules</span>
            </div>
          </div>
          <a
            href={content.versionDetails.changelogHref}
            className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-cyan-500/40 text-cyan-300 font-mono text-xs uppercase tracking-wider hover:bg-cyan-950/60 transition-colors"
          >
            <LayoutDashboard className="w-3.5 h-3.5" />
            <span>View Living Updates</span>
          </a>
        </div>
      )}

      {activeTab === 'cart' && (
        <div className="p-7 rounded-3xl surface border border-cyan-500/30 backdrop-blur-xl space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 text-xs font-mono text-cyan-400 uppercase tracking-widest mb-1">
                <ShoppingBag className="w-4 h-4" />
                <span>SOVEREIGN BAG · /ACCOUNT/CART</span>
              </div>
              <h2 className="font-['Cinzel',serif] text-2xl font-bold text-slate-100">
                Your Cart ({cartCount})
              </h2>
            </div>
            {cartItems.length > 0 && (
              <button
                type="button"
                onClick={clearCart}
                className="px-3 py-1.5 rounded-full border border-slate-700 hover:border-rose-400 text-slate-400 hover:text-rose-300 font-mono text-[11px] cursor-pointer transition-colors"
              >
                Clear Bag
              </button>
            )}
          </div>

          {cartItems.length === 0 ? (
            <div className="py-12 text-center space-y-4">
              <p className="font-mono text-sm text-slate-400">
                Your sovereign bag is currently empty.
              </p>
              <a
                href="/merch"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-mono text-xs font-bold uppercase tracking-wider transition-colors"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Browse Sovereign Merch</span>
              </a>
            </div>
          ) : (
            <>
              <ul className="space-y-3">
                {cartItems.map((item) => (
                  <li
                    key={`${item.id}-${item.variant}`}
                    className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 flex flex-wrap items-center justify-between gap-4"
                  >
                    <div className="min-w-0 flex-1">
                      <a
                        href={`/merch/${item.id}`}
                        className="font-['Cinzel',serif] text-base font-bold text-slate-100 hover:text-cyan-300 transition-colors block truncate"
                      >
                        {item.name}
                      </a>
                      <div className="mt-0.5 font-mono text-xs text-slate-400">
                        Variant: {item.variant} · Unit: {formatAmount(item.price)}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 font-mono text-xs">
                      <button
                        type="button"
                        onClick={() => updateQty(item.id, item.variant, -1)}
                        className="p-2 rounded-xl bg-slate-900 border border-slate-700 hover:border-cyan-400 text-slate-200 cursor-pointer"
                        aria-label={`Decrease quantity of ${item.name}`}
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-6 text-center font-bold text-slate-100">{item.qty}</span>
                      <button
                        type="button"
                        onClick={() => updateQty(item.id, item.variant, 1)}
                        className="p-2 rounded-xl bg-slate-900 border border-slate-700 hover:border-cyan-400 text-slate-200 cursor-pointer"
                        aria-label={`Increase quantity of ${item.name}`}
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-20 text-right font-bold text-cyan-300">
                        {formatAmount(item.price * item.qty)}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeItem(item.id, item.variant)}
                        className="p-2 rounded-xl text-slate-400 hover:text-rose-400 cursor-pointer"
                        aria-label={`Remove ${item.name}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="pt-4 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="font-mono">
                  <div className="text-[10px] uppercase tracking-widest text-slate-400">Estimated Total</div>
                  <div className="text-2xl font-bold text-cyan-300">{formatAmount(cartTotal)}</div>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href="/merch"
                    className="px-4 py-2.5 rounded-full border border-slate-700 hover:border-cyan-400 text-slate-200 font-mono text-xs uppercase tracking-wider transition-colors"
                  >
                    Continue Shopping
                  </a>
                  <a
                    href="https://logos-os.fourthwall.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-mono text-xs font-bold uppercase tracking-wider transition-colors"
                  >
                    <span>Checkout via Fourthwall</span>
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {activeTab === 'help' && (
        <div className="p-7 rounded-3xl surface border border-cyan-500/30 backdrop-blur-xl">
          <div className="flex items-center gap-2 text-xs font-mono text-amber-400 uppercase tracking-widest mb-2">
            <LifeBuoy className="w-4 h-4" />
            <span>SUPPORT &amp; DOCS</span>
          </div>
          <h2 className="font-['Cinzel',serif] text-2xl font-bold text-slate-100">{content.helpDetails.headline}</h2>
          <p className="mt-2 text-sm text-slate-300">{content.helpDetails.description}</p>
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
            {content.helpDetails.links.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="flex items-center justify-between p-4 rounded-2xl bg-slate-950/70 border border-slate-800 hover:border-cyan-500/40 font-mono text-xs text-slate-200 hover:text-cyan-300 transition-colors"
              >
                <span>{link.label}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            ))}
          </div>
        </div>
      )}
      </div>
    </div>
  );
};

export default AccountDashboardView;
