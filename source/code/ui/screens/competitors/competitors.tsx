import React, { useMemo, useState } from 'react';
import { confSurface, resolveContentSource } from '@/configs/surface';
import { globalStyles } from '@/configs/styles';
import { asset } from '@/utils/assets';
import { BrandIcon } from '@/ui/components/icons';
import { Citations, type CitationItem } from '@/ui/components/citations';
import { ShareDropdown } from '@/ui/components/share-dropdown';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowUpRight,
  CheckCircle2,
  Search,
  ShieldAlert,
} from 'lucide-react';

interface OffenderRecord {
  slug: string;
  name: string;
  monogram: string;
  accent: string;
  tagline: string;
  summary: string;
  harms: string[];
  logosReplacement: string;
  citations: CitationItem[];
}

interface MatrixItem {
  name: string;
  category: string;
  replaces: string;
  why: string;
}

interface CompetitorsDataset {
  offenders: OffenderRecord[];
  matrix: MatrixItem[];
}

interface CompetitorsConf {
  badge: string;
  titleLead: string;
  titleAccent: string;
  subtitle: string;
}

const compView = confSurface.resolveView<CompetitorsConf>('competitors');
const compData = resolveContentSource<CompetitorsDataset>('competitors');

function offenderSlugFromPath(path?: string): string | null {
  const clean = (path ?? (typeof window !== 'undefined' ? window.location.pathname : '/competitors')).replace(/\/+$/, '');
  const m = clean.match(/^\/competitors\/([a-z0-9-]+)$/i);
  return m ? m[1]!.toLowerCase() : null;
}

export interface CompetitorsViewProps {
  routePath?: string;
}

