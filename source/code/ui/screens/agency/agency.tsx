import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useStore } from '@nanostores/react';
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
import { SpotlightCard } from '@/ui/agency/Motifs';
import { WorldMap } from '@/ui/agency/WorldMap';
import { ClerkPortalProvider } from '@/ui/agency/ClerkPortalProvider';
import { IsolatedAccountWorkspace } from '@/ui/agency/IsolatedAccountWorkspace';
import { ParallaxMediaLayer } from '@/ui/agency/ParallaxMediaLayer';
import { AestheticCursor } from '@/ui/agency/AestheticCursor';
import { LexiconStudio } from '@/ui/agency/LexiconStudio';
import { ResourcesCascade } from '@/ui/agency/ResourcesCascade';
import { PricingCalculator } from '@/ui/agency/PricingCalculator';
import { NewsletterSection } from '@/ui/agency/NewsletterSection';
import { StoreView } from '@/ui/agency/StoreView';
import { FloatingPillNav, type NavItem } from '@/ui/agency/FloatingPillNav';
import {
  BlurText,
  CountUpStat,
  DecryptedText,
  GradientBorderCard,
  KineticHeadline,
  MagneticPill,
  ShinyText,
  TiltedCard,
} from '@/ui/agency/ReactBitsEffects';
import { GlassButton, GlassCard } from '@/ui/liquid-glass';
import { HolidayOrnaments } from '@/ui/components/holiday-ornaments';
import { useHolidayStore } from '@/stores/holiday';
import { themeStore } from '@/stores/theme';
import { routeList } from '@/routes';
import { soundFX } from '@/ui/agency/SoundEffects';
import type { AgencyProps, LocaleCode } from '@/ui/agency/types';

interface AgencyScreenProps {
  routePath?: string;
  routeId?: string;
}

