import React, { useMemo, useState } from 'react';
import { confSurface, resolveContentSource } from '@/configs/surface';
import { globalStyles, viewStyles } from '@/configs/styles';
import { resolveItems } from '@/libs/conf';
import { asset } from '@/utils/assets';
import { hrefFor } from '@/routes/routes';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  Clock,
  FileCode2,
  GitCommit,
  Layers,
  Search,
  Sparkles,
} from 'lucide-react';

export interface UpdateEntry {
  id: string;
  version: string;
  date: string;
  component: string;
  status: 'shipped' | 'in-progress' | 'planned';
  title: string;
  summary: string;
  highlights: string[];
  commit: string;
  repo?: string;
}

interface UpdatePostDetail {
  id: string;
  readingMinutes: number;
  tldr: string;
  intro: string;
  stats: Array<{ label: string; value: string }>;
  changes: Array<{ type: 'added' | 'changed' | 'fixed'; text: string }>;
  code?: { label: string; language: string; body: string };
  files: string[];
  repo: string;
}

interface UpdatesContent {
  badge: string;
  titleLead: string;
  titleAccent: string;
  subtitle: string;
  searchPlaceholder: string;
}

const updatesView = confSurface.resolveView<UpdatesContent>('updates');
const DEFAULT_ITEMS = resolveItems<UpdateEntry>(updatesView);
const updatesPostData = resolveContentSource<{ posts: UpdatePostDetail[] }>('updates');

const STATUS_STYLE: Record<
  UpdateEntry['status'],
  { label: string; dot: string; pill: string; icon: React.ComponentType<{ className?: string }> }
> = {
  shipped: {
    label: 'SHIPPED',
    dot: 'bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.8)]',
    pill: 'text-emerald-300 border-emerald-500/40 bg-emerald-950/60',
    icon: CheckCircle2,
  },
  'in-progress': {
    label: 'IN PROGRESS',
    dot: 'bg-cyan-400 shadow-[0_0_12px_rgba(56,189,248,0.8)] animate-pulse',
    pill: 'text-cyan-300 border-cyan-500/40 bg-cyan-950/60',
    icon: Sparkles,
  },
  planned: {
    label: 'PLANNED',
    dot: 'bg-amber-400 shadow-[0_0_12px_rgba(251,191,36,0.7)]',
    pill: 'text-amber-300 border-amber-500/40 bg-amber-950/60',
    icon: Clock,
  },
};

const CHANGE_BADGE: Record<UpdatePostDetail['changes'][number]['type'], string> = {
  added: 'bg-emerald-950/70 border-emerald-500/40 text-emerald-300',
  changed: 'bg-cyan-950/70 border-cyan-500/40 text-cyan-300',
  fixed: 'bg-amber-950/70 border-amber-500/40 text-amber-300',
};

export interface UpdatesTimelineViewProps {
  content?: UpdatesContent;
  items?: UpdateEntry[];
  routePath?: string;
}

