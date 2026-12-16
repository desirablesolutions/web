import React, { useMemo, useState } from 'react';
import { confSurface, resolveContentSource } from '@/configs/surface';
import { composeViewStyles, globalStyles } from '@/configs/styles';
import { asset } from '@/utils/assets';
import { Citations } from '@/ui/components/citations';
import { ShareDropdown } from '@/ui/components/share-dropdown';
import { TheoryBloomQuiz } from '@/ui/components/theory-bloom-quiz';
import { getAllPeople, getPersonBySlug, getPortraitForSlug } from '@/utils/people';
import {
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  Compass,
  ExternalLink,
  Globe2,
  Heart,
  Network,
  Quote,
  Search,
  Sparkles,
} from 'lucide-react';

interface DossierPerson {
  name: string;
  years: string;
  role: string;
  signatureQuote: string;
  summary: string;
  works: string[];
  concepts: Array<{ id: string; title: string; formula: string; description: string }>;
}

interface TheoryDataset {
  bateson: DossierPerson;
  lacan?: DossierPerson;
  marx?: DossierPerson;
  grandparents: Array<{
    id: string;
    index: string;
    name: string;
    years: string;
    domain: string;
    epithet: string;
    keyWork: string;
    coreIdea: string;
    logosLink: string;
  }>;
  haitianContributors: Array<{
    id: string;
    index: string;
    name: string;
    years: string;
    field: string;
    keyWork: string;
    contribution: string;
    logosLink: string;
  }>;
  haitianRevolution?: {
    title: string;
    subtitle: string;
    signatureQuote: string;
    attribution: string;
    deliberations: Array<{ id: string; year: string; title: string; summary: string }>;
    colleagues: Array<{ id: string; name: string; years: string; role: string; account: string }>;
  };
  citations?: Array<{ label: string; category: string; url: string }>;
}

const theoryData = resolveContentSource<TheoryDataset>('theory');

interface TheoryContent {
  badge: string;
  titleLead: string;
  titleAccent: string;
  subtitle: string;
  batesonBadge: string;
  lacanBadge?: string;
  grandparentsBadge: string;
  grandparentsTitle: string;
  haitianBadge: string;
  haitianTitle: string;
  haitianSubtitle: string;
  searchPlaceholder: string;
}

const theoryView = confSurface.resolveView<TheoryContent>('theory');

const DOMAIN_BADGE: Record<string, string> = {
  Information: 'text-cyan-300 border-cyan-500/40 bg-cyan-950/60',
  'Loops & Systems': 'text-purple-300 border-purple-500/40 bg-purple-950/60',
  Relationship: 'text-rose-300 border-rose-500/40 bg-rose-950/60',
  Cybernetics: 'text-emerald-300 border-emerald-500/40 bg-emerald-950/60',
};

function personSlugFromPath(path?: string): string | null {
  const clean = (path ?? (typeof window !== 'undefined' ? window.location.pathname : '/theory')).replace(/\/+$/, '');
  const m = clean.match(/^\/theory\/([a-z0-9-]+)$/i);
  return m ? m[1]!.toLowerCase() : null;
}

export interface TheoryCompendiumViewProps {
  content?: TheoryContent;
  routePath?: string;
}

