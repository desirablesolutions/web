import React, { useMemo, useState } from 'react';
import { TESTIMONIALS_DATA } from '@/utils/data';
import { asset } from '@/utils/assets';
import { getPortraitForSlug, personSlugFromQuoteId } from '@/utils/people';
import { ShareDropdown } from '@/ui/components/share-dropdown';
import { ArrowUpRight, Check, Copy, Quote, Search } from 'lucide-react';
import type { Testimonial } from '@/types/navigation';

/**
 * Transparent-background continuous-stroke calligraphy portrait SVG for each thinker.
 * Pure vector line art (`fill="none"`, `stroke="currentColor"`) so it adapts to dark & light themes.
 */
const CalligraphyPortrait: React.FC<{ id: string; name: string }> = ({ id, name }) => {
  const strokeProps = {
    fill: 'none',
    stroke: 'currentColor',
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };

  if (id.startsWith('charlie-chaplin')) {
    return (
      <svg viewBox="0 0 120 120" className="w-24 h-24 text-amber-300 light:text-slate-800" aria-label={`Calligraphy portrait of ${name}`}>
        {/* Iconic bowler hat */}
        <path d="M28 42 C32 22, 88 22, 92 42" {...strokeProps} strokeWidth="2.4" />
        <path d="M18 44 Q60 39 102 44" {...strokeProps} strokeWidth="2.6" />
        {/* Expressive continuous-stroke face & eyes */}
        <path d="M38 45 C36 68, 44 88, 60 92 C76 88, 84 68, 82 45" {...strokeProps} strokeWidth="2" />
        <path d="M46 58 Q51 54 55 58" {...strokeProps} strokeWidth="1.8" />
        <path d="M65 58 Q70 54 74 58" {...strokeProps} strokeWidth="1.8" />
        {/* Signature moustache & gentle smile */}
        <path d="M53 72 L67 72" {...strokeProps} strokeWidth="3.2" />
        <path d="M51 79 Q60 85 69 79" {...strokeProps} strokeWidth="1.8" />
        {/* Collar & bow */}
        <path d="M42 94 L60 104 L78 94" {...strokeProps} strokeWidth="1.8" />
      </svg>
    );
  }

  if (id === 'rj-rummel') {
    return (
      <svg viewBox="0 0 120 120" className="w-24 h-24 text-cyan-300 light:text-slate-800" aria-label={`Calligraphy portrait of ${name}`}>
        {/* Scholarly hairline & spectacles */}
        <path d="M36 44 C38 24, 82 24, 84 44" {...strokeProps} strokeWidth="2.2" />
        <path d="M36 44 C35 70, 44 90, 60 94 C76 90, 85 70, 84 44" {...strokeProps} strokeWidth="2" />
        <circle cx="49" cy="58" r="7" {...strokeProps} strokeWidth="1.8" />
        <circle cx="71" cy="58" r="7" {...strokeProps} strokeWidth="1.8" />
        <path d="M56 58 L64 58" {...strokeProps} strokeWidth="1.8" />
        <path d="M52 77 Q60 82 68 77" {...strokeProps} strokeWidth="1.8" />
        <path d="M36 102 Q60 94 84 102" {...strokeProps} strokeWidth="1.6" />
      </svg>
    );
  }

  if (id === 'norbert-wiener') {
    return (
      <svg viewBox="0 0 120 120" className="w-24 h-24 text-sky-300 light:text-slate-800" aria-label={`Calligraphy portrait of ${name}`}>
        {/* Round glasses + iconic goatee beard */}
        <path d="M36 42 C40 24, 80 24, 84 42" {...strokeProps} strokeWidth="2.2" />
        <path d="M36 44 C35 66, 42 82, 60 96 C78 82, 85 66, 84 44" {...strokeProps} strokeWidth="2" />
        <circle cx="49" cy="56" r="7.5" {...strokeProps} strokeWidth="2" />
        <circle cx="71" cy="56" r="7.5" {...strokeProps} strokeWidth="2" />
        <path d="M56.5 56 L63.5 56" {...strokeProps} strokeWidth="1.8" />
        {/* Beard calligraphy flourish */}
        <path d="M44 76 Q60 98 76 76" {...strokeProps} strokeWidth="2.4" />
        <path d="M50 82 Q60 90 70 82" {...strokeProps} strokeWidth="1.5" />
      </svg>
    );
  }

  if (id === 'toussaint-louverture' || id === 'jean-jacques-dessalines') {
    return (
      <svg viewBox="0 0 120 120" className="w-24 h-24 text-amber-300 light:text-slate-800" aria-label={`Calligraphy portrait of ${name}`}>
        {/* Bicorne revolutionary general hat */}
        <path d="M18 46 Q60 12 102 46 Q60 36 18 46 Z" {...strokeProps} strokeWidth="2.3" />
        <path d="M54 26 L60 16 L66 26" {...strokeProps} strokeWidth="1.6" />
        {/* Noble face contour */}
        <path d="M38 46 C38 72, 47 88, 60 92 C73 88, 82 72, 82 46" {...strokeProps} strokeWidth="2" />
        <path d="M47 58 Q52 55 56 58" {...strokeProps} strokeWidth="1.8" />
        <path d="M64 58 Q68 55 73 58" {...strokeProps} strokeWidth="1.8" />
        <path d="M60 58 L59 69 L63 70" {...strokeProps} strokeWidth="1.5" />
        <path d="M52 79 Q60 83 68 79" {...strokeProps} strokeWidth="1.8" />
        {/* High collar & epaulets */}
        <path d="M36 98 L48 94 L60 100 L72 94 L84 98" {...strokeProps} strokeWidth="2" />
      </svg>
    );
  }

  if (id === 'sanite-belair' || id === 'cecile-fatiman' || id === 'romaine-la-prophetesse') {
    return (
      <svg viewBox="0 0 120 120" className="w-24 h-24 text-rose-300 light:text-slate-800" aria-label={`Calligraphy portrait of ${name}`}>
        {/* Flowing tignon / revolutionary headwrap */}
        <path d="M28 50 C26 24, 52 14, 68 18 C86 22, 94 34, 92 52 C84 40, 40 40, 28 50 Z" {...strokeProps} strokeWidth="2.3" />
        <path d="M76 20 Q92 14 96 26" {...strokeProps} strokeWidth="1.8" />
        {/* Face contour */}
        <path d="M38 48 C38 72, 47 88, 60 92 C73 88, 82 72, 82 48" {...strokeProps} strokeWidth="2" />
        <path d="M47 58 Q52 55 56 58" {...strokeProps} strokeWidth="1.8" />
        <path d="M64 58 Q68 55 73 58" {...strokeProps} strokeWidth="1.8" />
        <path d="M52 78 Q60 83 68 78" {...strokeProps} strokeWidth="1.8" />
        <path d="M36 102 Q60 94 84 102" {...strokeProps} strokeWidth="1.8" />
      </svg>
    );
  }

  if (id.startsWith('jacques-lacan')) {
    return (
      <svg viewBox="0 0 120 120" className="w-24 h-24 text-cyan-300 light:text-slate-800" aria-label={`Calligraphy portrait of ${name}`}>
        {/* Swept-back silver hair */}
        <path d="M32 46 C30 22, 52 16, 62 18 C78 16, 90 26, 88 46" {...strokeProps} strokeWidth="2.3" />
        {/* Face contour */}
        <path d="M36 46 C36 72, 46 88, 60 92 C74 88, 84 72, 84 46" {...strokeProps} strokeWidth="2" />
        {/* Signature thin spectacles */}
        <rect x="42" y="51" width="14" height="10" rx="3" {...strokeProps} strokeWidth="1.7" />
        <rect x="64" y="51" width="14" height="10" rx="3" {...strokeProps} strokeWidth="1.7" />
        <path d="M56 56 L64 56" {...strokeProps} strokeWidth="1.5" />
        {/* Nose & contemplative mouth */}
        <path d="M60 58 L59 69 L63 70" {...strokeProps} strokeWidth="1.5" />
        <path d="M52 78 Q60 81 68 78" {...strokeProps} strokeWidth="1.7" />
        {/* Signature Lacanian bow tie */}
        <path d="M50 98 L60 102 L50 106 Z M70 98 L60 102 L70 106 Z" {...strokeProps} strokeWidth="1.6" />
        {/* Subtle Borromean triadic knot halo */}
        <circle cx="96" cy="24" r="6" {...strokeProps} strokeWidth="1.1" opacity="0.7" />
        <circle cx="102" cy="24" r="6" {...strokeProps} strokeWidth="1.1" opacity="0.7" />
        <circle cx="99" cy="19" r="6" {...strokeProps} strokeWidth="1.1" opacity="0.7" />
      </svg>
    );
  }

  if (id === 'hannah-arendt') {
    return (
      <svg viewBox="0 0 120 120" className="w-24 h-24 text-rose-300 light:text-slate-800" aria-label={`Calligraphy portrait of ${name}`}>
        {/* Sweeping wavy bob hair */}
        <path d="M30 62 C26 30, 44 18, 60 20 C76 18, 94 30, 90 62 C88 74, 82 78, 78 76" {...strokeProps} strokeWidth="2.4" />
        <path d="M40 46 C40 70, 47 88, 60 92 C73 88, 80 70, 80 46" {...strokeProps} strokeWidth="2" />
        <path d="M47 58 Q52 55 56 58" {...strokeProps} strokeWidth="1.8" />
        <path d="M64 58 Q68 55 73 58" {...strokeProps} strokeWidth="1.8" />
        <path d="M53 76 Q60 80 67 76" {...strokeProps} strokeWidth="1.8" />
        <path d="M40 98 Q60 106 80 98" {...strokeProps} strokeWidth="1.6" />
      </svg>
    );
  }

  // Flowing minimalist calligraphy portrait for Beer, Galtung, von Foerster
  return (
    <svg viewBox="0 0 120 120" className="w-24 h-24 text-purple-300 light:text-slate-800" aria-label={`Calligraphy portrait of ${name}`}>
      <path d="M34 48 C34 22, 86 22, 86 48" {...strokeProps} strokeWidth="2.3" />
      <path d="M36 48 C36 72, 46 90, 60 94 C74 90, 84 72, 84 48" {...strokeProps} strokeWidth="2" />
      <path d="M46 57 Q51 54 55 57" {...strokeProps} strokeWidth="1.8" />
      <path d="M65 57 Q70 54 74 57" {...strokeProps} strokeWidth="1.8" />
      <path d="M60 58 L58 69 L63 70" {...strokeProps} strokeWidth="1.6" />
      <path d="M51 79 Q60 84 69 79" {...strokeProps} strokeWidth="1.8" />
      <path d="M34 104 Q60 94 86 104" {...strokeProps} strokeWidth="1.8" />
    </svg>
  );
};

