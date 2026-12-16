import React, { useMemo, useState } from 'react';
import { confSurface, resolveContentSource } from '@/configs/surface';
import { globalStyles } from '@/configs/styles';
import { asset } from '@/utils/assets';
import {
  getCitations,
  type CitationDomain,
  type CitationItem,
} from '@/ui/components/citations';
import { BookOpen, ChevronDown, ExternalLink, Globe2, Scale, Search, Sparkles } from 'lucide-react';

interface CitationsPageConf {
  badge: string;
  titleLead: string;
  titleAccent: string;
  subtitle: string;
}

const citationsView = confSurface.resolveView<CitationsPageConf>('citations');
const theoryDataset = resolveContentSource<{ citations?: CitationItem[] }>('theory');

const DOMAIN_META: Array<{
  id: CitationDomain;
  sectionId: string;
  label: string;
  route: string;
  icon: typeof Globe2;
  accent: string;
}> = [
  {
    id: 'world',
    sectionId: 'world-sources',
    label: 'World & Human Rights',
    route: '/world',
    icon: Globe2,
    accent: 'text-rose-300 border-rose-500/35',
  },
  {
    id: 'economy',
    sectionId: 'economy-sources',
    label: 'Economy & Commons',
    route: '/economy',
    icon: Scale,
    accent: 'text-cyan-300 border-cyan-500/35',
  },
  {
    id: 'theory',
    sectionId: 'theory-sources',
    label: 'Theory & Cybernetics',
    route: '/theory',
    icon: Sparkles,
    accent: 'text-emerald-300 border-emerald-500/35',
  },
];