export const CompetitorsView: React.FC<CompetitorsViewProps> = ({ routePath }) => {
  const content = compView.props;
  const offenders = compData.offenders ?? [];
  const matrix = compData.matrix ?? [];

  const detailSlug = offenderSlugFromPath(routePath);
  const offender = detailSlug ? offenders.find((o) => o.slug === detailSlug) : undefined;

  const [category, setCategory] = useState('ALL');
  const [query, setQuery] = useState('');

  const categories = useMemo(
    () => ['ALL', ...Array.from(new Set(matrix.map((m) => m.category)))],
    [matrix],
  );

  const filteredMatrix = useMemo(() => {
    const q = query.trim().toLowerCase();
    return matrix.filter((m) => {
      if (category !== 'ALL' && m.category !== category) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q) ||
        m.replaces.toLowerCase().includes(q) ||
        m.why.toLowerCase().includes(q)
      );
    });
  }, [matrix, category, query]);

  /* ── Dedicated Big Tech Offender Dossier (/competitors/<slug>) ── */
  if (offender) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-4 sm:pt-6 pb-24 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <a
            href="/competitors"
            className="inline-flex items-center gap-1.5 font-mono text-xs text-cyan-300 hover:text-cyan-200 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to 50-App Matrix &amp; Offenders</span>
          </a>
          <ShareDropdown
            title={`${offender.name} — Documented Record // LOGOS-OS`}
            text={offender.tagline}
            path={`/competitors/${offender.slug}`}
            label="Share Dossier"
          />
        </div>

        <header className="pb-6 border-b border-slate-800/80 flex flex-wrap items-center gap-5">
          <BrandIcon name={offender.slug} monogram={offender.monogram} size={42} className="rounded-2xl" />
          <div className="min-w-0 flex-1">
            <div className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-rose-300 mb-1">
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>DOCUMENTED PUBLIC RECORD · DCO BOYCOTT TARGET</span>
            </div>
            <h1 className={globalStyles.displayH1}>{offender.name}</h1>
            <p className="mt-2 text-sm sm:text-base text-slate-300">{offender.tagline}</p>
          </div>
        </header>

        <section className="p-6 sm:p-8 rounded-3xl surface border border-rose-500/35 space-y-4">
          <p className="font-serif text-base text-slate-200 leading-relaxed">{offender.summary}</p>
          <h2 className="font-mono text-xs uppercase tracking-widest text-amber-300 flex items-center gap-1.5 pt-2">
            <AlertTriangle className="w-4 h-4" />
            <span>Documented Harms &amp; Public Findings</span>
          </h2>
          <ul className="space-y-2.5 text-sm text-slate-200">
            {offender.harms.map((h) => (
              <li key={h} className="flex items-start gap-2.5">
                <span className="text-rose-400 font-bold mt-0.5">•</span>
                <span>{h}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="p-6 rounded-3xl surface border border-emerald-500/35 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-emerald-300 mb-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>LOGOS-OS Sovereign Replacement</span>
            </div>
            <p className="text-sm sm:text-base text-slate-100 font-semibold">{offender.logosReplacement}</p>
          </div>
          <a
            href="/action"
            className="shrink-0 inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-cyan-400 text-slate-950 font-mono text-xs font-bold uppercase tracking-wider hover:bg-cyan-300 transition-colors"
          >
            <span>Join the Boycott</span>
            <ArrowUpRight className="w-4 h-4" />
          </a>
        </section>

        <Citations
          items={offender.citations}
          defaultOpen={true}
          id="citations"
          badge={`${offender.name.toUpperCase()} · PRIMARY CITATIONS`}
          title="Citations"
          subtitle="Verified government antitrust filings, UN reports, NGO investigations, and official sustainability disclosures."
        />
      </div>
    );
  }

  /* ── Main Index (/competitors) ── */
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-4 sm:pt-6 pb-24 space-y-12">
      <header className="pt-5 sm:pt-8 pb-8 border-b border-slate-800/80 text-center">
        <div className={`${globalStyles.badgePill} mb-5`}>
          <img src={asset('logo')} alt="" className="w-3.5 h-3.5 object-contain" />
          <span>{content.badge}</span>
        </div>

        {/* Hover flips COMPETITORS -> OFFENDERS */}
        <h1 className={`${globalStyles.displayH1} group inline-block cursor-default`}>
          <span className="group-hover:hidden">{content.titleLead}</span>
          <span className="hidden group-hover:inline text-rose-400">OFFENDERS</span>{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-rose-400 via-amber-300 to-cyan-300">
            {content.titleAccent}
          </span>
        </h1>
        <p className={`mt-4 ${globalStyles.proseLead} max-w-3xl mx-auto`}>{content.subtitle}</p>
      </header>

      {/* Big Tech Opposition Showcase (FAANG+M) */}
      <section id="offenders" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-['Cinzel',serif] text-2xl sm:text-3xl font-black text-slate-100">
            Big Tech Opposition Dossiers (FAANG+M)
          </h2>
          <a href="/action" className="font-mono text-xs text-rose-300 hover:text-rose-200">
            Take Boycott Action →
          </a>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {offenders.map((o) => (
            <a
              key={o.slug}
              href={`/competitors/${o.slug}`}
              className={`group p-5 rounded-3xl surface border border-rose-500/30 hover:border-rose-400/70 transition-all flex flex-col justify-between bg-gradient-to-br ${o.accent}`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <BrandIcon name={o.slug} monogram={o.monogram} size={24} />
                  <span className="font-mono text-[10px] px-2.5 py-0.5 rounded-full bg-rose-950/80 border border-rose-500/40 text-rose-300">
                    BOYCOTT TARGET
                  </span>
                </div>
                <h3 className="font-['Cinzel',serif] text-xl font-bold text-slate-100 group-hover:text-rose-200 transition-colors">
                  {o.name}
                </h3>
                <p className="mt-1.5 text-xs text-slate-300 leading-relaxed">{o.tagline}</p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between font-mono text-[11px] text-cyan-300">
                <span>Read Cited Record ({o.citations.length} sources)</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* 50-App Searchable Comparison Matrix across 12 Categories */}
      <section id="matrix" className="space-y-5">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-['Cinzel',serif] text-2xl sm:text-3xl font-black text-slate-100">
              50-App Replacement Matrix ({filteredMatrix.length})
            </h2>
            <p className="text-xs font-mono text-slate-400">
              12 software categories replaced by one sovereign, zero-rent LOGOS-OS stack.
            </p>
          </div>
          <div className="relative sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search..."
              aria-label="Filter 50 competitors"
              className="w-full pl-9 pr-3 py-2 rounded-full surface border border-slate-700/80 focus:border-cyan-400/60 focus:outline-none font-mono text-xs text-slate-100 placeholder:text-slate-500"
            />
          </div>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1.5">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`shrink-0 px-3 py-1.5 rounded-full font-mono text-[10px] uppercase tracking-wider border transition-colors cursor-pointer ${
                category === cat
                  ? 'bg-cyan-400 text-slate-950 border-cyan-400 font-bold'
                  : 'surface border-slate-800 text-slate-300 hover:border-cyan-400/50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {filteredMatrix.map((m) => (
            <div key={m.name} className="p-4 rounded-2xl surface border border-slate-800/90 hover:border-cyan-500/40 transition-colors space-y-2.5">
              <div className="flex items-center justify-between gap-2 font-mono text-[10px]">
                <div className="flex items-center gap-2 min-w-0">
                  <BrandIcon name={m.name} size={16} />
                  <span className="text-rose-300 font-bold line-through decoration-rose-400/70 truncate text-xs">{m.name}</span>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-slate-900 border border-slate-700 text-slate-400 shrink-0">{m.category}</span>
              </div>
              <div className="font-mono text-xs font-bold text-emerald-300">
                → {m.replaces}
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">{m.why}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default CompetitorsView;
