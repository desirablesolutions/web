import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Briefcase,
  Check,
  Compass,
  CreditCard,
  FileText,
  Globe,
  HeartHandshake,
  Layers,
  Lock,
  Package,
  Scale,
  ShieldCheck,
  Sparkles,
  Target,
  Users,
} from 'lucide-react';
import { loadModule } from '@/configs/loader';
import { GenerativeCanvas } from '@/ui/agency/GenerativeCanvas';
import { BuntingDivider, SpotlightCard } from '@/ui/agency/Motifs';
import { HaitiAtlas } from '@/ui/agency/HaitiAtlas';
import { ClerkPortalProvider } from '@/ui/agency/ClerkPortalProvider';
import { IsolatedAccountWorkspace } from '@/ui/agency/IsolatedAccountWorkspace';
import { ParallaxMediaLayer } from '@/ui/agency/ParallaxMediaLayer';
import { AestheticCursor } from '@/ui/agency/AestheticCursor';
import { LexiconStudio } from '@/ui/agency/LexiconStudio';
import { FloatingPillNav, type NavItem } from '@/ui/agency/FloatingPillNav';
import { KineticHeadline, ShinyText } from '@/ui/agency/ReactBitsEffects';
import { GlassButton, GlassCard } from '@/ui/liquid-glass';
import type { AgencyCase, AgencyProps, LocaleCode } from '@/ui/agency/types';

interface AgencyScreenProps {
  routePath?: string;
  routeId?: string;
}