export const TheoryCompendiumView: React.FC<TheoryCompendiumViewProps> = ({
  content = theoryView.props,
  routePath,
}) => {
  const { bateson, lacan, marx, grandparents, haitianContributors, haitianRevolution, citations = [] } = theoryData;
  const detailSlug = personSlugFromPath(routePath);
  const detailPerson = detailSlug ? getPersonBySlug(detailSlug) : undefined;
  const [activeConceptId, setActiveConceptId] = useState(bateson.concepts[0]?.id ?? '');
  const [activeLacanId, setActiveLacanId] = useState(lacan?.concepts[0]?.id ?? '');
  const [activeMarxId, setActiveMarxId] = useState(marx?.concepts[0]?.id ?? '');
  const [activeDomain, setActiveDomain] = useState<string>('ALL');
  const [query, setQuery] = useState('');

  const activeLacanConcept = useMemo(
    () => lacan?.concepts.find((c) => c.id === activeLacanId) ?? lacan?.concepts[0],
    [lacan, activeLacanId],
  );

  const activeMarxConcept = useMemo(
    () => marx?.concepts.find((c) => c.id === activeMarxId) ?? marx?.concepts[0],
    [marx, activeMarxId],
  );

  const domains = useMemo(
    () => ['ALL', ...Array.from(new Set(grandparents.map((g) => g.domain)))],
    [grandparents],
  );

  const activeConcept = useMemo(
    () => bateson.concepts.find((c) => c.id === activeConceptId) ?? bateson.concepts[0],
    [bateson.concepts, activeConceptId],
  );

  const filteredGrandparents = useMemo(() => {
    const q = query.trim().toLowerCase();
    return grandparents.filter((g) => {
      if (activeDomain !== 'ALL' && g.domain !== activeDomain) return false;
      if (!q) return true;
      return (
        g.name.toLowerCase().includes(q) ||
        g.epithet.toLowerCase().includes(q) ||
        g.keyWork.toLowerCase().includes(q) ||
        g.coreIdea.toLowerCase().includes(q) ||
        g.domain.toLowerCase().includes(q)
      );
    });
  }, [grandparents, activeDomain, query]);

  const vStyle = composeViewStyles('theory', { outer: 'relative w-full', inner: 'mx-auto' });

  /* ── Dedicated Multi-Column Rich Entity Dossier (/theory/<slug>) ── */
  if (detailPerson) {
    const related = getAllPeople()
      .filter((p) => p.slug !== detailPerson.slug)
      .sort((a, b) => (a.domain === detailPerson.domain ? -1 : 1) - (b.domain === detailPerson.domain ? -1 : 1))
      .slice(0, 4);

    return (
      <div className={vStyle.outer}>
        <div className={vStyle.inner}>
          {/* Breadcrumb & Share Strip */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 pb-6 border-b border-slate-800/80 mb-8">
            <div className="flex items-center gap-3 font-mono text-xs">
              <a
                href="/theory"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full surface border border-slate-700/80 hover:border-cyan-400 text-cyan-300 transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>All Theory</span>
              </a>
              <a
                href="/quotes"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full surface border border-slate-700/80 hover:border-amber-400 text-amber-300 transition-colors"
              >
                <Quote className="w-3.5 h-3.5" />
                <span>Quotes</span>
              </a>
            </div>
            <ShareDropdown
              title={`${detailPerson.name} // LOGOS-OS Theory`}
              text={detailPerson.epithet}
              path={`/theory/${detailPerson.slug}`}
              label="Share Dossier"
            />
          </div>

          {/* Multi-Column Rich Dossier Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Column: Framed Archival Portrait + Metadata + Key Works */}
            <aside className="lg:col-span-4 space-y-5">
              <div className="p-3 rounded-3xl surface border border-cyan-500/35 shadow-[0_16px_48px_rgba(0,0,0,0.45)]">
                <div className="relative aspect-[4/5] rounded-2xl overflow-hidden bg-slate-950 border border-slate-800">
                  <img
                    src={detailPerson.image}
                    alt={detailPerson.name}
                    className="w-full h-full object-cover object-top filter contrast-[1.05]"
                  />
                  <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-transparent pointer-events-none" />
                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between font-mono text-[10px]">
                    <span className="px-2.5 py-1 rounded-full bg-slate-950/85 border border-cyan-400/40 text-cyan-300 uppercase tracking-wider">
                      {detailPerson.domain}
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-slate-950/85 border border-slate-700 text-slate-200">
                      {detailPerson.years}
                    </span>
                  </div>
                </div>
              </div>

              <div className="p-5 rounded-3xl surface border border-slate-800 space-y-3">
                <div className="font-mono text-[10px] uppercase tracking-widest text-amber-300">
                  Foundational Works &amp; Archives
                </div>
                <ul className="space-y-2">
                  {detailPerson.keyWorks.map((w) => (
                    <li key={w} className="flex items-start gap-2 font-mono text-xs text-slate-300">
                      <BookOpen className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
                      <span>{w}</span>
                    </li>
                  ))}
                </ul>
                <a
                  href={detailPerson.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl border border-cyan-500/35 hover:border-cyan-400 text-cyan-300 font-mono text-xs transition-colors"
                >
                  <span>Primary Reference</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </aside>

            {/* Right Column: Name, Bio, Quotes, Concepts, LOGOS-OS Synthesis */}
            <div className="lg:col-span-8 space-y-6">
              <div className="p-7 sm:p-9 rounded-3xl surface border border-cyan-500/30 space-y-4">
                <div className="font-mono text-[11px] uppercase tracking-widest text-cyan-400">
                  {detailPerson.domain} · {detailPerson.years}
                </div>
                <h1 className="font-['Cinzel',serif] text-3xl sm:text-5xl font-black text-slate-100 leading-tight">
                  {detailPerson.name}
                </h1>
                <p className="font-mono text-xs sm:text-sm text-amber-300/95 uppercase tracking-wider">
                  {detailPerson.epithet}
                </p>
                <p className="pt-2 font-serif text-base sm:text-lg text-slate-200 leading-relaxed">
                  {detailPerson.bio}
                </p>
              </div>

              {/* Signature Quotes */}
              {detailPerson.quotes.length > 0 && (
                <div className="space-y-4">
                  {detailPerson.quotes.map((q, i) => (
                    <blockquote
                      key={i}
                      className="p-6 rounded-3xl surface border border-amber-400/35 bg-amber-950/15 space-y-2.5"
                    >
                      <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-amber-300">
                        <Quote className="w-3.5 h-3.5" />
                        <span>{q.impact ?? 'Recorded Statement'}</span>
                      </div>
                      <p className="font-serif text-lg sm:text-xl italic text-slate-100 leading-relaxed">
                        “{q.text}”
                      </p>
                      <footer className="font-mono text-[11px] text-slate-400">
                        — {detailPerson.name}, {q.source}
                      </footer>
                    </blockquote>
                  ))}
                </div>
              )}

              {/* LOGOS-OS Architectural Synthesis */}
              <div className="p-6 rounded-3xl surface border border-emerald-500/35 bg-emerald-950/15 space-y-2">
                <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-emerald-300">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>How {detailPerson.name} Anchors LOGOS-OS</span>
                </div>
                <p className="font-serif text-sm sm:text-base text-slate-200 leading-relaxed">
                  {detailPerson.logosLink}
                </p>
              </div>

              {/* Core Concepts Grid (when present) */}
              {detailPerson.concepts && detailPerson.concepts.length > 0 && (
                <div className="space-y-3">
                  <h2 className="font-['Cinzel',serif] text-xl font-bold text-slate-100">
                    Core Concepts &amp; Formalisms
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {detailPerson.concepts.map((c) => (
                      <div key={c.id} className="p-5 rounded-2xl surface border border-slate-800 space-y-2">
                        <div className="font-['Cinzel',serif] text-base font-bold text-slate-100">{c.title}</div>
                        <div className="font-mono text-[10px] text-cyan-300">{c.formula}</div>
                        <p className="font-serif text-xs sm:text-sm text-slate-300 leading-relaxed">{c.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Related Thinkers Strip */}
          <section className="mt-14 pt-8 border-t border-slate-800/80 space-y-4">
            <h2 className="font-['Cinzel',serif] text-xl font-bold text-slate-100">
              Related Lineage &amp; Thinkers
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {related.map((r) => (
                <a
                  key={r.slug}
                  href={`/theory/${r.slug}`}
                  className="p-4 rounded-2xl surface border border-slate-800 hover:border-cyan-400/60 transition-all flex items-center gap-3 group"
                >
                  <img
                    src={r.image}
                    alt={r.name}
                    loading="lazy"
                    className="w-12 h-12 rounded-xl object-cover object-top border border-slate-700 shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="font-['Cinzel',serif] text-sm font-bold text-slate-100 group-hover:text-cyan-300 truncate">
                      {r.name}
                    </div>
                    <div className="font-mono text-[10px] text-slate-400 truncate">{r.domain}</div>
                  </div>
                  <ArrowUpRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-cyan-400 shrink-0" />
                </a>
              ))}
            </div>
          </section>
        </div>
      </div>
    );
  }

  return (
    <div className={vStyle.outer}>
    <div className={vStyle.inner}>
      {/* Masthead — Asymmetrical Editorial Monograph Layout + Compendium Spine */}
      <header className="relative pt-5 sm:pt-8 pb-10 border-b border-slate-800/80 mb-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-8 text-left">
            <div className="flex flex-wrap items-center gap-3 mb-5">
              <div className={globalStyles.badgePill}>
                <img
                  src={asset('logo')}
                  alt=""
                  className="w-3.5 h-3.5 object-contain filter drop-shadow-[0_0_4px_rgba(56,189,248,0.9)]"
                />
                <span>{content.badge}</span>
              </div>
              <ShareDropdown
                title="LOGOS-OS Theory Compendium // Cybernetics, Information & Liberation"
                text={content.subtitle}
                path="/theory"
                label="Share Theory"
                align="left"
              />
            </div>

            <h1 className="font-['Cinzel',serif] text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight text-slate-100 uppercase leading-[1.02]">
              {content.titleLead}{' '}
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-sky-200 to-amber-300">
                {content.titleAccent}
              </span>
            </h1>

            <p className="mt-5 text-sm sm:text-base font-serif text-slate-300 max-w-2xl leading-relaxed">
              {content.subtitle}
            </p>
          </div>

          {/* Right Monograph Index Spine */}
          <nav
            aria-label="Theory compendium chapters"
            className="lg:col-span-4 p-5 rounded-2xl surface border border-slate-700/70 font-mono text-[11px] space-y-2"
          >
            <div className="text-[10px] uppercase tracking-widest text-cyan-400 pb-2 border-b border-slate-800/80">
              ESSAY INDEX · 07 CHAPTERS
            </div>
            <a href="#bateson" className="flex items-center justify-between text-slate-300 hover:text-cyan-300 transition-colors">
              <span>01 · Gregory Bateson</span>
              <span className="text-slate-500">CYBERNETICS</span>
            </a>
            <a href="#lacan" className="flex items-center justify-between text-slate-300 hover:text-purple-300 transition-colors">
              <span>02 · Jacques Lacan</span>
              <span className="text-slate-500">SINTHOME</span>
            </a>
            <a href="#marx" className="flex items-center justify-between text-slate-300 hover:text-rose-300 transition-colors">
              <span>03 · Karl Marx</span>
              <span className="text-slate-500">GENERAL INTELLECT</span>
            </a>
            <a href="#haiti" className="flex items-center justify-between text-slate-300 hover:text-amber-300 transition-colors">
              <span>04 · Haiti &amp; 1791–1804</span>
              <span className="text-slate-500">HISTORICAL PROOF</span>
            </a>
            <a href="#grandparents" className="flex items-center justify-between text-slate-300 hover:text-cyan-300 transition-colors">
              <span>05 · Twelve Pillars</span>
              <span className="text-slate-500">{grandparents.length} MINDS</span>
            </a>
            <a href="#citations" className="flex items-center justify-between text-slate-300 hover:text-emerald-300 transition-colors">
              <span>06 · Citations</span>
              <span className="text-slate-500">{citations.length} SOURCES</span>
            </a>
            <a href="#quiz" className="flex items-center justify-between text-slate-300 hover:text-cyan-300 transition-colors">
              <span>07 · Bloom&apos;s Quiz</span>
              <span className="text-slate-500">6 TIERS</span>
            </a>
          </nav>
        </div>
      </header>

      {/* ── Section 1: Gregory Bateson Cybernetics Dossier ── */}
      <section id="bateson" className="mb-20 p-7 sm:p-10 rounded-[2.5rem] surface backdrop-blur-2xl border border-cyan-500/35 shadow-[0_16px_48px_rgba(0,0,0,0.45),inset_0_1px_1px_rgba(255,255,255,0.14)] overflow-hidden relative">
          <div className="absolute top-0 right-0 w-96 h-96 bg-[radial-gradient(ellipse_at_center,rgba(56,189,248,0.10),transparent_70%)] pointer-events-none" />

          <div className="relative z-10">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-950/70 border border-cyan-500/40 font-mono text-[10px] uppercase tracking-widest text-cyan-300">
                <Network className="w-3.5 h-3.5" />
                {content.batesonBadge}
              </span>
              <span className="font-mono text-xs text-slate-400">{bateson.years}</span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-5">
                <h2 className="font-['Cinzel',serif] text-3xl sm:text-4xl font-black text-slate-100">
                  <a
                    href="/theory/gregory-bateson"
                    className="group inline-flex items-center gap-2 hover:text-cyan-300 transition-colors"
                  >
                    <span>{bateson.name}</span>
                    <ArrowUpRight className="w-5 h-5 text-cyan-400 opacity-75 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0" />
                  </a>
                </h2>
                <p className="mt-1 font-mono text-xs text-cyan-300 uppercase tracking-wider">
                  {bateson.role}
                </p>

                <blockquote className="mt-5 p-4 rounded-2xl bg-cyan-950/35 border border-cyan-500/30 font-serif text-lg italic text-slate-100">
                  “{bateson.signatureQuote}”
                </blockquote>

                <p className="mt-4 font-serif text-sm sm:text-base text-slate-300 leading-relaxed">
                  {bateson.summary}
                </p>

                <div className="mt-5 space-y-1.5">
                  <div className="font-mono text-[10px] uppercase tracking-widest text-slate-400">
                    FOUNDATIONAL WORKS
                  </div>
                  {bateson.works.map((w) => (
                    <div key={w} className="flex items-center gap-2 font-mono text-xs text-slate-300">
                      <BookOpen className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      <span>{w}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Interactive Concept Tabs */}
              <div className="lg:col-span-7">
                <div className="grid grid-cols-2 gap-2.5 mb-4">
                  {bateson.concepts.map((c) => {
                    const active = c.id === activeConcept?.id;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setActiveConceptId(c.id)}
                        className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                          active
                            ? 'bg-cyan-500/15 border-cyan-400/70 text-cyan-200 shadow-[0_0_20px_rgba(56,189,248,0.18)]'
                            : 'surface border-slate-700/70 text-slate-300 hover:border-cyan-500/40'
                        }`}
                      >
                        <div className="font-['Cinzel',serif] text-sm font-bold text-slate-100">
                          {c.title}
                        </div>
                        <div className="mt-1 font-mono text-[10px] text-cyan-300/80 truncate">
                          {c.formula}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {activeConcept && (
                  <div className="p-6 rounded-2xl surface border border-slate-700/70">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                      <h3 className="font-['Cinzel',serif] text-xl font-bold text-slate-100">
                        {activeConcept.title}
                      </h3>
                      <span className="px-2.5 py-0.5 rounded-full bg-amber-950/60 border border-amber-500/40 font-mono text-[10px] text-amber-300">
                        {activeConcept.formula}
                      </span>
                    </div>
                    <p className="font-serif text-sm sm:text-base text-slate-300 leading-relaxed">
                      {activeConcept.description}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

      {/* ── Section 1B: Jacques Lacan & Le Sinthome Dossier ── */}
      {lacan && (
        <section id="lacan" className="mb-20 p-7 sm:p-10 rounded-[2.5rem] surface backdrop-blur-2xl border border-purple-500/35 shadow-[0_16px_48px_rgba(0,0,0,0.45),inset_0_1px_1px_rgba(255,255,255,0.14)] overflow-hidden relative">
          <div className="absolute top-0 left-0 w-96 h-96 bg-[radial-gradient(ellipse_at_center,rgba(192,132,252,0.10),transparent_70%)] pointer-events-none" />

          <div className="relative z-10">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-950/70 border border-purple-400/40 font-mono text-[10px] uppercase tracking-widest text-purple-300">
                <Sparkles className="w-3.5 h-3.5" />
                {content.lacanBadge ?? 'PSYCHOANALYTIC TOPOLOGY · JACQUES LACAN'}
              </span>
              <span className="font-mono text-xs text-slate-400">{lacan.years}</span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-5">
                <h2 className="font-['Cinzel',serif] text-3xl sm:text-4xl font-black text-slate-100">
                  <a
                    href="/theory/jacques-lacan"
                    className="group inline-flex items-center gap-2 hover:text-purple-300 transition-colors"
                  >
                    <span>{lacan.name}</span>
                    <ArrowUpRight className="w-5 h-5 text-purple-400 opacity-75 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0" />
                  </a>
                </h2>
                <p className="mt-1 font-mono text-xs text-purple-300 uppercase tracking-wider">
                  {lacan.role}
                </p>

                <blockquote className="mt-5 p-4 rounded-2xl bg-purple-950/35 border border-purple-400/30 font-serif text-lg italic text-slate-100">
                  “{lacan.signatureQuote}”
                </blockquote>

                <p className="mt-4 font-serif text-sm sm:text-base text-slate-300 leading-relaxed">
                  {lacan.summary}
                </p>

                <div className="mt-5 space-y-1.5">
                  <div className="font-mono text-[10px] uppercase tracking-widest text-slate-400">
                    FOUNDATIONAL SEMINARS & WRITINGS
                  </div>
                  {lacan.works.map((w) => (
                    <div key={w} className="flex items-center gap-2 font-mono text-xs text-slate-300">
                      <BookOpen className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                      <span>{w}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Interactive Lacanian Concept Tabs */}
              <div className="lg:col-span-7">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-4">
                  {lacan.concepts.map((c) => {
                    const active = c.id === activeLacanConcept?.id;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setActiveLacanId(c.id)}
                        className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                          active
                            ? 'bg-purple-500/15 border-purple-400/70 text-purple-200 shadow-[0_0_20px_rgba(192,132,252,0.18)]'
                            : 'surface border-slate-700/70 text-slate-300 hover:border-purple-400/40'
                        }`}
                      >
                        <div className="font-['Cinzel',serif] text-sm font-bold text-slate-100">
                          {c.title}
                        </div>
                        <div className="mt-1 font-mono text-[10px] text-purple-300/80 truncate">
                          {c.formula}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {activeLacanConcept && (
                  <div className="p-6 rounded-2xl surface border border-slate-700/70 flex flex-col sm:flex-row items-center gap-6">
                    {/* Interactive Borromean Knot (R·S·I + Sinthome) */}
                    <svg viewBox="0 0 120 120" className="w-28 h-28 shrink-0" aria-label="Borromean Knot R S I and Sinthome">
                      <circle cx="60" cy="40" r="24" fill="none" stroke="#38bdf8" strokeWidth="2.2" opacity={activeLacanConcept.id === 'signifier-big-other' || activeLacanConcept.id === 'borromean-sinthome' ? 1 : 0.45} />
                      <circle cx="44" cy="70" r="24" fill="none" stroke="#fb7185" strokeWidth="2.2" opacity={activeLacanConcept.id === 'objet-petit-a' || activeLacanConcept.id === 'borromean-sinthome' ? 1 : 0.45} />
                      <circle cx="76" cy="70" r="24" fill="none" stroke="#c084fc" strokeWidth="2.2" opacity={activeLacanConcept.id === 'mirror-stage' || activeLacanConcept.id === 'borromean-sinthome' ? 1 : 0.45} />
                      <circle cx="60" cy="60" r="38" fill="none" stroke="#fbbf24" strokeWidth="1.5" strokeDasharray="4 4" opacity={activeLacanConcept.id === 'borromean-sinthome' ? 0.95 : 0.35} />
                      <text x="60" y="26" textAnchor="middle" fontSize="8" fontFamily="monospace" fill="#7dd3fc">S</text>
                      <text x="29" y="84" textAnchor="middle" fontSize="8" fontFamily="monospace" fill="#fda4af">R</text>
                      <text x="91" y="84" textAnchor="middle" fontSize="8" fontFamily="monospace" fill="#d8b4fe">I</text>
                      <text x="60" y="63" textAnchor="middle" fontSize="8" fontFamily="monospace" fontWeight="700" fill="#fde68a">Σ</text>
                    </svg>
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                        <h3 className="font-['Cinzel',serif] text-xl font-bold text-slate-100">
                          {activeLacanConcept.title}
                        </h3>
                        <span className="px-2.5 py-0.5 rounded-full bg-purple-950/60 border border-purple-400/40 font-mono text-[10px] text-purple-300">
                          {activeLacanConcept.formula}
                        </span>
                      </div>
                      <p className="font-serif text-sm sm:text-base text-slate-300 leading-relaxed">
                        {activeLacanConcept.description}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ── Section 1C: Karl Marx — Core Tenets Applied to the Modern AI World ── */}
      {marx && (
        <section id="marx" className="mb-20 p-7 sm:p-10 rounded-[2.5rem] surface backdrop-blur-2xl border border-rose-500/35 shadow-[0_16px_48px_rgba(0,0,0,0.45),inset_0_1px_1px_rgba(255,255,255,0.14)] overflow-hidden relative">
          <div className="absolute top-0 right-0 w-96 h-96 bg-[radial-gradient(ellipse_at_center,rgba(244,63,94,0.10),transparent_70%)] pointer-events-none" />
          <div className="relative z-10">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-950/70 border border-rose-400/40 font-mono text-[10px] uppercase tracking-widest text-rose-300">
                <Sparkles className="w-3.5 h-3.5" />
                POLITICAL ECONOMY OF AI · KARL MARX &amp; THE GENERAL INTELLECT
              </span>
              <span className="font-mono text-xs text-slate-400">{marx.years}</span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-5">
                <h2 className="font-['Cinzel',serif] text-3xl sm:text-4xl font-black text-slate-100">
                  <a
                    href="/theory/karl-marx"
                    className="group inline-flex items-center gap-2 hover:text-rose-300 transition-colors"
                  >
                    <span>{marx.name}</span>
                    <ArrowUpRight className="w-5 h-5 text-rose-400 opacity-75 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0" />
                  </a>
                </h2>
                <p className="mt-1 font-mono text-xs text-rose-300 uppercase tracking-wider">
                  {marx.role}
                </p>

                <blockquote className="mt-5 p-4 rounded-2xl bg-rose-950/35 border border-rose-400/30 font-serif text-lg italic text-slate-100">
                  “{marx.signatureQuote}”
                </blockquote>

                <p className="mt-4 font-serif text-sm sm:text-base text-slate-300 leading-relaxed">
                  {marx.summary}
                </p>

                <div className="mt-5 space-y-1.5">
                  <div className="font-mono text-[10px] uppercase tracking-widest text-slate-400">
                    FOUNDATIONAL TEXTS FOR THE AI ERA
                  </div>
                  {marx.works.map((w) => (
                    <div key={w} className="flex items-center gap-2 text-xs font-mono text-slate-300">
                      <BookOpen className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                      <span>{w}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-7 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {marx.concepts.map((c) => {
                    const isActive = c.id === activeMarxConcept?.id;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setActiveMarxId(c.id)}
                        className={`text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                          isActive
                            ? 'bg-rose-500/15 border-rose-400/70 text-rose-200 shadow-[0_0_20px_rgba(244,63,94,0.18)]'
                            : 'surface border-slate-700/70 text-slate-300 hover:border-rose-500/40'
                        }`}
                      >
                        <div className="font-['Cinzel',serif] text-sm font-bold text-slate-100">
                          {c.title}
                        </div>
                        <div className="mt-1 font-mono text-[10px] text-rose-300/85 truncate">
                          {c.formula}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {activeMarxConcept && (
                  <div className="p-6 rounded-2xl surface border border-slate-700/70">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                      <h3 className="font-['Cinzel',serif] text-xl font-bold text-slate-100">
                        {activeMarxConcept.title}
                      </h3>
                      <span className="px-2.5 py-0.5 rounded-full bg-rose-950/60 border border-rose-400/40 font-mono text-[10px] text-rose-300">
                        {activeMarxConcept.formula}
                      </span>
                    </div>
                    <p className="font-serif text-sm sm:text-base text-slate-300 leading-relaxed">
                      {activeMarxConcept.description}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ── Section 2: 12 Grandparents of Information, Loops, Systems & Relationship ── */}
      <section id="grandparents" className="mb-20">
          <div className="text-center max-w-3xl mx-auto mb-8">
            <span className="font-mono text-xs text-cyan-400 tracking-widest uppercase">
              {content.grandparentsBadge}
            </span>
            <h2 className="mt-2 font-['Cinzel',serif] text-2xl sm:text-4xl font-bold text-slate-100">
              {content.grandparentsTitle}
            </h2>
          </div>

          {/* Filter & Search Bar */}
          <div className="aa-filterbar mb-8 px-4 sm:px-5 py-3 rounded-3xl lg:rounded-full surface backdrop-blur-2xl border border-cyan-500/30 shadow-[0_12px_36px_rgba(0,0,0,0.38)]">
            <div className="flex flex-col lg:flex-row items-center justify-between gap-3">
              <div className="flex flex-wrap items-center justify-center gap-1.5">
                {domains.map((dom) => {
                  const active = activeDomain === dom;
                  return (
                    <button
                      key={dom}
                      type="button"
                      onClick={() => setActiveDomain(dom)}
                      className={`px-3 py-1.5 rounded-full font-mono text-[10px] uppercase tracking-wider transition-all cursor-pointer ${
                        active
                          ? 'bg-cyan-400 text-slate-950 font-bold shadow-[0_0_14px_rgba(56,189,248,0.35)]'
                          : 'surface border border-slate-700/70 text-slate-300 hover:text-cyan-300 hover:border-cyan-500/40'
                      }`}
                    >
                      {dom}
                    </button>
                  );
                })}
              </div>

              <div className="relative w-full lg:w-64">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={content.searchPlaceholder}
                  aria-label="Filter theorists"
                  className="w-full pl-9 pr-3 py-1.5 rounded-full surface border border-slate-700/70 text-xs font-mono text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
                />
              </div>
            </div>
          </div>

          {/* 14 Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {filteredGrandparents.map((g) => (
              <a
                key={g.id}
                href={`/theory/${g.id}`}
                className="group p-6 rounded-3xl surface backdrop-blur-xl border border-slate-700/70 hover:border-cyan-500/50 transition-all duration-300 flex flex-col justify-between hover:-translate-y-1 shadow-[0_8px_28px_rgba(0,0,0,0.32)]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span
                      className={`px-2.5 py-0.5 rounded-full border font-mono text-[10px] uppercase tracking-wider ${
                        DOMAIN_BADGE[g.domain] ?? 'text-cyan-300 border-cyan-500/40 bg-cyan-950/60'
                      }`}
                    >
                      {g.domain}
                    </span>
                    <span className="font-mono text-[10px] text-slate-500">
                      /{g.index} · {g.years}
                    </span>
                  </div>

                  <div className="flex items-center gap-3.5">
                    <img
                      src={getPortraitForSlug(g.id)}
                      alt={g.name}
                      loading="lazy"
                      className="w-12 h-12 rounded-2xl object-cover object-top border border-cyan-500/35 shrink-0"
                    />
                    <div className="min-w-0">
                      <h3 className="font-['Cinzel',serif] text-xl font-bold text-slate-100 group-hover:text-cyan-300 transition-colors truncate">
                        {g.name}
                      </h3>
                      <p className="mt-0.5 font-mono text-[11px] text-cyan-300/90 truncate">
                        {g.epithet}
                      </p>
                    </div>
                  </div>

                  <p className="mt-3 font-serif text-sm text-slate-300 leading-relaxed">
                    {g.coreIdea}
                  </p>
                </div>

                <div className="mt-5 pt-3.5 border-t border-slate-800/70 space-y-2">
                  <div className="flex items-center gap-1.5 font-mono text-[10px] text-amber-300/90">
                    <BookOpen className="w-3 h-3 shrink-0" />
                    <span className="truncate">{g.keyWork}</span>
                  </div>
                  <div className="flex items-start justify-between gap-2 font-mono text-[11px] text-slate-400">
                    <span className="flex items-start gap-1.5">
                      <Sparkles className="w-3 h-3 text-cyan-400 shrink-0 mt-0.5" />
                      <span>{g.logosLink}</span>
                    </span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
                  </div>
                </div>
              </a>
            ))}
          </div>
        </section>

      {/* ── Section 3: 3 Pioneering Haitian Contributors ── */}
      <section id="haiti" className="p-7 sm:p-10 rounded-[2.5rem] surface backdrop-blur-2xl border border-amber-400/35 shadow-[0_16px_48px_rgba(0,0,0,0.45),inset_0_1px_1px_rgba(255,255,255,0.14)]">
          <div className="text-center max-w-3xl mx-auto mb-10">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-950/70 border border-amber-400/40 font-mono text-[10px] uppercase tracking-widest text-amber-300 mb-3">
              <Globe2 className="w-3.5 h-3.5" />
              {content.haitianBadge}
            </span>
            <h2 className="font-['Cinzel',serif] text-2xl sm:text-4xl font-bold text-slate-100">
              {content.haitianTitle}
            </h2>
            <p className="mt-2 font-serif text-sm sm:text-base text-slate-300 leading-relaxed">
              {content.haitianSubtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {haitianContributors.map((h) => (
              <a
                key={h.id}
                href={`/theory/${h.id}`}
                className="group p-6 rounded-3xl surface border border-amber-500/25 hover:border-amber-400/60 transition-all duration-300 flex flex-col justify-between hover:-translate-y-1"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3 font-mono text-[10px] uppercase tracking-wider">
                    <span className="px-2.5 py-0.5 rounded-full bg-amber-950/70 border border-amber-400/40 text-amber-300 font-bold">
                      HAITI · {h.index}
                    </span>
                    <span className="text-slate-400">{h.years}</span>
                  </div>

                  <div className="flex items-center gap-3">
                    <img
                      src={getPortraitForSlug(h.id)}
                      alt={h.name}
                      loading="lazy"
                      className="w-12 h-12 rounded-2xl object-cover object-top border border-amber-400/40 shrink-0"
                    />
                    <div className="min-w-0">
                      <h3 className="font-['Cinzel',serif] text-xl font-bold text-slate-100 group-hover:text-amber-300 transition-colors truncate">
                        {h.name}
                      </h3>
                      <p className="mt-0.5 font-mono text-[11px] text-amber-300/90 truncate">
                        {h.field}
                      </p>
                    </div>
                  </div>

                  <p className="mt-3 font-serif text-sm text-slate-300 leading-relaxed">
                    {h.contribution}
                  </p>
                </div>

                <div className="mt-5 pt-3.5 border-t border-slate-800/70 space-y-2">
                  <div className="flex items-center gap-1.5 font-mono text-[10px] text-cyan-300">
                    <Compass className="w-3 h-3 shrink-0" />
                    <span>{h.keyWork}</span>
                  </div>
                  <div className="flex items-start justify-between gap-2 font-mono text-[11px] text-slate-400">
                    <span className="flex items-start gap-1.5">
                      <Heart className="w-3 h-3 text-rose-400 shrink-0 mt-0.5" />
                      <span>{h.logosLink}</span>
                    </span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-amber-300 shrink-0 mt-0.5" />
                  </div>
                </div>
              </a>
            ))}
          </div>
        </section>

      {/* ── Section 4: Toussaint Louverture & The Haitian Revolution (1791–1804) ── */}
      {haitianRevolution && (
        <section id="revolution" className="mt-20 p-7 sm:p-10 rounded-[2.5rem] surface backdrop-blur-2xl border border-rose-400/35 shadow-[0_16px_48px_rgba(0,0,0,0.45),inset_0_1px_1px_rgba(255,255,255,0.14)]">
          <div className="text-center max-w-3xl mx-auto mb-8">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-950/70 border border-rose-400/40 font-mono text-[10px] uppercase tracking-widest text-rose-300 mb-3">
              <Heart className="w-3.5 h-3.5" />
              HISTORICAL LIBERATION ACCOUNT · 1791–1804
            </span>
            <h2 className="font-['Cinzel',serif] text-2xl sm:text-4xl font-bold text-slate-100">
              <a
                href="/theory/toussaint-louverture"
                className="group inline-flex items-center justify-center gap-2 hover:text-rose-300 transition-colors"
              >
                <span>{haitianRevolution.title}</span>
                <ArrowUpRight className="w-5 h-5 text-rose-400 opacity-75 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0" />
              </a>
            </h2>
            <p className="mt-2 font-serif text-sm sm:text-base text-slate-300 leading-relaxed">
              {haitianRevolution.subtitle}
            </p>
          </div>

          <blockquote className="max-w-4xl mx-auto mb-10 p-6 rounded-2xl bg-rose-950/30 border border-rose-400/30 text-center">
            <p className="font-['Cinzel',serif] text-lg sm:text-2xl font-bold text-slate-100 italic leading-relaxed">
              “{haitianRevolution.signatureQuote}”
            </p>
            <footer className="mt-3 font-mono text-[10px] uppercase tracking-widest text-amber-300">
              {haitianRevolution.attribution}
            </footer>
          </blockquote>

          {/* Deliberations & Execution Timeline */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
            {haitianRevolution.deliberations.map((step) => (
              <div
                key={step.id}
                className="p-5 rounded-2xl surface border border-slate-700/70 flex flex-col justify-between"
              >
                <div>
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-amber-950/70 border border-amber-400/40 font-mono text-[10px] font-bold text-amber-300 mb-3">
                    {step.year}
                  </span>
                  <h3 className="font-['Cinzel',serif] text-base font-bold text-slate-100 mb-2">
                    {step.title}
                  </h3>
                  <p className="font-serif text-xs sm:text-sm text-slate-300 leading-relaxed">
                    {step.summary}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Colleagues, Femme & Gender-Nonconforming Freedom Fighters */}
          <div className="font-mono text-[10px] uppercase tracking-widest text-cyan-300 mb-4">
            COLLEAGUES, FEMME &amp; GENDER-NONCONFORMING FREEDOM FIGHTERS
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {haitianRevolution.colleagues.map((col) => (
              <a
                key={col.id}
                href={`/theory/${col.id}`}
                className="group p-5 rounded-2xl surface border border-slate-700/70 hover:border-rose-400/50 transition-all hover:-translate-y-0.5 block"
              >
                <div className="flex items-center justify-between gap-2 mb-2 font-mono text-[10px] text-slate-400">
                  <span className="text-rose-300 font-bold uppercase">{col.years}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-rose-300 opacity-70 group-hover:opacity-100" />
                </div>
                <div className="flex items-center gap-3 mb-2.5">
                  <img
                    src={getPortraitForSlug(col.id)}
                    alt={col.name}
                    loading="lazy"
                    className="w-11 h-11 rounded-xl object-cover object-top border border-rose-400/35 shrink-0"
                  />
                  <div className="min-w-0">
                    <h3 className="font-['Cinzel',serif] text-lg font-bold text-slate-100 group-hover:text-rose-300 transition-colors truncate">
                      {col.name}
                    </h3>
                    <p className="font-mono text-[11px] text-amber-300/90 truncate">
                      {col.role}
                    </p>
                  </div>
                </div>
                <p className="font-serif text-xs sm:text-sm text-slate-300 leading-relaxed">
                  {col.account}
                </p>
              </a>
            ))}
          </div>
        </section>
      )}

      {/* ── Section 6: Shared Citations Accordion ── */}
      <Citations
        domain="theory"
        items={citations}
        id="citations"
        badge="PRIMARY LITERATURE & ARCHIVES"
        title="Citations"
        subtitle="Foundational cybernetics, psychoanalytic, economic, and historical liberation sources."
        className="mt-16"
      />

      {/* ── Section 7: Bloom's Taxonomy Mobile-First Mini Quiz ── */}
      <TheoryBloomQuiz />
    </div>
    </div>
  );
};

export default TheoryCompendiumView;
