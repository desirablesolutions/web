import React, { useId, useMemo, useState } from 'react';
import { resolveContentSource } from '@/configs/surface';
import { ArrowUpRight, BookOpen, ChevronDown, ExternalLink } from 'lucide-react';

export type CitationDomain = 'world' | 'economy' | 'theory';

export interface CitationItem {
  id?: string;
  domain?: CitationDomain;
  label: string;
  category: string;
  url: string;
  publisher?: string;
  year?: string;
  note?: string;
}

interface CanonicalCitationsDataset {
  items: CitationItem[];
}

const canonicalCitations = resolveContentSource<CanonicalCitationsDataset>('citations');

/** Deduplicate citation lists by normalized URL while preserving first-seen rich metadata. */
export function mergeDedupeCitations(lists: CitationItem[][]): CitationItem[] {
  const seen = new Set<string>();
  const out: CitationItem[] = [];
  for (const list of lists) {
    for (const item of list) {
      const key = item.url.trim().replace(/\/+$/, '').toLowerCase();
      if (!key || seen.has(key)) continue;
      seen.add(key);
      out.push(item);
    }
  }
  return out;
}

/** Query canonical citations optionally filtered by domain, merged with any extra source items. */
export function getCitations(domain?: CitationDomain, extraItems: CitationItem[] = []): CitationItem[] {
  const base = domain
    ? canonicalCitations.items.filter((c) => c.domain === domain)
    : canonicalCitations.items;
  return mergeDedupeCitations([base, extraItems]);
}

export interface CitationsProps {
  /** Filter canonical citations.json by domain ('world' | 'economy' | 'theory'). */
  domain?: CitationDomain;
  /** Optional explicit or supplemental items (deduplicated by URL against canonical store). */
  items?: CitationItem[];
  id?: string;
  badge?: string;
  title?: string;
  subtitle?: string;
  defaultOpen?: boolean;
  className?: string;
}

/**
 * Shared Citations accordion component used across /theory, /world, and /economy.
 * Inherits and filters from the canonical citations.json dataset (and links to /citations).
 */
export const Citations: React.FC<CitationsProps> = ({
  domain,
  items = [],
  id = 'citations',
  badge = 'VERIFIED REFERENCES',
  title = 'Citations',
  subtitle = 'Primary literature, international human-rights reports, and empirical references backing this document.',
  defaultOpen = false,
  className = '',
}) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const [activeCategory, setActiveCategory] = useState<string>('ALL');
  const panelId = useId();

  const resolvedItems = useMemo(
    () => (domain ? getCitations(domain, items) : mergeDedupeCitations([items, canonicalCitations.items])),
    [domain, items],
  );

  const categories = useMemo(
    () => ['ALL', ...Array.from(new Set(resolvedItems.map((c) => c.category)))],
    [resolvedItems],
  );

  const filtered = useMemo(
    () =>
      activeCategory === 'ALL'
        ? resolvedItems
        : resolvedItems.filter((c) => c.category === activeCategory),
    [resolvedItems, activeCategory],
  );

  if (resolvedItems.length === 0) return null;

  return (
    <section
      id={id}
      aria-labelledby={`${panelId}-heading`}
      className={`rounded-3xl surface backdrop-blur-2xl border border-emerald-500/30 shadow-[0_12px_36px_rgba(0,0,0,0.35)] overflow-hidden ${className}`}
    >
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-controls={panelId}
        className="w-full px-6 sm:px-8 py-5 flex items-center justify-between gap-4 text-left cursor-pointer hover:bg-emerald-500/5 transition-colors"
      >
        <div className="min-w-0">
          <div className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-emerald-400 mb-1.5">
            <BookOpen className="w-3.5 h-3.5 shrink-0" />
            <span>{badge}</span>
            <span className="px-2 py-0.5 rounded-full bg-emerald-950/70 border border-emerald-500/35 text-emerald-300">
              {resolvedItems.length} SOURCES
            </span>
          </div>
          <h2
            id={`${panelId}-heading`}
            className="font-['Cinzel',serif] text-xl sm:text-2xl font-bold text-slate-100"
          >
            {title}
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-slate-400 max-w-2xl">{subtitle}</p>
        </div>
        <span className="shrink-0 w-9 h-9 rounded-full surface border border-emerald-500/35 flex items-center justify-center text-emerald-300">
          <ChevronDown
            className={`w-4 h-4 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
          />
        </span>
      </button>

      {isOpen && (
        <div id={panelId} className="px-6 sm:px-8 pb-7 pt-3 border-t border-slate-800/80">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            {categories.length > 2 ? (
              <div className="flex flex-wrap items-center gap-1.5">
                {categories.map((cat) => {
                  const active = activeCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setActiveCategory(cat)}
                      className={`px-3 py-1 rounded-full font-mono text-[10px] uppercase tracking-wider border transition-colors cursor-pointer ${
                        active
                          ? 'bg-emerald-400 text-slate-950 border-emerald-400 font-bold'
                          : 'border-slate-700/80 text-slate-300 hover:border-emerald-400/50 hover:text-emerald-300'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            ) : (
              <div />
            )}

            <a
              href="/citations"
              className="inline-flex items-center gap-1.5 font-mono text-[11px] text-cyan-300 hover:text-cyan-200 transition-colors"
            >
              <span>All Citations Compendium</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>

          <ol className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filtered.map((item, idx) => (
              <li key={`${item.url}-${idx}`}>
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-start justify-between gap-3 p-3.5 rounded-2xl surface border border-slate-800/80 hover:border-emerald-400/50 transition-all h-full"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className="font-mono text-[10px] text-emerald-400">
                        [{String(idx + 1).padStart(2, '0')}]
                      </span>
                      <span className="font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-900/70 border border-slate-700/70 text-slate-300">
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
};

export default Citations;