export const CitationsCompendiumView: React.FC = () => {
  const content = citationsView.props;
  const [activeDomain, setActiveDomain] = useState<'ALL' | CitationDomain>('ALL');
  const [query, setQuery] = useState('');
  const [openDomains, setOpenDomains] = useState<Record<string, boolean>>({
    world: true,
    economy: false,
    theory: false,
  });

  const toggleDomain = (id: string) =>
    setOpenDomains((prev) => ({ ...prev, [id]: !prev[id] }));

  const byDomain = useMemo(() => {
    const theoryExtras = (theoryDataset.citations ?? []).map((c) => ({
      ...c,
      domain: 'theory' as const,
    }));
    return {
      world: getCitations('world'),
      economy: getCitations('economy'),
      theory: getCitations('theory', theoryExtras),
    };
  }, []);

  const totalCount = byDomain.world.length + byDomain.economy.length + byDomain.theory.length;

  const filteredSections = useMemo(() => {
    const q = query.trim().toLowerCase();
    return DOMAIN_META.filter((m) => activeDomain === 'ALL' || m.id === activeDomain)
      .map((meta) => {
        const items = byDomain[meta.id].filter((item) => {
          if (!q) return true;
          return (
            item.label.toLowerCase().includes(q) ||
            item.category.toLowerCase().includes(q) ||
            (item.publisher ?? '').toLowerCase().includes(q) ||
            (item.note ?? '').toLowerCase().includes(q)
          );
        });
        return { meta, items };
      })
      .filter((s) => s.items.length > 0);
  }, [byDomain, activeDomain, query]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-4 sm:pt-6 pb-24">
      <header className="pt-5 sm:pt-8 pb-8 border-b border-slate-800/80 mb-8">
        <div className={`${globalStyles.badgePill} mb-5`}>
          <img src={asset('logo')} alt="" className="w-3.5 h-3.5 object-contain" />
          <span>{content.badge}</span>
        </div>

        <h1 className={globalStyles.displayH1}>
          {content.titleLead}{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-cyan-300 to-amber-300">
            {content.titleAccent}
          </span>
        </h1>
        <p className={`mt-4 ${globalStyles.proseLead} max-w-3xl`}>{content.subtitle}</p>

        <div className="mt-6 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="inline-flex flex-wrap items-center gap-1.5 p-1.5 rounded-2xl sm:rounded-full surface border border-emerald-500/30 font-mono text-[10px] uppercase tracking-wider">
            <button
              type="button"
              onClick={() => setActiveDomain('ALL')}
              className={`px-3 py-1.5 rounded-full transition-colors cursor-pointer ${
                activeDomain === 'ALL'
                  ? 'bg-emerald-400 text-slate-950 font-bold'
                  : 'text-slate-300 hover:text-emerald-300'
              }`}
            >
              All ({totalCount})
            </button>
            {DOMAIN_META.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setActiveDomain(m.id)}
                className={`px-3 py-1.5 rounded-full transition-colors cursor-pointer ${
                  activeDomain === m.id
                    ? 'bg-emerald-400 text-slate-950 font-bold'
                    : 'text-slate-300 hover:text-emerald-300'
                }`}
              >
                {m.label} ({byDomain[m.id].length})
              </button>
            ))}
          </div>

          <div className="relative sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search sources, publishers, topics..."
              aria-label="Search citations compendium"
              className="w-full pl-10 pr-4 py-2 rounded-full surface border border-slate-700/80 focus:border-emerald-400/60 focus:outline-none font-mono text-xs text-slate-100 placeholder:text-slate-500"
            />
          </div>
        </div>
      </header>

      <div className="space-y-4">
        {filteredSections.map(({ meta, items }) => {
          const Icon = meta.icon;
          const isOpen = query.trim().length > 0 || activeDomain !== 'ALL' || Boolean(openDomains[meta.id]);
          return (
            <section
              key={meta.id}
              id={meta.sectionId}
              className={`rounded-3xl surface border ${meta.accent} backdrop-blur-xl overflow-hidden`}
            >
              <div className="flex flex-wrap items-center justify-between gap-3 p-5 sm:p-6">
                <button
                  type="button"
                  onClick={() => toggleDomain(meta.id)}
                  aria-expanded={isOpen}
                  className="flex-1 flex items-center justify-between gap-3 text-left cursor-pointer"
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon className="w-5 h-5 shrink-0" />
                    <span className="font-['Cinzel',serif] text-lg sm:text-2xl font-bold text-slate-100 truncate">
                      {meta.label}
                    </span>
                    <span className="font-mono text-[10px] px-2 py-0.5 rounded-full bg-slate-900/80 border border-slate-700 text-slate-300 shrink-0">
                      {items.length}
                    </span>
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 text-slate-400 shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-emerald-300' : ''
                    }`}
                  />
                </button>
                <a
                  href={meta.route}
                  className="inline-flex items-center gap-1 font-mono text-xs text-cyan-300 hover:text-cyan-200 transition-colors shrink-0"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>{meta.route}</span>
                </a>
              </div>

              {isOpen && (
                <div className="px-5 sm:px-7 pb-6 pt-2 border-t border-slate-800/80">
                  <ol className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {items.map((item, idx) => (
                      <li key={`${item.url}-${idx}`}>
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group flex items-start justify-between gap-3 p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800/90 hover:border-emerald-400/50 transition-all h-full"
                        >
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2 mb-1">
                              <span className="font-mono text-[10px] text-emerald-400">
                                [{String(idx + 1).padStart(2, '0')}]
                              </span>
                              <span className="font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-900 border border-slate-700/70 text-slate-300">
                                {item.category}
                              </span>
                              {(item.publisher || item.year) && (
                                <span className="font-mono text-[10px] text-slate-500">
                                  {[item.publisher, item.year].filter(Boolean).join(' · ')}
                                </span>
                              )}
                            </div>
                            <div className="text-sm font-medium text-slate-100 group-hover:text-emerald-300 transition-colors leading-snug">
                              {item.label}
                            </div>
                            {item.note && (
                              <p className="mt-1 text-xs text-slate-400 leading-relaxed">{item.note}</p>
                            )}
                          </div>
                          <ExternalLink className="w-3.5 h-3.5 text-slate-500 group-hover:text-emerald-300 shrink-0 mt-1" />
                        </a>
                      </li>
                    ))}
                  </ol>
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
};

export default CitationsCompendiumView;