export const AgencyScreen: React.FC<AgencyScreenProps> = ({ routePath = '/', routeId = 'home' }) => {
  const conf = loadModule<{ props: AgencyProps }>('agency').props;
  const [locale, setLocale] = useState<LocaleCode>('en');
  const [sectorFilter, setSectorFilter] = useState<string>('all');
  const [openServiceId, setOpenServiceId] = useState<string>(conf.services[0]?.id || 'brand');
  const [selectedCase, setSelectedCase] = useState<AgencyCase | null>(null);
  const [papTime, setPapTime] = useState('14:00 PAP');

  const t = conf.i18n[locale] || conf.i18n.en;
  const isAccountRoute = routePath === '/account' || routePath === '/dashboard' || routePath.startsWith('/account/');
  const claimantSlug = routePath.startsWith('/account/') ? routePath.replace('/account/', '').split('/')[0] : undefined;
  const workSlug = routePath.startsWith('/work/') ? routePath.replace('/work/', '').split('/')[0] : undefined;
  const activeWorkCase = workSlug ? conf.cases.find((c) => c.id === workSlug) : undefined;

  useEffect(() => {
    const updateClock = () => {
      try {
        const fmt = new Intl.DateTimeFormat('en-GB', {
          timeZone: 'America/Port-au-Prince',
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
        });
        setPapTime(`${fmt.format(new Date())} PAP`);
      } catch {
        setPapTime('14:00 PAP');
      }
    };
    updateClock();
    const id = setInterval(updateClock, 30000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (routeId && routeId !== 'home' && !isAccountRoute) {
      const targetId = routeId === 'pricing-compare' ? 'pricing' : routeId;
      const el = document.getElementById(targetId);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  }, [routeId, routePath, isAccountRoute]);

  const navItems: NavItem[] = [
    { id: 'work', label: t.navWork || 'Work', href: '/work', icon: 'work' },
    { id: 'services', label: t.navServices || 'Services', href: '/services', icon: 'services' },
    { id: 'lexicon', label: 'Lexicon', href: '/lexicon', icon: 'lexicon' },
    { id: 'pricing', label: t.navPricing || 'Pricing', href: '/pricing', icon: 'pricing' },
    { id: 'legal', label: t.navLegal || 'Legal', href: '/legal', icon: 'legal' },
    { id: 'atlas', label: t.navAtlas || 'Atlas', href: '/atlas', icon: 'atlas' },
    { id: 'humanitarian', label: t.navHumanitarian || 'Humanitarian', href: '/humanitarian', icon: 'humanitarian' },
    { id: 'account', label: t.navAccount || 'Account', href: '/account', icon: 'account' },
  ];

  const filteredCases =
    sectorFilter === 'all' ? conf.cases : conf.cases.filter((c) => c.sector === sectorFilter);

  return (
    <div id="top" className="relative min-h-screen bg-[#09090b] text-zinc-100 light:bg-[#fafafa] light:text-zinc-950 pb-10">
      <AestheticCursor />
      <ParallaxMediaLayer />

      <div className="relative z-10">
        <FloatingPillNav
          items={navItems}
          activePath={routePath}
          locale={locale}
          onLocaleChange={setLocale}
        />

        {isAccountRoute ? (
          <main className="pb-20">
            <ClerkPortalProvider routePath={routePath}>
              <div className="max-w-6xl mx-auto px-4 sm:px-8 pt-6 flex flex-wrap gap-2">
                {[
                  { slug: 'drkaitwhitcomb', label: 'Dr. Kait Whitcomb, LLC' },
                  { slug: 'lakay-housing', label: 'Lakay Housing' },
                  { slug: 'bonjou-pay', label: 'Bonjou Pay' },
                ].map((c) => (
                  <a
                    key={c.slug}
                    href={`/account/${c.slug}`}
                    className={`px-3 py-1 rounded-full text-xs ds-mono border transition-colors ${
                      claimantSlug === c.slug || (!claimantSlug && c.slug === 'drkaitwhitcomb')
                        ? 'bg-[#2563eb] text-white border-[#2563eb]'
                        : 'border-white/15 light:border-zinc-900/15 text-zinc-300 light:text-zinc-700 hover:border-[#2563eb]'
                    }`}
                  >
                    /account/{c.slug}
                  </a>
                ))}
              </div>
              <IsolatedAccountWorkspace claimantSlug={claimantSlug} />
            </ClerkPortalProvider>
          </main>
        ) : activeWorkCase ? (
          <main className="max-w-5xl mx-auto px-4 sm:px-8 py-14 space-y-8">
            <a
              href="/work"
              className="inline-flex items-center gap-2 text-xs ds-mono text-zinc-400 light:text-zinc-600 hover:text-[#2563eb]"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Selected Work
            </a>
            <div className="rounded-3xl border border-white/15 light:border-zinc-900/15 bg-zinc-950/80 light:bg-white/90 overflow-hidden shadow-2xl">
              <div className="h-64 relative">
                <GenerativeCanvas shader={activeWorkCase.shader} palette={activeWorkCase.palette} />
                <div className="absolute top-4 left-4 ds-mono text-xs px-3 py-1 rounded-full bg-zinc-950/80 text-white border border-white/15">
                  {activeWorkCase.place} · {activeWorkCase.year}
                </div>
              </div>
              <div className="p-8 space-y-5">
                <h1 className="ds-display text-4xl sm:text-6xl text-white light:text-zinc-950">
                  {activeWorkCase.title}
                </h1>
                <p className="text-base text-zinc-300 light:text-zinc-700 leading-relaxed">
                  {activeWorkCase.summary}
                </p>
                <div className="rounded-2xl border border-[#2563eb]/30 bg-[#2563eb]/10 p-4 ds-mono text-xs text-[#2563eb]">
                  {activeWorkCase.outcome}
                </div>
                <div className="flex flex-wrap gap-2 pt-2">
                  {activeWorkCase.deliverables.map((d) => (
                    <span
                      key={d}
                      className="px-3 py-1 rounded-full border border-white/15 light:border-zinc-900/15 text-xs ds-mono"
                    >
                      {d}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </main>
        ) : (
          <main>
            {/* Centered Broadsheet Newspaper Hero */}
            <section className="relative pt-10 sm:pt-14 pb-16 px-4 sm:px-8 overflow-hidden">
              <div className="max-w-5xl mx-auto text-center space-y-6">
                <div className="inline-flex flex-wrap items-center justify-center gap-3">
                  <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-[#ffc21a]/40 bg-[#0d1340]/80 backdrop-blur-md text-[#ffc21a] ds-mono text-[11px] uppercase tracking-[0.18em]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#16c7a8]" />
                    50% Below Market · Sevalla Edge
                  </span>
                  <span className="ds-mono text-[11px] uppercase tracking-[0.2em] text-[#f1ead9]/75">
                    {t.heroKicker}
                  </span>
                </div>

                <h1 className="ds-display text-5xl sm:text-7xl lg:text-[6.25rem] font-normal leading-[0.94] text-[#f1ead9] uppercase tracking-[0.02em]">
                  <KineticHeadline text={t.heroTitle} />
                </h1>

                <p className="ds-editorial text-lg sm:text-2xl text-[#f1ead9]/85 max-w-3xl mx-auto leading-relaxed italic">
                  {t.heroSub}
                </p>

                <div className="flex flex-wrap items-center justify-center gap-4 pt-3">
                  <GlassButton
                    asChild
                    material="tinted"
                    size="lg"
                    className="bg-[#ffc21a] text-[#050714] font-semibold"
                  >
                    <a href="/account">
                      <Lock className="w-4 h-4" />
                      <span>{t.ctaOpen}</span>
                    </a>
                  </GlassButton>
                  <GlassButton
                    asChild
                    material="clear"
                    size="lg"
                    className="text-[#f1ead9]"
                  >
                    <a href="/pricing">
                      <span>Compare 1/2 Pricing</span>
                      <ArrowRight className="w-4 h-4" />
                    </a>
                  </GlassButton>
                </div>

                {/* 3-Column Broadsheet Dispatch Ledger */}
                <div className="pt-8">
                  <GlassCard
                    live
                    blur={6}
                    tint={0.7}
                    className="border border-[#f1ead9]/20 bg-[#050714]/75 text-[#f1ead9] p-6 sm:p-8 text-left"
                  >
                    <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#f1ead9]/15 gap-6 md:gap-0">
                      <div className="md:pr-6 space-y-2">
                        <div className="ds-mono text-[10px] uppercase tracking-[0.22em] text-[#ffc21a]">
                          DISPATCH I · ARCHITECTURE
                        </div>
                        <div className="ds-display text-2xl text-[#f1ead9]">
                          <ShinyText text="Isolated Client CMS" />
                        </div>
                        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed ds-dropcap">
                          Every client receives a Clerk-protected account workspace, signed invite URL, memorabilia
                          receipts, and GitHub App publishing—zero public case exposure.
                        </p>
                      </div>
                      <div className="pt-5 md:pt-0 md:px-6 space-y-2">
                        <div className="ds-mono text-[10px] uppercase tracking-[0.22em] text-[#16c7a8]">
                          DISPATCH II · ECONOMICS
                        </div>
                        <div className="ds-display text-2xl text-[#f1ead9]">
                          Market Rate Cut in Half
                        </div>
                        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                          Deterministic EDN routing, reusable Astro/TypeScript/ClojureScript modules, and lean Sevalla
                          infrastructure eliminate agency bloat and cut fees by 50%.
                        </p>
                      </div>
                      <div className="pt-5 md:pt-0 md:pl-6 space-y-2">
                        <div className="ds-mono text-[10px] uppercase tracking-[0.22em] text-[#f1ead9]/70">
                          DISPATCH III · SOVEREIGNTY
                        </div>
                        <div className="ds-display text-2xl text-[#f1ead9]">
                          100% Client IP Ownership
                        </div>
                        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                          Full repository ownership, trilingual EN / FR / HT readiness, and automated case closure with
                          tamper-evident receipt archival.
                        </p>
                      </div>
                    </div>
                  </GlassCard>
                </div>
              </div>
            </section>

            {/* Editorial Diamond Divider */}
            <div className="max-w-6xl mx-auto px-4 sm:px-8 py-2 flex items-center gap-4 text-[#ffc21a]/75">
              <div className="flex-1 h-px bg-[#f1ead9]/20" />
              <svg className="w-5 h-5 shrink-0" aria-hidden="true">
                <use href="#ds-diamond-ornament" />
              </svg>
              <div className="flex-1 h-px bg-[#f1ead9]/20" />
            </div>

            {/* Marquee */}
            <div className="border-y border-white/10 bg-[#0d1340]/60 backdrop-blur-md py-3 overflow-hidden">
              <div className="ds-marquee-track gap-8 text-xs ds-mono uppercase tracking-[0.25em] text-[#f1ead9]/80">
                {[...conf.marquee, ...conf.marquee].map((item, idx) => (
                  <span key={`${item}-${idx}`} className="inline-flex items-center gap-4">
                    <span>{item}</span>
                    <span className="text-[#ffc21a]">✦</span>
                  </span>
                ))}
              </div>
            </div>

            {/* Selected Work */}
            <section id="work" className="py-20 px-4 sm:px-8 max-w-7xl mx-auto">
              <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
                <div>
                  <span className="ds-mono text-xs uppercase tracking-[0.22em] text-[#16c7a8]">
                    Portfolio Showcase
                  </span>
                  <h2 className="ds-display text-4xl sm:text-5xl font-bold text-[#f1ead9] mt-2">
                    {t.workTitle}
                  </h2>
                </div>
                <div className="flex flex-wrap gap-2" role="group" aria-label="Filter cases by sector">
                  {['all', 'humanitarian', 'commercial', 'hybrid'].map((sec) => (
                    <button
                      key={sec}
                      type="button"
                      onClick={() => setSectorFilter(sec)}
                      className={`px-3.5 py-1.5 rounded-full text-xs ds-mono uppercase transition-all cursor-pointer ${
                        sectorFilter === sec
                          ? 'bg-[#ffc21a] text-[#070a26] font-semibold'
                          : 'border border-white/15 bg-[#0d1340]/70 text-slate-300 hover:text-white'
                      }`}
                    >
                      {sec}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredCases.map((c) => (
                  <SpotlightCard
                    key={c.id}
                    className="rounded-2xl border border-white/15 bg-[#0d1340]/80 overflow-hidden flex flex-col justify-between hover:border-[#ffc21a]/50 transition-colors"
                  >
                    <div className="relative h-44 overflow-hidden">
                      <GenerativeCanvas shader={c.shader} palette={c.palette} />
                      <div className="absolute top-3 left-3 ds-mono text-[10px] px-2.5 py-1 rounded-full bg-[#070a26]/80 text-[#ffc21a] border border-white/15">
                        {c.place} · {c.year}
                      </div>
                    </div>
                    <div className="p-6 space-y-3 flex-1 flex flex-col justify-between">
                      <div>
                        <h3 className="ds-display text-2xl font-semibold text-[#f1ead9]">{c.title}</h3>
                        <p className="text-xs sm:text-sm text-slate-300 mt-2 leading-relaxed">{c.summary}</p>
                      </div>
                      <div className="pt-4 border-t border-white/10 flex items-center justify-between">
                        <span className="ds-mono text-[11px] text-[#16c7a8]">{c.outcome.split('·')[0]}</span>
                        <a
                          href={`/work/${c.id}`}
                          className="text-xs ds-mono text-[#2563eb] hover:underline"
                        >
                          Inspect Case →
                        </a>
                      </div>
                    </div>
                  </SpotlightCard>
                ))}
              </div>
            </section>

            <BuntingDivider />

            {/* Polymath Services */}
            <section id="services" className="py-20 px-4 sm:px-8 max-w-7xl mx-auto space-y-12">
              <div className="max-w-3xl">
                <span className="ds-mono text-xs uppercase tracking-[0.22em] text-[#ffc21a]">
                  Polymath Portfolio Architecture
                </span>
                <h2 className="ds-display text-4xl sm:text-5xl font-bold text-[#f1ead9] mt-2">
                  {t.servicesTitle}
                </h2>
                <p className="text-sm sm:text-base text-slate-300 mt-3">
                  We turn cross-disciplinary systems thinking—mathematics, design, TypeScript, ClojureScript, and
                  automated case pipelines—into repeatable client deliverables.
                </p>
              </div>

              {conf.polymathTiers && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  {conf.polymathTiers.map((tier) => (
                    <div
                      key={tier.tier}
                      className="rounded-2xl border border-white/15 bg-[#0d1340]/75 p-5 space-y-3"
                    >
                      <div className="ds-mono text-[11px] text-[#16c7a8] uppercase tracking-wider">
                        {tier.tier}
                      </div>
                      <h3 className="ds-display text-xl font-semibold text-[#f1ead9]">{tier.title}</h3>
                      <p className="text-xs text-slate-300">{tier.subtitle}</p>
                      <ul className="space-y-1.5 pt-2 border-t border-white/10 text-xs text-slate-200">
                        {tier.deliverables.map((d) => (
                          <li key={d} className="flex items-center gap-2">
                            <Check className="w-3.5 h-3.5 text-[#ffc21a] shrink-0" />
                            <span>{d}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}

              {/* Interactive Service Lanes */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-5 space-y-2">
                  {conf.services.map((srv) => {
                    const active = openServiceId === srv.id;
                    return (
                      <button
                        key={srv.id}
                        type="button"
                        onClick={() => setOpenServiceId(srv.id)}
                        className={`w-full text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                          active
                            ? 'border-[#ffc21a]/60 bg-[#0d1340] shadow-lg'
                            : 'border-white/10 bg-[#0d1340]/40 hover:bg-[#0d1340]/70'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="ds-display text-xl font-semibold text-[#f1ead9]">{srv.title}</span>
                          <span className="ds-mono text-xs text-[#16c7a8]">{srv.timeline}</span>
                        </div>
                        <div className="ds-mono text-[11px] text-slate-400 mt-1">{srv.lane}</div>
                      </button>
                    );
                  })}
                </div>
                <div className="lg:col-span-7">
                  {conf.services
                    .filter((s) => s.id === openServiceId)
                    .map((s) => (
                      <GlassCard
                        key={s.id}
                        blur={5}
                        tint={0.7}
                        className="p-6 sm:p-8 border border-white/15 bg-[#0d1340]/80 text-white space-y-4"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="ds-mono text-xs text-[#ffc21a] uppercase">{s.lane}</span>
                          <span className="ds-mono text-xs px-3 py-1 rounded-full bg-[#16c7a8]/15 text-[#16c7a8]">
                            {s.pricing}
                          </span>
                        </div>
                        <h3 className="ds-display text-3xl font-bold text-[#f1ead9]">{s.title}</h3>
                        <p className="text-sm text-slate-200 leading-relaxed">{s.summary}</p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
                          {s.deliverables.map((d) => (
                            <div
                              key={d}
                              className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#070a26]/70 px-3 py-2 text-xs"
                            >
                              <Sparkles className="w-3.5 h-3.5 text-[#ffc21a]" />
                              <span>{d}</span>
                            </div>
                          ))}
                        </div>
                      </GlassCard>
                    ))}
                </div>
              </div>
            </section>

            {/* Agency Lexicon & 158 App Meta-Templates Commission Studio */}
            <LexiconStudio />

            {/* 1/2 Market Price Comparison */}
            <section id="pricing" className="py-20 px-4 sm:px-8 max-w-7xl mx-auto space-y-10">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <span className="ds-mono text-xs uppercase tracking-[0.22em] text-[#ffc21a]">
                    Transparent Economics
                  </span>
                  <h2 className="ds-display text-4xl sm:text-5xl font-bold text-[#f1ead9] mt-2">
                    {t.pricingTitle}
                  </h2>
                </div>
                <span className="ds-mono text-xs px-4 py-2 rounded-full border border-[#16c7a8]/40 bg-[#16c7a8]/10 text-[#16c7a8]">
                  Automated EDN &amp; Vercel Stack = 50% Lower Cost
                </span>
              </div>

              {conf.marketComparison && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {conf.marketComparison.map((row) => (
                    <div
                      key={row.id}
                      className="rounded-2xl border border-white/15 bg-[#0d1340]/85 p-6 sm:p-7 flex flex-col justify-between space-y-5"
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="ds-mono text-[11px] px-2.5 py-1 rounded-full bg-[#ffc21a]/15 text-[#ffc21a] font-semibold">
                            {row.savings}
                          </span>
                          <span className="ds-mono text-xs text-slate-400">Turnaround: {row.turnaround}</span>
                        </div>
                        <h3 className="ds-display text-2xl font-semibold text-[#f1ead9]">{row.service}</h3>
                        <div className="flex items-baseline gap-4 pt-1">
                          <span className="ds-display text-4xl font-bold text-[#ffc21a]">{row.ourPrice}</span>
                          <span className="ds-mono text-sm text-slate-400 line-through">
                            Market: {row.marketPrice}
                          </span>
                        </div>
                      </div>
                      <ul className="space-y-2 pt-4 border-t border-white/10 text-xs sm:text-sm text-slate-200">
                        {row.includes.map((inc) => (
                          <li key={inc} className="flex items-center gap-2">
                            <Check className="w-4 h-4 text-[#16c7a8] shrink-0" />
                            <span>{inc}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Legal & Case Governance */}
            <section id="legal" className="py-20 px-4 sm:px-8 max-w-7xl mx-auto space-y-10">
              <div className="max-w-3xl">
                <span className="ds-mono text-xs uppercase tracking-[0.22em] text-[#16c7a8] inline-flex items-center gap-2">
                  <Scale className="w-3.5 h-3.5" />
                  Legal &amp; Governance
                </span>
                <h2 className="ds-display text-4xl sm:text-5xl font-bold text-[#f1ead9] mt-2">
                  {t.legalTitle}
                </h2>
              </div>

              {conf.legalFramework && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {conf.legalFramework.map((clause) => (
                    <div
                      key={clause.id}
                      className="rounded-2xl border border-white/15 bg-[#0d1340]/75 p-6 space-y-3"
                    >
                      <div className="ds-mono text-[11px] text-[#ffc21a]">{clause.code}</div>
                      <h3 className="ds-display text-2xl font-semibold text-[#f1ead9]">{clause.title}</h3>
                      <p className="text-sm text-slate-300 leading-relaxed">{clause.summary}</p>
                      <ul className="space-y-1.5 pt-2 border-t border-white/10 text-xs text-slate-200">
                        {clause.terms.map((term) => (
                          <li key={term} className="flex items-start gap-2">
                            <ShieldCheck className="w-3.5 h-3.5 text-[#16c7a8] shrink-0 mt-0.5" />
                            <span>{term}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Case Atlas */}
            <section id="atlas" className="py-20 px-4 sm:px-8 max-w-7xl mx-auto space-y-8">
              <div>
                <span className="ds-mono text-xs uppercase tracking-[0.22em] text-[#16c7a8] inline-flex items-center gap-2">
                  <Compass className="w-3.5 h-3.5" />
                  Geographic Footprint
                </span>
                <h2 className="ds-display text-4xl sm:text-5xl font-bold text-[#f1ead9] mt-2">
                  {t.atlasTitle}
                </h2>
              </div>
              <HaitiAtlas places={conf.places} cases={conf.cases} />
            </section>

            {/* Atelier Solidarité */}
            <section id="humanitarian" className="py-20 px-4 sm:px-8 max-w-7xl mx-auto space-y-10">
              <div>
                <span className="ds-mono text-xs uppercase tracking-[0.22em] text-[#ec1c40]">
                  Atelier Solidarité
                </span>
                <h2 className="ds-display text-4xl sm:text-5xl font-bold text-[#f1ead9] mt-2">
                  {t.humTitle}
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {conf.humanitarianTiers.map((tier) => (
                  <div
                    key={tier.tier}
                    className="rounded-2xl border border-white/15 bg-[#0d1340]/80 p-6 space-y-3"
                  >
                    <div className="ds-mono text-xs text-[#ffc21a]">{tier.tier}</div>
                    <h3 className="ds-display text-2xl font-semibold text-[#f1ead9]">{tier.title}</h3>
                    <p className="text-xs sm:text-sm text-slate-300">{tier.summary}</p>
                    <ul className="space-y-1.5 pt-2 border-t border-white/10 text-xs text-slate-200">
                      {tier.bullets.map((b) => (
                        <li key={b} className="flex items-center gap-2">
                          <Layers className="w-3.5 h-3.5 text-[#16c7a8]" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
          </main>
        )}

        {/* Taller Multi-Column Icon-Backed Footer + Big All-Caps Watermark */}
        <footer className="border-t border-white/15 light:border-zinc-900/15 bg-zinc-950/95 light:bg-zinc-100/95 pt-20 pb-10 px-4 sm:px-8 overflow-hidden">
          <div className="max-w-7xl mx-auto space-y-16">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-8 text-xs">
              <div className="space-y-3">
                <div className="ds-mono uppercase tracking-widest text-zinc-400 light:text-zinc-600">Studio</div>
                <ul className="space-y-2 text-zinc-200 light:text-zinc-800">
                  <li><a href="/work" className="inline-flex items-center gap-2 hover:text-[#2563eb]"><Briefcase className="w-3.5 h-3.5 text-[#2563eb]" />Selected Work</a></li>
                  <li><a href="/atlas" className="inline-flex items-center gap-2 hover:text-[#2563eb]"><Compass className="w-3.5 h-3.5 text-[#2563eb]" />Case Atlas</a></li>
                  <li><a href="/humanitarian" className="inline-flex items-center gap-2 hover:text-[#2563eb]"><HeartHandshake className="w-3.5 h-3.5 text-[#2563eb]" />Atelier Solidarité</a></li>
                  <li><a href="/creators" className="inline-flex items-center gap-2 hover:text-[#2563eb]"><Users className="w-3.5 h-3.5 text-[#2563eb]" />Creators</a></li>
                </ul>
              </div>
              <div className="space-y-3">
                <div className="ds-mono uppercase tracking-widest text-zinc-400 light:text-zinc-600">Services &amp; Costs</div>
                <ul className="space-y-2 text-zinc-200 light:text-zinc-800">
                  <li><a href="/services" className="inline-flex items-center gap-2 hover:text-[#2563eb]"><Sparkles className="w-3.5 h-3.5 text-[#2563eb]" />Service Database</a></li>
                  <li><a href="/pricing" className="inline-flex items-center gap-2 hover:text-[#2563eb]"><CreditCard className="w-3.5 h-3.5 text-[#2563eb]" />50% Market Pricing</a></li>
                  <li><a href="/lexicon" className="inline-flex items-center gap-2 hover:text-[#2563eb]"><BookOpen className="w-3.5 h-3.5 text-[#2563eb]" />Design Lexicon (158)</a></li>
                </ul>
              </div>
              <div className="space-y-3">
                <div className="ds-mono uppercase tracking-widest text-zinc-400 light:text-zinc-600">Products &amp; Goals</div>
                <ul className="space-y-2 text-zinc-200 light:text-zinc-800">
                  <li><a href="/products" className="inline-flex items-center gap-2 hover:text-[#2563eb]"><Package className="w-3.5 h-3.5 text-[#2563eb]" />Products &amp; CMS</a></li>
                  <li><a href="/goals" className="inline-flex items-center gap-2 hover:text-[#2563eb]"><Target className="w-3.5 h-3.5 text-[#2563eb]" />Foundation Goals</a></li>
                  <li><a href="/resources" className="inline-flex items-center gap-2 hover:text-[#2563eb]"><FileText className="w-3.5 h-3.5 text-[#2563eb]" />Resources &amp; Specs</a></li>
                </ul>
              </div>
              <div className="space-y-3">
                <div className="ds-mono uppercase tracking-widest text-zinc-400 light:text-zinc-600">Governance &amp; Map</div>
                <ul className="space-y-2 text-zinc-200 light:text-zinc-800">
                  <li><a href="/legal" className="inline-flex items-center gap-2 hover:text-[#2563eb]"><Scale className="w-3.5 h-3.5 text-[#2563eb]" />Legal &amp; MSA</a></li>
                  <li><a href="/sitemap" className="inline-flex items-center gap-2 hover:text-[#2563eb]"><Globe className="w-3.5 h-3.5 text-[#2563eb]" />Full Sitemap</a></li>
                </ul>
              </div>
              <div className="space-y-3">
                <div className="ds-mono uppercase tracking-widest text-zinc-400 light:text-zinc-600">Isolated Account</div>
                <ul className="space-y-2 text-zinc-200 light:text-zinc-800">
                  <li><a href="/account" className="inline-flex items-center gap-2 hover:text-[#2563eb]"><Lock className="w-3.5 h-3.5 text-[#2563eb]" />Client Portal</a></li>
                  <li><a href="/account/drkaitwhitcomb" className="inline-flex items-center gap-2 hover:text-[#2563eb]"><ShieldCheck className="w-3.5 h-3.5 text-[#2563eb]" />Dr. Kait Whitcomb</a></li>
                </ul>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-6 border-t border-white/10 light:border-zinc-900/10 text-xs ds-mono text-zinc-400 light:text-zinc-600">
              <span>{conf.studio.name} · {conf.studio.locations}</span>
              <span>{conf.studio.responseSla} · {papTime}</span>
            </div>

            {/* Big All-Caps Brand Watermark */}
            <div
              aria-hidden="true"
              className="select-none text-center ds-display uppercase tracking-[0.06em] leading-[0.86] text-[clamp(2.4rem,9vw,8.5rem)] text-white/[0.06] light:text-zinc-950/[0.06] pt-4"
            >
              DESIRABLE SOLUTIONS
            </div>
          </div>
        </footer>
      </div>

      {/* Showcase Brief Preview Modal (No Public Case Management) */}
      {selectedCase && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={selectedCase.title}
        >
          <div className="max-w-xl w-full rounded-2xl border border-white/20 bg-[#0d1340] p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <span className="ds-mono text-xs text-[#ffc21a]">
                {selectedCase.place} · {selectedCase.year}
              </span>
              <button
                type="button"
                onClick={() => setSelectedCase(null)}
                className="text-slate-400 hover:text-white text-lg cursor-pointer"
                aria-label="Close modal"
              >
                ✕
              </button>
            </div>
            <h3 className="ds-display text-3xl font-bold text-[#f1ead9]">{selectedCase.title}</h3>
            <p className="text-sm text-slate-300">{selectedCase.summary}</p>
            <div className="rounded-xl bg-[#070a26] p-3.5 text-xs ds-mono text-[#16c7a8]">
              {selectedCase.outcome}
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <a
                href="/account"
                className="px-4 py-2 rounded-full bg-[#ffc21a] text-[#070a26] text-xs font-semibold"
              >
                Client Case Access →
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AgencyScreen;