export interface QuotesViewProps {
  items?: Testimonial[];
}

export const QuotesView: React.FC<QuotesViewProps> = ({ items = TESTIMONIALS_DATA }) => {
  const [activeAuthor, setActiveAuthor] = useState<string>('ALL');
  const [query, setQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const copyQuote = async (item: Testimonial) => {
    try {
      await navigator.clipboard.writeText(`“${item.quote}” — ${item.name} (${item.organization})`);
      setCopiedId(item.id);
      setTimeout(() => {
        setCopiedId((prev) => (prev === item.id ? null : prev));
      }, 1800);
    } catch {
      // clipboard unavailable
    }
  };

  const authors = useMemo(
    () => ['ALL', ...Array.from(new Set(items.map((i) => i.name)))],
    [items],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (activeAuthor !== 'ALL' && item.name !== activeAuthor) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.quote.toLowerCase().includes(q) ||
        item.role.toLowerCase().includes(q) ||
        item.organization.toLowerCase().includes(q) ||
        item.metricImpact.toLowerCase().includes(q)
      );
    });
  }, [items, activeAuthor, query]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-4 sm:pt-6 pb-24">
      {/* Masthead */}
      <header className="text-center pt-5 sm:pt-8 pb-8">
        <div className="flex flex-wrap items-center justify-center gap-3 mb-5">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyan-950/80 surface light:bg-cyan-50/90 border border-cyan-500/40 text-cyan-300 font-mono text-xs uppercase tracking-widest shadow-[0_0_15px_rgba(56,189,248,0.2)]">
            <img
              src={asset('logo')}
              alt=""
              className="w-3.5 h-3.5 object-contain filter drop-shadow-[0_0_4px_rgba(56,189,248,0.9)]"
            />
            <span>INTELLECTUAL LINEAGE</span>
          </div>
          <ShareDropdown title="LOGOS-OS Quotes & Intellectual Lineage" path="/quotes" label="Share Quotes" />
        </div>

        <h1 className="font-['Cinzel',serif] text-4xl sm:text-6xl font-black tracking-tight text-slate-100 uppercase leading-[1.08]">
          VOICES OF{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-sky-200 to-amber-300">
            PEACE &amp; FREEDOM
          </span>
        </h1>

        <p className="mt-4 text-sm sm:text-base font-mono text-slate-300 max-w-2xl mx-auto leading-relaxed">
          Cyberneticists, conflict theorists, sociologists, and humanists on systemic violence, sovereign cognition, and the dignity of every human life.
        </p>
      </header>

      {/* Sticky Floating Glass Filter Bar */}
      <div className="aa-sticky-filter sticky top-28 sm:top-36 z-30 my-6">
        <div className="aa-filterbar px-4 sm:px-5 py-3 rounded-3xl lg:rounded-full surface backdrop-blur-2xl border border-cyan-500/30 shadow-[0_12px_40px_rgba(0,0,0,0.45),inset_0_1px_1px_rgba(255,255,255,0.14)]">
          <div className="flex flex-col lg:flex-row items-center gap-3 justify-between">
            <div className="flex flex-wrap items-center justify-center gap-1.5">
              {authors.map((author) => {
                const active = activeAuthor === author;
                return (
                  <button
                    key={author}
                    type="button"
                    onClick={() => setActiveAuthor(author)}
                    className={`px-3 py-1.5 rounded-full font-mono text-[10px] uppercase tracking-wider whitespace-nowrap transition-all cursor-pointer ${
                      active
                        ? 'bg-cyan-400 text-slate-950 font-bold shadow-[0_0_16px_rgba(56,189,248,0.35)]'
                        : 'surface border border-slate-700/70 text-slate-300 hover:text-cyan-300 hover:border-cyan-500/40'
                    }`}
                  >
                    {author}
                  </button>
                );
              })}
            </div>

            <div className="relative w-full lg:w-64">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search quotes or thinkers…"
                aria-label="Search quotes"
                className="w-full pl-9 pr-3 py-1.5 rounded-full surface border border-slate-700/70 text-xs font-mono text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Archival Portrait & Profile Cards Grid */}
      <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
        {filtered.map((item) => {
          const personSlug = personSlugFromQuoteId(item.id);
          const portrait = getPortraitForSlug(personSlug);
          return (
          <article
            key={item.id}
            className="group p-6 sm:p-8 rounded-3xl surface border border-slate-700/70 hover:border-cyan-500/50 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 shadow-[0_12px_36px_rgba(0,0,0,0.35)] flex flex-col justify-between"
          >
            <div>
              {/* Archival Portrait + Profile Header (links to /theory/<slug>) */}
              <a
                href={`/theory/${personSlug}`}
                className="flex items-center gap-4 pb-5 mb-5 border-b border-slate-800/70 group/author"
              >
                <div className="shrink-0 w-20 h-20 rounded-2xl border border-cyan-500/35 overflow-hidden bg-slate-950">
                  <img
                    src={portrait}
                    alt={item.name}
                    loading="lazy"
                    className="w-full h-full object-cover object-top group-hover/author:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <h2 className="font-['Cinzel',serif] text-xl font-bold text-slate-100 group-hover/author:text-cyan-300 transition-colors truncate">
                      {item.name}
                    </h2>
                    <ArrowUpRight className="w-4 h-4 text-cyan-400 shrink-0 opacity-70 group-hover/author:opacity-100" />
                  </div>
                  <div className="text-xs font-mono text-cyan-400 mt-0.5">{item.role}</div>
                  <div className="text-[11px] font-mono text-slate-400 mt-0.5">{item.organization}</div>
                </div>
              </a>

              <Quote className="w-6 h-6 text-cyan-400/50 mb-3" />
              <blockquote className="font-['Cormorant_Garamond',serif] italic text-xl sm:text-2xl font-semibold text-slate-100 leading-snug">
                "{item.quote}"
              </blockquote>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-800/70 flex items-center justify-between gap-2">
              <span className="text-[10px] font-mono uppercase tracking-wider px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-semibold">
                {item.metricImpact}
              </span>
              <button
                type="button"
                onClick={() => copyQuote(item)}
                title={`Copy quote by ${item.name}`}
                aria-label={`Copy quote by ${item.name}`}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full surface border border-slate-700/70 hover:border-cyan-400/60 font-mono text-[10px] uppercase tracking-wider text-slate-300 hover:text-cyan-300 transition-colors cursor-pointer shrink-0"
              >
                {copiedId === item.id ? (
                  <>
                    <Check className="w-3 h-3 text-emerald-400" />
                    <span className="text-emerald-300 font-bold">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3" />
                    <span>Copy Quote</span>
                  </>
                )}
              </button>
            </div>
          </article>
          );
        })}
      </div>
    </div>
  );
};

export default QuotesView;