export const UpdatesTimelineView: React.FC<UpdatesTimelineViewProps> = ({
  content = updatesView.props,
  items = DEFAULT_ITEMS,
  routePath,
}) => {
  const [activeComponent, setActiveComponent] = useState<string>('ALL');
  const [activeStatus, setActiveStatus] = useState<string>('ALL');
  const [query, setQuery] = useState('');
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(items.slice(0, 2).map((item) => [item.id, true])),
  );

  const vStyle = viewStyles('updates');

  // Detect `/updates/<slug>` detail route
  const currentPath =
    routePath ??
    (typeof window !== 'undefined' ? window.location.pathname : '/updates');
  const segments = currentPath.replace(/^\/+|\/+$/g, '').split('/');
  const activeSlug = segments[0] === 'updates' && segments[1] ? segments[1] : null;
  const activeIdx = activeSlug ? items.findIndex((i) => i.id === activeSlug) : -1;
  const activeItem = activeIdx >= 0 ? items[activeIdx] : null;
  const activePost = activeItem
    ? updatesPostData.posts.find((p) => p.id === activeItem.id) ?? null
    : null;

  const components = useMemo(
    () => ['ALL', ...Array.from(new Set(items.map((i) => i.component)))],
    [items],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (activeComponent !== 'ALL' && item.component !== activeComponent) return false;
      if (activeStatus !== 'ALL' && item.status !== activeStatus) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.component.toLowerCase().includes(q) ||
        item.version.toLowerCase().includes(q) ||
        item.commit.toLowerCase().includes(q) ||
        item.highlights.some((h) => h.toLowerCase().includes(q))
      );
    });
  }, [items, activeComponent, activeStatus, query]);

  const toggleExpand = (id: string) =>
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));

  /* ── Rich Blog-Post Update Detail View (/updates/<id>) ── */
  if (activeItem) {
    const st = STATUS_STYLE[activeItem.status];
    const StatusIcon = st.icon;
    const prevItem = items[(activeIdx - 1 + items.length) % items.length];
    const nextItem = items[(activeIdx + 1) % items.length];
    const repoName = activePost?.repo ?? activeItem.repo ?? 'web';
    const gitHref = `${hrefFor('git')}?repo=${encodeURIComponent(repoName)}&commit=${encodeURIComponent(activeItem.commit)}`;

    return (
      <article className="max-w-4xl mx-auto px-4 sm:px-6 pb-24">
        {/* Top Navigation Bar */}
        <div className="pt-8 pb-6 mb-8 border-b border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
          <a
            href="/updates"
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl surface border border-slate-700/70 hover:border-slate-400/60 font-mono text-xs text-slate-300 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>All Updates</span>
          </a>

          <div className="flex items-center gap-2 font-mono text-[11px]">
            {prevItem && (
              <a
                href={`/updates/${prevItem.id}`}
                className="px-3 py-1.5 rounded-xl surface border border-slate-700/70 text-slate-300 hover:text-white transition-colors"
              >
                ← {prevItem.version}
              </a>
            )}
            {nextItem && (
              <a
                href={`/updates/${nextItem.id}`}
                className="px-3 py-1.5 rounded-xl surface border border-slate-700/70 text-slate-300 hover:text-white transition-colors"
              >
                {nextItem.version} →
              </a>
            )}
          </div>
        </div>

        {/* Blog Post Header */}
        <header className="mb-10">
          <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-wider mb-4">
            <span className="px-3 py-1 rounded-full bg-cyan-950/80 border border-cyan-500/40 text-cyan-300 font-bold">
              {activeItem.version}
            </span>
            <span className="px-3 py-1 rounded-full bg-purple-950/70 border border-purple-500/40 text-purple-300">
              {activeItem.component}
            </span>
            <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full border ${st.pill}`}>
              <StatusIcon className="w-3 h-3" />
              {st.label}
            </span>
            <a
              href={gitHref}
              className="inline-flex items-center gap-1 px-3 py-1 rounded-full surface border border-cyan-500/35 text-cyan-300 hover:border-cyan-300 transition-colors"
            >
              <GitCommit className="w-3.5 h-3.5" />
              <span>{activeItem.commit}</span>
              <ArrowUpRight className="w-3 h-3" />
            </a>
          </div>

          <h1 className={globalStyles.displayH1}>{activeItem.title}</h1>

          <div className="mt-4 flex flex-wrap items-center gap-4 font-mono text-xs text-slate-400">
            <time dateTime={activeItem.date}>{activeItem.date}</time>
            <span>·</span>
            <span>{activePost?.readingMinutes ?? 4} MIN READ</span>
            <span>·</span>
            <span>REPO: logos-os/{repoName}</span>
          </div>
        </header>

        {/* TL;DR Summary Box */}
        <section className={`${globalStyles.panel} p-6 sm:p-7 mb-8`}>
          <div className="font-mono text-[10px] uppercase tracking-widest text-cyan-400 mb-2">
            RELEASE SUMMARY · TL;DR
          </div>
          <p className="font-serif text-lg sm:text-xl text-slate-100 leading-relaxed">
            {activePost?.tldr ?? activeItem.summary}
          </p>
        </section>

        {/* Key Stats Strip */}
        {activePost?.stats && activePost.stats.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
            {activePost.stats.map((s) => (
              <div key={s.label} className={`${globalStyles.card} p-5`}>
                <div className="font-mono text-2xl sm:text-3xl font-black text-slate-100">
                  {s.value}
                </div>
                <div className="mt-1 font-mono text-[11px] uppercase tracking-wider text-slate-400">
                  {s.label}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Narrative Context */}
        {activePost?.intro && (
          <section className="mb-10 space-y-4">
            <h2 className={globalStyles.displayH2}>Architectural Context</h2>
            <p className="font-serif text-base sm:text-lg text-slate-200 leading-relaxed">
              {activePost.intro}
            </p>
          </section>
        )}

        {/* Detailed Changelog Breakdown */}
        <section className={`${globalStyles.panel} p-6 sm:p-8 mb-10`}>
          <h2 className={`${globalStyles.displayH2} mb-5`}>What Changed</h2>
          <ul className="space-y-3">
            {(
              activePost?.changes ??
              activeItem.highlights.map((text) => ({ type: 'added' as const, text }))
            ).map((chg, idx) => (
              <li
                key={idx}
                className="p-4 rounded-xl surface border border-slate-800/80 flex flex-col sm:flex-row sm:items-start gap-3"
              >
                <span
                  className={`px-2.5 py-0.5 rounded-full border font-mono text-[10px] font-bold uppercase tracking-wider w-fit shrink-0 ${CHANGE_BADGE[chg.type]}`}
                >
                  {chg.type}
                </span>
                <span className="text-sm sm:text-base text-slate-200 leading-relaxed">
                  {chg.text}
                </span>
              </li>
            ))}
          </ul>
        </section>

        {/* Code / Spec Snapshot */}
        {activePost?.code && (
          <section className={`${globalStyles.panel} overflow-hidden mb-10`}>
            <div className="px-5 py-3 border-b border-slate-800/80 flex items-center justify-between font-mono text-xs text-slate-300 bg-slate-950/40">
              <span>{activePost.code.label}</span>
              <span className="px-2 py-0.5 rounded-md bg-slate-800 text-[10px] uppercase text-cyan-300">
                {activePost.code.language}
              </span>
            </div>
            <pre className="p-5 overflow-x-auto font-mono text-xs sm:text-sm leading-6 text-slate-200 bg-slate-950/60">
              <code>{activePost.code.body}</code>
            </pre>
          </section>
        )}

        {/* Touched Files & Audit CTA */}
        <section className={`${globalStyles.panel} p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6`}>
          <div>
            <div className="font-mono text-[10px] uppercase tracking-widest text-slate-400 mb-2">
              KEY MODULES &amp; FILES
            </div>
            <div className="flex flex-wrap gap-2">
              {(activePost?.files ?? []).map((f) => (
                <span
                  key={f}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg surface border border-slate-700/70 font-mono text-xs text-slate-300"
                >
                  <FileCode2 className="w-3.5 h-3.5 text-cyan-400" />
                  {f}
                </span>
              ))}
            </div>
          </div>

          <a
            href={gitHref}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-400 text-slate-950 font-mono text-xs font-bold uppercase tracking-wider hover:bg-cyan-300 transition-colors shrink-0"
          >
            <span>Audit Commit in Git</span>
            <ArrowUpRight className="w-4 h-4" />
          </a>
        </section>
      </article>
    );
  }

  const shippedCount = items.filter((i) => i.status === 'shipped').length;
  const activeCount = items.filter((i) => i.status === 'in-progress').length;

  return (
    <div className={vStyle.shell}>
      {/* Masthead */}
      <header className="relative text-center pt-5 sm:pt-8 pb-8">
        <div className={`${globalStyles.badgePill} mb-5`}>
          <img
            src={asset('logo')}
            alt=""
            className="w-3.5 h-3.5 object-contain filter drop-shadow-[0_0_4px_rgba(56,189,248,0.9)]"
          />
          <span>{content.badge}</span>
        </div>

        <h1 className="font-['Cinzel',serif] text-4xl sm:text-6xl font-black tracking-tight text-slate-100 uppercase leading-[1.08]">
          {content.titleLead}{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-sky-200 to-amber-300">
            {content.titleAccent}
          </span>
        </h1>

        <p className="mt-4 text-sm sm:text-base font-mono text-slate-300 max-w-2xl mx-auto leading-relaxed">
          {content.subtitle}
        </p>

        {/* Telemetry Summary Strip */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5 font-mono text-[10px] uppercase tracking-wider">
          <span className="px-3 py-1 rounded-full surface border border-slate-700/70 text-slate-300">
            {items.length} MILESTONES
          </span>
          <span className="px-3 py-1 rounded-full surface border border-emerald-500/40 text-emerald-300">
            {shippedCount} SHIPPED
          </span>
          <span className="px-3 py-1 rounded-full surface border border-cyan-500/40 text-cyan-300">
            {activeCount} IN PROGRESS
          </span>
          <span className="px-3 py-1 rounded-full surface border border-purple-500/40 text-purple-300">
            {components.length - 1} COMPONENTS
          </span>
        </div>
      </header>

      {/* Sticky Floating Glass Filter Bar */}
      <div className="aa-sticky-filter sticky top-28 sm:top-36 z-30 my-6">
        <div className="aa-filterbar px-4 sm:px-5 py-3 rounded-3xl lg:rounded-full surface backdrop-blur-2xl border border-cyan-500/30 shadow-[0_12px_40px_rgba(0,0,0,0.45),inset_0_1px_1px_rgba(255,255,255,0.14)]">
          <div className="flex flex-col lg:flex-row items-center gap-3 justify-between">
            <div className="flex flex-wrap items-center justify-center gap-1.5">
              {components.map((comp) => {
                const active = activeComponent === comp;
                return (
                  <button
                    key={comp}
                    type="button"
                    onClick={() => setActiveComponent(comp)}
                    className={`px-3 py-1.5 rounded-full font-mono text-[10px] uppercase tracking-wider whitespace-nowrap transition-all cursor-pointer ${
                      active
                        ? 'bg-cyan-400 text-slate-950 font-bold shadow-[0_0_16px_rgba(56,189,248,0.35)]'
                        : 'surface border border-slate-700/70 text-slate-300 hover:text-cyan-300 hover:border-cyan-500/40'
                    }`}
                  >
                    {comp}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 w-full lg:w-auto justify-center">
              <div className="flex items-center gap-1">
                {(['ALL', 'shipped', 'in-progress', 'planned'] as const).map((st) => {
                  const active = activeStatus === st;
                  return (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setActiveStatus(st)}
                      className={`px-2.5 py-1 rounded-full font-mono text-[9px] uppercase tracking-wider transition-all cursor-pointer ${
                        active
                          ? 'bg-slate-100 text-slate-950 font-bold'
                          : 'border border-slate-700/70 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {st === 'ALL' ? 'ALL' : STATUS_STYLE[st].label}
                    </button>
                  );
                })}
              </div>

              <div className="relative w-full sm:w-56">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={content.searchPlaceholder}
                  aria-label="Search updates timeline"
                  className="w-full pl-9 pr-3 py-1.5 rounded-full surface border border-slate-700/70 text-xs font-mono text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Vertical Timeline */}
      {filtered.length === 0 ? (
        <div className="py-20 text-center surface rounded-3xl border border-slate-800">
          <Layers className="w-8 h-8 text-slate-500 mx-auto mb-3" />
          <p className="font-mono text-sm text-slate-400">NO UPDATES MATCH THAT FILTER</p>
          <button
            type="button"
            onClick={() => {
              setActiveComponent('ALL');
              setActiveStatus('ALL');
              setQuery('');
            }}
            className="mt-4 px-4 py-2 rounded-full border border-cyan-500/40 font-mono text-xs text-cyan-300 hover:bg-cyan-950/60 transition-colors cursor-pointer"
          >
            RESET FILTERS
          </button>
        </div>
      ) : (
        <div className="relative mt-10 pl-6 sm:pl-10">
          {/* Vertical Spine */}
          <div
            aria-hidden="true"
            className="absolute left-2.5 sm:left-4 top-2 bottom-2 w-[2px] bg-gradient-to-b from-cyan-400 via-purple-500/60 to-amber-400/40"
          />

          <ol className="space-y-6">
            {filtered.map((item) => {
              const st = STATUS_STYLE[item.status];
              const StatusIcon = st.icon;
              const expanded = !!expandedIds[item.id];
              const postHref = `/updates/${item.id}`;

              return (
                <li key={item.id} className="relative">
                  {/* Timeline Node */}
                  <span
                    aria-hidden="true"
                    className={`absolute -left-[22px] sm:-left-[31px] top-6 w-3.5 h-3.5 rounded-full border-2 border-slate-950 ${st.dot}`}
                  />

                  <article className="rounded-3xl surface border border-slate-700/70 hover:border-cyan-500/40 backdrop-blur-xl transition-all duration-300 overflow-hidden shadow-[0_8px_32px_rgba(0,0,0,0.35)]">
                    <div
                      onClick={() => toggleExpand(item.id)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          toggleExpand(item.id);
                        }
                      }}
                      aria-expanded={expanded}
                      className="w-full text-left p-5 sm:p-6 cursor-pointer"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                        <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-wider">
                          <span className="px-2.5 py-0.5 rounded-full bg-cyan-950/80 border border-cyan-500/40 text-cyan-300 font-bold">
                            {item.version}
                          </span>
                          <span className="px-2.5 py-0.5 rounded-full bg-purple-950/70 border border-purple-500/40 text-purple-300">
                            {item.component}
                          </span>
                          <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border ${st.pill}`}>
                            <StatusIcon className="w-3 h-3" />
                            {st.label}
                          </span>
                        </div>

                        <div className="flex items-center gap-2.5 font-mono text-[11px] text-slate-400">
                          <a
                            href={`${hrefFor('git')}?repo=${encodeURIComponent(item.repo ?? 'web')}&commit=${encodeURIComponent(item.commit)}`}
                            onClick={(e) => e.stopPropagation()}
                            title={`Inspect ${item.commit} in logos-os/${item.repo ?? 'web'}`}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full border border-cyan-500/30 bg-cyan-950/40 text-cyan-300 hover:border-cyan-400 hover:bg-cyan-900/50 transition-colors"
                          >
                            <GitCommit className="w-3.5 h-3.5 text-cyan-400/90" />
                            <span>{item.commit}</span>
                            <ArrowUpRight className="w-3 h-3 opacity-80" />
                          </a>
                          <a
                            href={postHref}
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-950 font-bold hover:bg-cyan-300 transition-colors"
                          >
                            <span>READ POST</span>
                            <ArrowRight className="w-3 h-3" />
                          </a>
                          <time dateTime={item.date}>{item.date}</time>
                          <ChevronDown
                            className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${
                              expanded ? 'rotate-180 text-cyan-300' : ''
                            }`}
                          />
                        </div>
                      </div>

                      <h2 className="font-['Cinzel',serif] text-xl sm:text-2xl font-bold text-slate-100">
                        <a
                          href={postHref}
                          onClick={(e) => e.stopPropagation()}
                          className="hover:text-cyan-300 transition-colors"
                        >
                          {item.title}
                        </a>
                      </h2>
                      <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                        {item.summary}
                      </p>
                    </div>

                    {expanded && item.highlights.length > 0 && (
                      <div className="px-5 sm:px-6 pb-6 pt-3 border-t border-slate-800/70 animate-[fadeIn_0.2s_ease-out]">
                        <div className="text-[10px] font-mono uppercase tracking-widest text-cyan-400 mb-2.5">
                          KEY CHANGES
                        </div>
                        <ul className="space-y-2">
                          {item.highlights.map((hl, i) => (
                            <li key={i} className="flex items-start gap-2.5 text-xs sm:text-sm font-mono text-slate-300">
                              <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-cyan-400 shrink-0" />
                              <span>{hl}</span>
                            </li>
                          ))}
                        </ul>
                        <div className="mt-4 pt-3 border-t border-slate-800/60 flex flex-wrap items-center justify-between gap-2">
                          <span className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                            SOURCE: logos-os/{item.repo ?? 'web'} @ {item.commit}
                          </span>
                          <div className="flex flex-wrap items-center gap-2">
                            <a
                              href={`${hrefFor('git')}?repo=${encodeURIComponent(item.repo ?? 'web')}&commit=${encodeURIComponent(item.commit)}`}
                              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full surface border border-cyan-500/40 hover:border-cyan-400 font-mono text-[10px] uppercase tracking-wider text-cyan-300 hover:text-cyan-200 transition-colors"
                            >
                              <span>AUDIT CODE IN GIT</span>
                              <ArrowUpRight className="w-3 h-3" />
                            </a>
                            <a
                              href={postHref}
                              className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-cyan-400 text-slate-950 font-mono text-[10px] font-bold uppercase tracking-wider hover:bg-cyan-300 transition-colors"
                            >
                              <span>FULL RELEASE POST</span>
                              <ArrowRight className="w-3 h-3" />
                            </a>
                          </div>
                        </div>
                      </div>
                    )}
                  </article>
                </li>
              );
            })}
          </ol>
        </div>
      )}
    </div>
  );
};

export default UpdatesTimelineView;
