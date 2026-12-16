import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { useThemeStore } from '@/stores/theme';
import { useCartStore } from '@/stores/cart';
import {
  getSearchIndexCount,
  searchSite,
  type SearchCategory,
} from '@/utils/search';
import {
  Check,
  Link2,
  Moon,
  Search,
  Share2,
  ShoppingBag,
  Sun,
  X,
} from 'lucide-react';

export interface SearchModalProps {
  open: boolean;
  onClose: () => void;
}

const CATEGORIES: Array<{ id: SearchCategory; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'route', label: 'Routes' },
  { id: 'theory', label: 'Theory' },
  { id: 'competitor', label: 'Competitors' },
  { id: 'sector', label: 'Sectors' },
  { id: 'merch', label: 'Merch' },
  { id: 'quote', label: 'Quotes' },
  { id: 'world', label: 'World' },
  { id: 'governance', label: 'DCO' },
];

/**
 * Portal-mounted, theme-aware, mobile-first full-text search modal.
 * Powered by the client-side TypeScript search index (`utils/search.ts`)
 * covering all site content with explicit URLs on every result.
 */
export const SearchModal: React.FC<SearchModalProps> = ({ open, onClose }) => {
  const { theme, toggleTheme } = useThemeStore();
  const cartCount = useCartStore((s) => s.items.reduce((acc, i) => acc + i.qty, 0));
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<SearchCategory>('all');
  const [activeIdx, setActiveIdx] = useState(0);
  const [copiedUrl, setCopiedUrl] = useState(false);

  const totalIndexed = useMemo(() => getSearchIndexCount(), []);
  const results = useMemo(() => searchSite(query, category, 24), [query, category]);

  useEffect(() => {
    setActiveIdx(0);
  }, [query, category]);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIdx((i) => Math.min(Math.max(0, results.length - 1), i + 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIdx((i) => Math.max(0, i - 1));
      } else if (e.key === 'Enter' && results[activeIdx]) {
        e.preventDefault();
        const target = results[activeIdx]!;
        onClose();
        window.location.href = target.url;
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose, results, activeIdx]);

  if (!open || typeof document === 'undefined') return null;

  const copyLink = () => {
    navigator.clipboard?.writeText(window.location.href).catch(() => {});
    setCopiedUrl(true);
    window.setTimeout(() => setCopiedUrl(false), 1500);
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Search LOGOS-OS"
      onClick={onClose}
      className="fixed inset-0 z-[99999] bg-slate-950/85 light:bg-slate-900/45 backdrop-blur-md flex flex-col sm:items-center sm:justify-start sm:pt-[8vh] p-0 sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full h-full sm:h-auto sm:max-h-[84vh] sm:max-w-2xl sm:rounded-3xl surface backdrop-blur-2xl sm:border border-cyan-500/40 light:border-slate-300 shadow-[0_24px_64px_rgba(0,0,0,0.85)] light:shadow-[0_24px_64px_rgba(15,23,42,0.22)] flex flex-col overflow-hidden pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]"
      >
        {/* Top Input & Always-Reachable Close Button */}
        <div className="flex items-center gap-2.5 px-4 py-3.5 border-b border-slate-800 shrink-0">
          <Search className="w-4 h-4 text-cyan-400 shrink-0" />
          <input
            type="search"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search..."
            aria-label="Search"
            className="flex-1 bg-transparent font-mono text-base sm:text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none"
          />
          <span className="hidden sm:inline font-mono text-[10px] text-slate-500 shrink-0">
            {results.length}/{totalIndexed}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-slate-900 border border-slate-700 hover:border-cyan-400 text-slate-200 font-mono text-xs cursor-pointer shrink-0 transition-colors"
            aria-label="Close search"
          >
            <X className="w-4 h-4" />
            <span>Close</span>
          </button>
        </div>

        {/* Category Filters */}
        <div className="px-4 py-2 border-b border-slate-800/70 flex items-center gap-1.5 overflow-x-auto font-mono text-[10px] uppercase tracking-wider shrink-0">
          {CATEGORIES.map((c) => {
            const active = category === c.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setCategory(c.id)}
                className={`px-2.5 py-1 rounded-full border whitespace-nowrap cursor-pointer transition-colors ${
                  active
                    ? 'bg-cyan-400 text-slate-950 border-cyan-400 font-bold'
                    : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-cyan-400'
                }`}
              >
                {c.label}
              </button>
            );
          })}
        </div>

        {/* Quick Actions */}
        <div className="px-4 py-2 border-b border-slate-800/80 flex flex-wrap gap-1.5 font-mono text-[11px] shrink-0">
          <button
            type="button"
            onClick={toggleTheme}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900 border border-slate-700 hover:border-cyan-400 text-slate-200 cursor-pointer transition-colors"
          >
            {theme === 'dark' ? <Sun className="w-3.5 h-3.5 text-amber-300" /> : <Moon className="w-3.5 h-3.5 text-cyan-300" />}
            <span>Theme</span>
          </button>
          <button
            type="button"
            onClick={copyLink}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900 border border-slate-700 hover:border-cyan-400 text-slate-200 cursor-pointer transition-colors"
          >
            {copiedUrl ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Share2 className="w-3.5 h-3.5 text-cyan-300" />}
            <span>{copiedUrl ? 'Copied' : 'Share'}</span>
          </button>
          <a
            href="/account/cart"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900 border border-slate-700 hover:border-amber-400 text-amber-300 transition-colors"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Cart ({cartCount})</span>
          </a>
          <a
            href="/agents/llms.txt"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-slate-900 border border-slate-700 hover:border-emerald-400 text-emerald-300 transition-colors"
          >
            <span>llms.txt</span>
          </a>
        </div>

        {/* Scrollable Results with Explicit URL */}
        <ul className="flex-1 overflow-y-auto p-2.5 space-y-1">
          {results.length === 0 ? (
            <li className="py-12 text-center font-mono text-xs text-slate-400">
              No matching content found for “{query}”.
            </li>
          ) : (
            results.map((item, idx) => (
              <li key={item.id}>
                <a
                  href={item.url}
                  onClick={onClose}
                  onMouseEnter={() => setActiveIdx(idx)}
                  className={`block px-3.5 py-2.5 rounded-xl text-xs font-mono transition-colors ${
                    idx === activeIdx
                      ? 'bg-slate-800/80 border border-cyan-500/40'
                      : 'border border-transparent hover:bg-slate-800/60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-100 font-semibold truncate">{item.title}</span>
                    <span className="px-2 py-0.5 rounded-full bg-slate-900 border border-slate-700 text-[9px] uppercase tracking-wider text-slate-400 shrink-0">
                      {item.category}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center gap-1.5 text-[10px] text-cyan-300 truncate">
                    <Link2 className="w-3 h-3 shrink-0 opacity-75" />
                    <span className="truncate">{item.url}</span>
                  </div>
                  {item.snippet && item.snippet !== item.url && (
                    <p className="mt-1 text-[11px] text-slate-400 line-clamp-1 font-sans">
                      {item.snippet}
                    </p>
                  )}
                </a>
              </li>
            ))
          )}
        </ul>
      </div>
    </div>,
    document.body,
  );
};

export default SearchModal;