export const AgencyScreen: React.FC<AgencyScreenProps> = ({ routePath = '/', routeId = 'home' }) => {
  const conf = loadModule<{ props: AgencyProps }>('agency').props;
  const [locale, setLocale] = useState<LocaleCode>('en');
  const [sectorFilter, setSectorFilter] = useState<string>('all');
  const [openServiceId, setOpenServiceId] = useState<string>(conf.services[0]?.id || 'brand');
  const [annualBilling, setAnnualBilling] = useState(false);
  const [papTime, setPapTime] = useState('14:00 PAP');

  const theme = useStore(themeStore);
  const { holiday, toggleHoliday: toggleSiteHoliday, hydrateHoliday } = useHolidayStore();

  useEffect(() => {
    hydrateHoliday();
  }, [hydrateHoliday]);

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

  const navItems: NavItem[] = [
    { id: 'work', label: t.navWork || 'Work', href: '/work', icon: 'work' },
    { id: 'services', label: t.navServices || 'Services', href: '/services', icon: 'services' },
    { id: 'lexicon', label: 'Lexicon', href: '/lexicon', icon: 'lexicon' },
    { id: 'pricing', label: t.navPricing || 'Pricing', href: '/pricing', icon: 'pricing' },
    { id: 'store', label: 'Store', href: '/store', icon: 'store' },
    { id: 'legal', label: t.navLegal || 'Legal', href: '/legal', icon: 'legal' },
    { id: 'atlas', label: t.navAtlas || 'Atlas', href: '/atlas', icon: 'atlas' },
    { id: 'humanitarian', label: t.navHumanitarian || 'Humanitarian', href: '/humanitarian', icon: 'humanitarian' },
    { id: 'account', label: t.navAccount || 'Account', href: '/account', icon: 'account' },
  ];

  const filteredCases =
    sectorFilter === 'all' ? conf.cases : conf.cases.filter((c) => c.sector === sectorFilter);

  const toggleHoliday = () => {
    toggleSiteHoliday();
    soundFX.chime();
  };

  const renderWorkSection = () => (
    <section id="work" className="py-16 px-4 sm:px-8 max-w-7xl mx-auto">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
        <div>
          <span className="ds-mono text-xs uppercase tracking-[0.22em] text-[#2563eb]">
            Portfolio Showcase
          </span>
          <h2 className="ds-display text-4xl sm:text-5xl text-zinc-50 light:text-zinc-950 mt-2">
            {t.workTitle}
          </h2>
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter cases by sector">
          {['all', 'humanitarian', 'commercial', 'hybrid'].map((sec) => (
            <button
              key={sec}
              type="button"
              onClick={() => {
                setSectorFilter(sec);
                soundFX.click();
              }}
              className={`px-3.5 py-1.5 rounded-full text-xs ds-mono uppercase transition-all cursor-pointer ${
                sectorFilter === sec
                  ? 'bg-[#2563eb] text-white font-semibold'
                  : 'border border-zinc-700 light:border-zinc-300 bg-zinc-900/70 light:bg-white text-zinc-300 light:text-zinc-700 hover:border-[#2563eb]'
              }`}
            >
              {sec}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCases.map((c) => (
          <TiltedCard key={c.id}>
            <SpotlightCard
              className="rounded-2xl border border-zinc-800 light:border-zinc-200 bg-zinc-950/85 light:bg-white overflow-hidden flex flex-col justify-between hover:border-[var(--ds-accent,#2563eb)] transition-colors h-full"
            >
              <div className="relative h-44 overflow-hidden">
                <GenerativeCanvas shader={c.shader} palette={c.palette} />
                <MagneticPill className="absolute top-3 left-3 ds-mono text-[10px] px-2.5 py-1 rounded-full bg-zinc-950/85 text-zinc-100 border border-white/15">
                  {c.place} · {c.year}
                </MagneticPill>
              </div>
              <div className="p-6 space-y-3 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="ds-display text-2xl text-zinc-50 light:text-zinc-950">
                    <DecryptedText text={c.title} />
                  </h3>
                  <p className="text-xs sm:text-sm text-zinc-300 light:text-zinc-700 mt-2 leading-relaxed">
                    {c.summary}
                  </p>
                </div>
                <div className="pt-4 border-t border-zinc-800 light:border-zinc-200 flex items-center justify-between">
                  <span className="ds-mono text-[11px] text-[var(--ds-accent,#2563eb)]">
                    <ShinyText text={c.outcome.split('·')[0]} />
                  </span>
                  <a
                    href={`/work/${c.id}`}
                    onClick={() => soundFX.piano()}
                    className="text-xs ds-mono text-[var(--ds-accent,#2563eb)] font-semibold hover:underline"
                  >
                    Inspect Case →
                  </a>
                </div>
              </div>
            </SpotlightCard>
          </TiltedCard>
        ))}
      </div>
    </section>
  );

  const renderServicesSection = () => (
    <section id="services" className="py-16 px-4 sm:px-8 max-w-7xl mx-auto space-y-12">
      <div className="max-w-3xl">
        <span className="ds-mono text-xs uppercase tracking-[0.22em] text-[#2563eb]">
          Service Database &amp; Polymath Portfolio
        </span>
        <h2 className="ds-display text-4xl sm:text-5xl text-zinc-50 light:text-zinc-950 mt-2">
          {t.servicesTitle}
        </h2>
        <p className="text-sm sm:text-base text-zinc-300 light:text-zinc-700 mt-3">
          Cross-disciplinary systems engineering—mathematics, typography, TypeScript, ClojureScript, and
          automated case pipelines—packaged into repeatable deliverables.
        </p>
      </div>

      {conf.polymathTiers && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {conf.polymathTiers.map((tier) => (
            <div
              key={tier.tier}
              className="rounded-2xl border border-zinc-800 light:border-zinc-200 bg-zinc-950/80 light:bg-white p-5 space-y-3"
            >
              <div className="ds-mono text-[11px] text-[#2563eb] uppercase tracking-wider">{tier.tier}</div>
              <h3 className="ds-display text-xl text-zinc-50 light:text-zinc-950">{tier.title}</h3>
              <p className="text-xs text-zinc-400 light:text-zinc-600">{tier.subtitle}</p>
              <ul className="space-y-1.5 pt-2 border-t border-zinc-800 light:border-zinc-200 text-xs text-zinc-200 light:text-zinc-800">
                {tier.deliverables.map((d) => (
                  <li key={d} className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-[#2563eb] shrink-0" />
                    <span>{d}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 space-y-2">
          {conf.services.map((srv) => {
            const active = openServiceId === srv.id;
            return (
              <button
                key={srv.id}
                type="button"
                onClick={() => {
                  setOpenServiceId(srv.id);
                  soundFX.click();
                }}
                className={`w-full text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                  active
                    ? 'border-[#2563eb] bg-[#2563eb]/10'
                    : 'border-zinc-800 light:border-zinc-200 bg-zinc-950/60 light:bg-white hover:border-[#2563eb]/50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="ds-display text-xl text-zinc-50 light:text-zinc-950">{srv.title}</span>
                  <span className="ds-mono text-xs text-[#2563eb]">{srv.timeline}</span>
                </div>
                <div className="ds-mono text-[11px] text-zinc-400 light:text-zinc-600 mt-1">{srv.lane}</div>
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
                className="p-6 sm:p-8 border border-zinc-800 light:border-zinc-200 bg-zinc-950/85 light:bg-white text-zinc-100 light:text-zinc-950 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="ds-mono text-xs text-[#2563eb] uppercase">{s.lane}</span>
                  <span className="ds-mono text-xs px-3 py-1 rounded-full bg-[#2563eb]/15 text-[#2563eb] font-semibold">
                    {s.pricing}
                  </span>
                </div>
                <h3 className="ds-display text-3xl text-zinc-50 light:text-zinc-950">{s.title}</h3>
                <p className="text-sm text-zinc-300 light:text-zinc-700 leading-relaxed">{s.summary}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
                  {s.deliverables.map((d) => (
                    <div
                      key={d}
                      className="flex items-center gap-2 rounded-xl border border-zinc-800 light:border-zinc-200 bg-zinc-900/60 light:bg-zinc-50 px-3 py-2 text-xs text-zinc-200 light:text-zinc-800"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-[#2563eb]" />
                      <span>{d}</span>
                    </div>
                  ))}
                </div>
              </GlassCard>
            ))}
        </div>
      </div>
    </section>
  );

  const renderPricingSection = () => (
    <section id="pricing" className="py-16 px-4 sm:px-8 max-w-7xl mx-auto space-y-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="ds-mono text-xs uppercase tracking-[0.22em] text-[#2563eb]">
            Transparent Economics
          </span>
          <h2 className="ds-display text-4xl sm:text-5xl text-zinc-50 light:text-zinc-950 mt-2">
            {t.pricingTitle}
          </h2>
        </div>
        <div className="inline-flex items-center gap-2 rounded-full border border-zinc-700 light:border-zinc-300 p-1 ds-mono text-xs">
          <button
            type="button"
            onClick={() => {
              setAnnualBilling(false);
              soundFX.click();
            }}
            className={`px-3 py-1 rounded-full cursor-pointer ${
              !annualBilling ? 'bg-[#2563eb] text-white font-semibold' : 'text-zinc-400 light:text-zinc-600'
            }`}
          >
            Milestone
          </button>
          <button
            type="button"
            onClick={() => {
              setAnnualBilling(true);
              soundFX.click();
            }}
            className={`px-3 py-1 rounded-full cursor-pointer ${
              annualBilling ? 'bg-[#2563eb] text-white font-semibold' : 'text-zinc-400 light:text-zinc-600'
            }`}
          >
            Annual Stewardship (-15%)
          </button>
        </div>
      </div>

      {conf.marketComparison && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {conf.marketComparison.map((row) => (
            <GlassCard
              key={row.id}
              blur={5}
              tint={0.7}
              className="rounded-2xl border border-zinc-800 light:border-zinc-200 bg-zinc-950/85 light:bg-white p-6 sm:p-7 flex flex-col justify-between space-y-5 text-zinc-100 light:text-zinc-950"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="ds-mono text-[11px] px-2.5 py-1 rounded-full bg-[#2563eb]/15 text-[#2563eb] font-semibold">
                    {row.savings}
                  </span>
                  <span className="ds-mono text-xs text-zinc-400 light:text-zinc-600">
                    Turnaround: {row.turnaround}
                  </span>
                </div>
                <h3 className="ds-display text-2xl text-zinc-50 light:text-zinc-950">{row.service}</h3>
                <div className="flex items-baseline gap-4 pt-1">
                  <span className="ds-display text-4xl sm:text-5xl text-[#2563eb]">
                    <ShinyText text={row.ourPrice} />
                  </span>
                  <span className="ds-mono text-sm text-zinc-400 light:text-zinc-600 line-through">
                    Market: {row.marketPrice}
                  </span>
                </div>
              </div>
              <ul className="space-y-2 pt-4 border-t border-zinc-800 light:border-zinc-200 text-xs sm:text-sm text-zinc-200 light:text-zinc-800">
                {row.includes.map((inc) => (
                  <li key={inc} className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-[#2563eb] shrink-0" />
                    <span>{inc}</span>
                  </li>
                ))}
              </ul>
            </GlassCard>
          ))}
        </div>
      )}

      <PricingCalculator />
    </section>
  );

  const renderLegalSection = () => (
    <section id="legal" className="py-16 px-4 sm:px-8 max-w-7xl mx-auto space-y-10">
      <div className="max-w-3xl">
        <span className="ds-mono text-xs uppercase tracking-[0.22em] text-[#2563eb] inline-flex items-center gap-2">
          <Scale className="w-3.5 h-3.5" />
          Legal &amp; Governance
        </span>
        <h2 className="ds-display text-4xl sm:text-5xl text-zinc-50 light:text-zinc-950 mt-2">
          {t.legalTitle}
        </h2>
      </div>
      {conf.legalFramework && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {conf.legalFramework.map((clause) => (
            <div
              key={clause.id}
              className="rounded-2xl border border-zinc-800 light:border-zinc-200 bg-zinc-950/85 light:bg-white p-6 space-y-3"
            >
              <div className="ds-mono text-[11px] text-[#2563eb]">{clause.code}</div>
              <h3 className="ds-display text-2xl text-zinc-50 light:text-zinc-950">{clause.title}</h3>
              <p className="text-sm text-zinc-300 light:text-zinc-700 leading-relaxed">{clause.summary}</p>
              <ul className="space-y-1.5 pt-2 border-t border-zinc-800 light:border-zinc-200 text-xs text-zinc-200 light:text-zinc-800">
                {clause.terms.map((term) => (
                  <li key={term} className="flex items-start gap-2">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#2563eb] shrink-0 mt-0.5" />
                    <span>{term}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </section>
  );

  const renderHumanitarianSection = () => (
    <section id="humanitarian" className="py-16 px-4 sm:px-8 max-w-7xl mx-auto space-y-10">
      <div>
        <span className="ds-mono text-xs uppercase tracking-[0.22em] text-[#2563eb]">
          Atelier Solidarité
        </span>
        <h2 className="ds-display text-4xl sm:text-5xl text-zinc-50 light:text-zinc-950 mt-2">
          {t.humTitle}
        </h2>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {conf.humanitarianTiers.map((tier) => (
          <div
            key={tier.tier}
            className="rounded-2xl border border-zinc-800 light:border-zinc-200 bg-zinc-950/85 light:bg-white p-6 space-y-3"
          >
            <div className="ds-mono text-xs text-[#2563eb]">{tier.tier}</div>
            <h3 className="ds-display text-2xl text-zinc-50 light:text-zinc-950">{tier.title}</h3>
            <p className="text-xs sm:text-sm text-zinc-300 light:text-zinc-700">{tier.summary}</p>
            <ul className="space-y-1.5 pt-2 border-t border-zinc-800 light:border-zinc-200 text-xs text-zinc-200 light:text-zinc-800">
              {tier.bullets.map((b) => (
                <li key={b} className="flex items-center gap-2">
                  <Layers className="w-3.5 h-3.5 text-[#2563eb]" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );

  const renderPageContent = () => {
    if (isAccountRoute) {
      return (
        <main className="pb-20">
          <ClerkPortalProvider routePath={routePath}>
            <IsolatedAccountWorkspace claimantSlug={claimantSlug} />
          </ClerkPortalProvider>
        </main>
      );
    }

    if (activeWorkCase) {
      return (
        <main className="max-w-5xl mx-auto px-4 sm:px-8 py-14 space-y-8">
          <a
            href="/work"
            className="inline-flex items-center gap-2 text-xs ds-mono text-zinc-400 light:text-zinc-600 hover:text-[#2563eb]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Selected Work
          </a>
          <div className="rounded-3xl border border-zinc-800 light:border-zinc-200 bg-zinc-950/85 light:bg-white overflow-hidden shadow-2xl">
            <div className="h-64 relative">
              <GenerativeCanvas shader={activeWorkCase.shader} palette={activeWorkCase.palette} />
              <div className="absolute top-4 left-4 ds-mono text-xs px-3 py-1 rounded-full bg-zinc-950/85 text-zinc-100 border border-white/15">
                {activeWorkCase.place} · {activeWorkCase.year}
              </div>
            </div>
            <div className="p-8 space-y-5">
              <h1 className="ds-display text-4xl sm:text-6xl text-zinc-50 light:text-zinc-950">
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
                    className="px-3 py-1 rounded-full border border-zinc-800 light:border-zinc-200 text-xs ds-mono text-zinc-200 light:text-zinc-800"
                  >
                    {d}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </main>
      );
    }

    if (routePath === '/404') {
      return (
        <main className="py-24 px-4 sm:px-8 max-w-2xl mx-auto text-center space-y-6">
          <span className="ds-mono text-xs uppercase tracking-[0.22em] text-[#2563eb]">
            ERROR 404 · ROUTE NOT FOUND
          </span>
          <h1 className="ds-display text-7xl sm:text-8xl text-zinc-50 light:text-zinc-950">404</h1>
          <p className="text-sm sm:text-base text-zinc-300 light:text-zinc-700 leading-relaxed">
            This coordinate is not registered in our EDN route table. Return to the studio home or explore our services and 1/2 market pricing.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <a href="/" className="px-5 py-2.5 rounded-full bg-[#2563eb] text-white text-xs font-semibold">
              Return Home
            </a>
            <a href="/sitemap" className="px-5 py-2.5 rounded-full border border-zinc-700 light:border-zinc-300 text-xs ds-mono">
              View Sitemap
            </a>
          </div>
        </main>
      );
    }

    if (routePath === '/sitemap') {
      return (
        <main className="py-16 px-4 sm:px-8 max-w-5xl mx-auto space-y-8">
          <div>
            <span className="ds-mono text-xs uppercase tracking-[0.22em] text-[#2563eb]">
              EDN ROUTE REGISTRY
            </span>
            <h1 className="ds-display text-4xl sm:text-6xl text-zinc-50 light:text-zinc-950 mt-2">
              Complete Site Tree
            </h1>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {routeList.map((r) => (
              <a
                key={r.id}
                href={r.path}
                className="rounded-2xl border border-zinc-800 light:border-zinc-200 bg-zinc-950/80 light:bg-white p-4 hover:border-[#2563eb] transition-colors space-y-1"
              >
                <div className="ds-mono text-xs text-[#2563eb]">{r.path}</div>
                <div className="font-medium text-sm text-zinc-100 light:text-zinc-900">{r.title}</div>
              </a>
            ))}
          </div>
        </main>
      );
    }

    if (routePath === '/work' || routePath === '/works') return <main>{renderWorkSection()}</main>;
    if (routePath === '/blog' || routePath.startsWith('/blog/')) {
      const posts = [
        {
          slug: 'edn-blackprint-architecture',
          date: 'Dec 2026',
          title: 'EDN Blackprint & Single Catch-Route Architecture',
          summary: 'How encoding every route, service, and 100+ resources in pure EDN eliminates template bloat.',
        },
        {
          slug: 'half-market-economics',
          date: 'Dec 2026',
          title: 'Half-Market Economics: Why Agency Fees Should Be Cut in Half',
          summary: 'Automated case start/closure pipelines, Sevalla edge hosting, and reusable ViewConfIR schemas.',
        },
        {
          slug: 'isolated-clerk-cms',
          date: 'Dec 2026',
          title: 'Zero Public Case Exposure: Clerk JWT + GitHub App CMS',
          summary: 'Connecting client sites like Dr. Kait Whitcomb, LLC to an isolated multi-tenant broker.',
        },
      ];
      return (
        <main className="py-16 px-4 sm:px-8 max-w-6xl mx-auto space-y-10">
          <div className="space-y-2">
            <MagneticPill className="px-3 py-1 rounded-full bg-[var(--ds-accent,#2563eb)]/15 text-[var(--ds-accent,#2563eb)] ds-mono text-xs">
              EDITORIAL BLOG
            </MagneticPill>
            <h1 className="ds-display text-4xl sm:text-6xl text-zinc-50 light:text-zinc-950">
              <BlurText text="Field Notes & Architectural Essays" />
            </h1>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {posts.map((post) => (
              <TiltedCard key={post.slug}>
                <GradientBorderCard className="h-full">
                  <div className="space-y-3">
                    <span className="ds-mono text-[10px] text-[var(--ds-accent,#2563eb)]">{post.date}</span>
                    <h2 className="ds-display text-2xl text-zinc-50 light:text-zinc-950">
                      <DecryptedText text={post.title} />
                    </h2>
                    <p className="text-xs sm:text-sm text-zinc-300 light:text-zinc-700">{post.summary}</p>
                    <a
                      href={`/blog/${post.slug}`}
                      onClick={() => soundFX.piano()}
                      className="inline-block pt-2 ds-mono text-xs text-[var(--ds-accent,#2563eb)] hover:underline"
                    >
                      Read Dispatch →
                    </a>
                  </div>
                </GradientBorderCard>
              </TiltedCard>
            ))}
          </div>
        </main>
      );
    }
    if (routePath === '/newsletter') return <main><NewsletterSection /></main>;
    if (routePath === '/store' || routePath.startsWith('/store/')) {
      return <main><StoreView routePath={routePath} /></main>;
    }
    if (routePath === '/team' || routePath === '/creators') {
      return (
        <main className="py-16 px-4 sm:px-8 max-w-6xl mx-auto space-y-10">
          <div className="space-y-3">
            <MagneticPill className="px-3 py-1 rounded-full bg-[var(--ds-accent,#2563eb)]/15 text-[var(--ds-accent,#2563eb)] ds-mono text-xs">
              TEAM &amp; CREATORS
            </MagneticPill>
            <h1 className="ds-display text-4xl sm:text-6xl text-zinc-50 light:text-zinc-950">
              <BlurText text="Atlanta ⇄ Port-au-Prince ⇄ Paris" />
            </h1>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { name: 'Arepo', role: 'Principal Systems Architect', hub: 'Atlanta', focus: 'EDN, ClojureScript, Multi-Tenant CMS' },
              { name: 'Étienne Laurent', role: 'Creative & Type Director', hub: 'Paris', focus: 'Editorial Broadsheet & Brand Systems' },
              { name: 'Atelier Solidarité', role: 'Humanitarian Field Unit', hub: 'Port-au-Prince', focus: 'Kreyòl-First & 72h Crisis Kits' },
            ].map((m) => (
              <TiltedCard key={m.name}>
                <GradientBorderCard>
                  <div className="space-y-2">
                    <span className="ds-mono text-[10px] text-[var(--ds-accent,#2563eb)]">{m.hub}</span>
                    <h2 className="ds-display text-2xl text-zinc-50 light:text-zinc-950">{m.name}</h2>
                    <div className="text-xs font-semibold text-zinc-200 light:text-zinc-800">{m.role}</div>
                    <p className="text-xs text-zinc-400 light:text-zinc-600">{m.focus}</p>
                  </div>
                </GradientBorderCard>
              </TiltedCard>
            ))}
          </div>
          <WorldMap nodes={conf.worldNodes || []} />
        </main>
      );
    }
    if (routePath === '/website') {
      return (
        <main className="py-16 px-4 sm:px-8 max-w-6xl mx-auto space-y-10">
          <div className="space-y-3">
            <MagneticPill className="px-3 py-1 rounded-full bg-[var(--ds-accent,#2563eb)]/15 text-[var(--ds-accent,#2563eb)] ds-mono text-xs">
              WEBSITE ARCHITECTURE
            </MagneticPill>
            <h1 className="ds-display text-4xl sm:text-6xl text-zinc-50 light:text-zinc-950">
              <BlurText text="Sovereign Web Stack & Liquid Glass" />
            </h1>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <CountUpStat value="120fps" label="Framer Motion Cursor" />
            <CountUpStat value="50%" label="Below Market Rate" />
            <CountUpStat value="158" label="LOVE-UI Templates" />
            <CountUpStat value="100+" label="EDN Resources" />
          </div>
          {renderPricingSection()}
        </main>
      );
    }
    if (routePath === '/services') {
      return (
        <main>
          {renderServicesSection()}
          <section className="pb-16 px-4 sm:px-8 max-w-7xl mx-auto">
            <PricingCalculator />
          </section>
        </main>
      );
    }
    if (routePath === '/pricing') return <main>{renderPricingSection()}</main>;
    if (routePath === '/lexicon') return <main><LexiconStudio /></main>;
    if (routePath === '/legal') return <main>{renderLegalSection()}</main>;
    if (routePath === '/resources') return <main><ResourcesCascade /></main>;
    if (routePath === '/humanitarian') return <main>{renderHumanitarianSection()}</main>;
    if (routePath === '/atlas') {
      return (
        <main className="py-16 px-4 sm:px-8 max-w-7xl mx-auto">
          <WorldMap nodes={conf.worldNodes || []} />
        </main>
      );
    }
    if (routePath === '/goals' || routePath === '/products' || routePath === '/creators') {
      return (
        <main className="py-16 px-4 sm:px-8 max-w-7xl mx-auto space-y-12">
          <div className="max-w-3xl space-y-3">
            <span className="ds-mono text-xs uppercase tracking-[0.2em] text-[#2563eb]">
              {routePath.replace('/', '').toUpperCase()} · DESIRABLE SOLUTIONS
            </span>
            <h1 className="ds-display text-4xl sm:text-6xl text-zinc-50 light:text-zinc-950">
              {routePath === '/goals'
                ? '50% Market Cost. 100% Client Sovereignty.'
                : routePath === '/products'
                  ? 'Central Cases CMS & Open-Core Systems.'
                  : 'Atlanta ⇄ Port-au-Prince ⇄ Paris.'}
            </h1>
            <p className="text-sm sm:text-base text-zinc-300 light:text-zinc-700 leading-relaxed">
              {conf.studio.lead}
            </p>
          </div>
          {renderServicesSection()}
          <WorldMap nodes={conf.worldNodes || []} />
        </main>
      );
    }

    // Default "/" French Editorial Agency Landing
    return (
      <main>
        <section className="relative pt-14 sm:pt-20 pb-16 px-4 sm:px-8 overflow-hidden">
          <div className="max-w-5xl mx-auto text-center space-y-6">
            <div className="inline-flex flex-wrap items-center justify-center gap-3">
              <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-[#2563eb]/40 bg-[#2563eb]/10 text-[#2563eb] ds-mono text-[11px] uppercase tracking-[0.18em] font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-[#2563eb]" />
                50% Below Market · Sevalla Edge
              </span>
              <span className="ds-mono text-[11px] uppercase tracking-[0.2em] text-zinc-400 light:text-zinc-600">
                {t.heroKicker}
              </span>
            </div>

            <h1 className="ds-display text-5xl sm:text-7xl lg:text-[6.25rem] font-normal leading-[0.94] text-zinc-50 light:text-zinc-950 uppercase tracking-[0.02em]">
              <KineticHeadline text={t.heroTitle} />
            </h1>

            <p className="ds-editorial text-lg sm:text-2xl text-zinc-300 light:text-zinc-700 max-w-3xl mx-auto leading-relaxed italic">
              {t.heroSub}
            </p>

            <div className="flex flex-wrap items-center justify-center gap-4 pt-3">
              <GlassButton
                asChild
                material="tinted"
                size="lg"
                onClick={() => soundFX.click()}
                className="bg-[#2563eb] text-white font-semibold"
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
                onClick={() => soundFX.click()}
                className="text-zinc-100 light:text-zinc-900 border-zinc-700 light:border-zinc-300"
              >
                <a href="/pricing">
                  <span>Compare 1/2 Pricing</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
              </GlassButton>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-6 max-w-3xl mx-auto">
              <CountUpStat value="50%" label="Market Cost Cut" />
              <CountUpStat value="158" label="LOVE-UI Templates" />
              <CountUpStat value="100+" label="EDN Resources" />
              <CountUpStat value="10d" label="Practice Launch" />
            </div>
          </div>
        </section>

        {renderWorkSection()}
        {renderPricingSection()}
        <NewsletterSection />

        <section className="py-12 px-4 sm:px-8 max-w-7xl mx-auto">
          <WorldMap nodes={conf.worldNodes || []} />
        </section>
      </main>
    );
  };

  return (
    <div
      id="top"
      className="relative min-h-screen bg-transparent text-zinc-100 light:text-zinc-950 pb-10 transition-colors duration-300"
    >
      <AestheticCursor />
      <ParallaxMediaLayer />
      <HolidayOrnaments />

      <div className="relative z-10">
        <FloatingPillNav
          items={navItems}
          activePath={routePath}
          locale={locale}
          onLocaleChange={setLocale}
        />

        <motion.div
          key={routePath}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        >
          {renderPageContent()}
        </motion.div>

        {/* Taller Multi-Column Icon-Backed Footer + Metadata + Holiday Button + WE SOLVE PROBLEMS. */}
        <footer className="border-t border-zinc-800 light:border-zinc-200 bg-zinc-950/95 light:bg-zinc-100/95 pt-20 pb-10 px-4 sm:px-8 overflow-hidden">
          <div className="max-w-7xl mx-auto space-y-14">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-8 text-xs">
              <div className="space-y-3">
                <div className="ds-mono uppercase tracking-widest text-zinc-400 light:text-zinc-600">Studio</div>
                <ul className="space-y-2.5 text-zinc-200 light:text-zinc-800">
                  <li><a href="/work" className="inline-flex items-center gap-2 hover:text-[#2563eb]"><Briefcase className="w-3.5 h-3.5 text-[#2563eb]" />Selected Work</a></li>
                  <li><a href="/works" className="inline-flex items-center gap-2 hover:text-[#2563eb]"><Briefcase className="w-3.5 h-3.5 text-[#2563eb]" />Works Archive</a></li>
                  <li><a href="/team" className="inline-flex items-center gap-2 hover:text-[#2563eb]"><Users className="w-3.5 h-3.5 text-[#2563eb]" />Our Team</a></li>
                  <li><a href="/website" className="inline-flex items-center gap-2 hover:text-[#2563eb]"><Globe className="w-3.5 h-3.5 text-[#2563eb]" />Website Stack</a></li>
                  <li><a href="/blog" className="inline-flex items-center gap-2 hover:text-[#2563eb]"><FileText className="w-3.5 h-3.5 text-[#2563eb]" />Editorial Blog</a></li>
                  <li><a href="/newsletter" className="inline-flex items-center gap-2 hover:text-[#2563eb]"><Sparkles className="w-3.5 h-3.5 text-[#2563eb]" />Newsletter</a></li>
                  <li><a href="/atlas" className="inline-flex items-center gap-2 hover:text-[#2563eb]"><Compass className="w-3.5 h-3.5 text-[#2563eb]" />World Atlas</a></li>
                  <li><a href="/humanitarian" className="inline-flex items-center gap-2 hover:text-[#2563eb]"><HeartHandshake className="w-3.5 h-3.5 text-[#2563eb]" />Atelier Solidarité</a></li>
                </ul>
              </div>
              <div className="space-y-3">
                <div className="ds-mono uppercase tracking-widest text-zinc-400 light:text-zinc-600">Services &amp; Costs</div>
                <ul className="space-y-2.5 text-zinc-200 light:text-zinc-800">
                  <li><a href="/services" className="inline-flex items-center gap-2 hover:text-[#2563eb]"><Sparkles className="w-3.5 h-3.5 text-[#2563eb]" />Service Database</a></li>
                  <li><a href="/pricing" className="inline-flex items-center gap-2 hover:text-[#2563eb]"><CreditCard className="w-3.5 h-3.5 text-[#2563eb]" />50% Market Pricing</a></li>
                  <li><a href="/lexicon" className="inline-flex items-center gap-2 hover:text-[#2563eb]"><BookOpen className="w-3.5 h-3.5 text-[#2563eb]" />Design Lexicon (158)</a></li>
                </ul>
              </div>
              <div className="space-y-3">
                <div className="ds-mono uppercase tracking-widest text-zinc-400 light:text-zinc-600">Products &amp; Goals</div>
                <ul className="space-y-2.5 text-zinc-200 light:text-zinc-800">
                  <li><a href="/products" className="inline-flex items-center gap-2 hover:text-[#2563eb]"><Package className="w-3.5 h-3.5 text-[#2563eb]" />Products &amp; CMS</a></li>
                  <li><a href="/store" className="inline-flex items-center gap-2 hover:text-[#2563eb]"><Package className="w-3.5 h-3.5 text-[#2563eb]" />Sovereign Store &amp; POD</a></li>
                  <li><a href="/store/swarm" className="inline-flex items-center gap-2 hover:text-[#2563eb]"><Sparkles className="w-3.5 h-3.5 text-[#2563eb]" />4-Agent Swarm</a></li>
                  <li><a href="/store/sourcing" className="inline-flex items-center gap-2 hover:text-[#2563eb]"><Target className="w-3.5 h-3.5 text-[#2563eb]" />1688 TCO Sourcing</a></li>
                  <li><a href="/goals" className="inline-flex items-center gap-2 hover:text-[#2563eb]"><Target className="w-3.5 h-3.5 text-[#2563eb]" />Foundation Goals</a></li>
                  <li><a href="/resources" className="inline-flex items-center gap-2 hover:text-[#2563eb]"><FileText className="w-3.5 h-3.5 text-[#2563eb]" />100+ Resources</a></li>
                </ul>
              </div>
              <div className="space-y-3">
                <div className="ds-mono uppercase tracking-widest text-zinc-400 light:text-zinc-600">Governance &amp; Map</div>
                <ul className="space-y-2.5 text-zinc-200 light:text-zinc-800">
                  <li><a href="/legal" className="inline-flex items-center gap-2 hover:text-[#2563eb]"><Scale className="w-3.5 h-3.5 text-[#2563eb]" />Legal &amp; MSA</a></li>
                  <li><a href="/sitemap" className="inline-flex items-center gap-2 hover:text-[#2563eb]"><Globe className="w-3.5 h-3.5 text-[#2563eb]" />Full Sitemap</a></li>
                  <li><a href="/404" className="inline-flex items-center gap-2 hover:text-[#2563eb]"><Compass className="w-3.5 h-3.5 text-[#2563eb]" />404 Fallback</a></li>
                </ul>
              </div>
              <div className="space-y-3">
                <div className="ds-mono uppercase tracking-widest text-zinc-400 light:text-zinc-600">Isolated Access</div>
                <ul className="space-y-2.5 text-zinc-200 light:text-zinc-800">
                  <li><a href="/account" className="inline-flex items-center gap-2 hover:text-[#2563eb]"><Lock className="w-3.5 h-3.5 text-[#2563eb]" />Client Account</a></li>
                  <li><a href="https://cases-desirablesolutions.sevalla.app" target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 hover:text-[#2563eb]"><ShieldCheck className="w-3.5 h-3.5 text-[#2563eb]" />Cases CMS Server</a></li>
                </ul>
              </div>
            </div>

            {/* Special Site Metadata Indicators */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-6 border-t border-zinc-800 light:border-zinc-200 ds-mono text-[11px] text-zinc-400 light:text-zinc-600">
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-zinc-800 light:border-zinc-300">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#10b981]" />
                  Sevalla Edge Live
                </span>
                <span>EDN Blackprint · 61 Modules</span>
                <span>Theme: {theme.toUpperCase()}</span>
              </div>
              <span>{conf.studio.locations} · {papTime}</span>
            </div>

            {/* Centered Holiday Mode Toggle above Watermark */}
            <div className="flex justify-center">
              <button
                type="button"
                onClick={toggleHoliday}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border text-xs ds-mono transition-all cursor-pointer ${
                  holiday
                    ? 'border-[#2563eb] bg-[#2563eb] text-white shadow-lg'
                    : 'border-zinc-700 light:border-zinc-300 text-zinc-300 light:text-zinc-700 hover:border-[#2563eb]'
                }`}
              >
                <span aria-hidden="true">❄️</span>
                <span>{holiday ? 'Holiday Mode Active' : 'Holiday Mode'}</span>
              </button>
            </div>

            {/* Big All-Caps Interactive Watermark with Hover Effect */}
            <div
              onClick={() => soundFX.chime()}
              className="select-none text-center ds-display uppercase tracking-[0.06em] leading-[0.84] text-[clamp(3rem,12vw,11.5rem)] text-zinc-50/[0.08] light:text-zinc-950/[0.08] hover:text-[var(--ds-accent,#2563eb)]/40 hover:tracking-[0.09em] transition-all duration-500 pt-2 cursor-pointer"
            >
              WE SOLVE PROBLEMS.
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default AgencyScreen;
