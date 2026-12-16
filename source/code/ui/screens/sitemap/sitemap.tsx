import React, { useMemo, useState } from 'react';
import { routeList, utilityRoutes } from '@/routes';
import { resolveContentSource } from '@/configs/surface';
import { globalStyles } from '@/configs/styles';
import { asset } from '@/utils/assets';
import { ArrowUpRight, ChevronDown, FileCode2, Map as MapIcon, Rss, Search } from 'lucide-react';

interface JournalEntryRef {
  id: string;
  title: string;
  description?: string;
}

interface SitemapEntry {
  id: string;
  path: string;
  title: string;
  description?: string;
  kind: 'static' | 'journal' | 'update' | 'feed';
}

interface UpdateRecord {
  id: string;
  title: string;
  summary?: string;
}

export interface SitemapViewProps {
  journalEntries?: JournalEntryRef[];
}

const updatesDataset = resolveContentSource<{ items?: UpdateRecord[] }>('updates');

function classifyRoute(path: string, id: string): string {
  if (path === '/' || ['about', 'architecture', 'economy', 'manifesto', 'updates', 'journal'].includes(id)) {
    return 'Core & Narrative';
  }
  if (path.startsWith('/roles')) return 'Roles & Human Sectors';
  if (path.startsWith('/account')) return 'Account & Telemetry';
  if (path.startsWith('/updates/')) return 'Updates & Dispatches';
  if (path.startsWith('/journal/')) return 'Journal & Field Notes';
  return 'Knowledge, Atlas & Audit';
}

export const SitemapView: React.FC<SitemapViewProps> = ({ journalEntries = [] }) => {
  const [query, setQuery] = useState('');
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    'Core & Narrative': true,
  });

  const toggleGroup = (title: string) =>
    setOpenGroups((prev) => ({ ...prev, [title]: !prev[title] }));

  const { groups, totalCount } = useMemo(() => {
    const seen = new Set<string>();
    const all: SitemapEntry[] = [];

    const pushUnique = (entry: SitemapEntry) => {
      const key = entry.path.replace(/\/+$/, '') || '/';
      if (seen.has(key)) return;
      seen.add(key);
      all.push(entry);
    };

    // 1. All registered routes from confs/routes.edn
    for (const r of routeList) {
      pushUnique({
        id: r.id,
        path: r.path,
        title: r.title ?? r.id,
        description: r.description,
        kind: 'static',
      });
    }

    // 2. All dynamic journal posts from Astro content collection
    for (const post of journalEntries) {
      pushUnique({
        id: `journal-post-${post.id}`,
        path: utilityRoutes.journalPost(post.id),
        title: post.title,
        description: post.description,
        kind: 'journal',
      });
    }

    // 3. All dynamic update detail pages from content/updates.json
    const updateItems = Array.isArray(updatesDataset?.items) ? updatesDataset.items : [];
    for (const u of updateItems) {
      pushUnique({
        id: `update-item-${u.id}`,
        path: `/updates/${u.id}`,
        title: u.title,
        description: u.summary,
        kind: 'update',
      });
    }

    // 4. Machine-readable feeds & endpoints
    for (const feed of [
      { id: 'feed-sitemap-xml', path: '/sitemap-index.xml', title: 'XML Sitemap Index', kind: 'feed' as const },
      { id: 'feed-rss', path: '/rss.xml', title: 'RSS 2.0 Syndication Feed', kind: 'feed' as const },
      { id: 'feed-robots', path: '/robots.txt', title: 'Crawler Directives (robots.txt)', kind: 'feed' as const },
    ]) {
      pushUnique(feed);
    }

    const q = query.trim().toLowerCase();
    const filtered = q
      ? all.filter(
          (e) =>
            e.path.toLowerCase().includes(q) ||
            e.title.toLowerCase().includes(q) ||
            (e.description ?? '').toLowerCase().includes(q),
        )
      : all;

    const bucketOrder = [
      'Core & Narrative',
      'Knowledge, Atlas & Audit',
      'Roles & Human Sectors',
      'Journal & Field Notes',
      'Updates & Dispatches',
      'Account & Telemetry',
      'Feeds & Machine Endpoints',
    ];

    const buckets = new Map<string, SitemapEntry[]>();
    for (const name of bucketOrder) buckets.set(name, []);

    for (const entry of filtered) {
      const groupName =
        entry.kind === 'feed'
          ? 'Feeds & Machine Endpoints'
          : entry.kind === 'journal'
          ? 'Journal & Field Notes'
          : entry.kind === 'update'
          ? 'Updates & Dispatches'
          : classifyRoute(entry.path, entry.id);
      if (!buckets.has(groupName)) buckets.set(groupName, []);
      buckets.get(groupName)!.push(entry);
    }

    return {
      totalCount: all.length,
      groups: Array.from(buckets.entries())
        .filter(([, items]) => items.length > 0)
        .map(([title, items]) => ({ title, items })),
    };
  }, [journalEntries, query]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-4 sm:pt-6 pb-24">
      <header className="pt-5 sm:pt-8 pb-8 border-b border-slate-800/80 mb-8">
        <div className={`${globalStyles.badgePill} mb-5`}>
          <img src={asset('logo')} alt="" className="w-3.5 h-3.5 object-contain" />
          <span>PROGRAMMATIC ROUTE INDEX</span>
        </div>

        <h1 className={globalStyles.displayH1}>
          SITE <span className="text-cyan-300">MAP</span>
        </h1>
        <p className={`mt-4 ${globalStyles.proseLead} max-w-2xl`}>
          Every static route, dynamic journal essay, update dispatch, sector page, and machine feed in
          LOGOS-OS — generated programmatically from{' '}
          <code className="font-mono text-cyan-300 text-sm">confs/routes.edn</code> and live content collections.
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-2.5 font-mono text-xs">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full surface border border-slate-700/70 text-slate-300">
            <MapIcon className="w-3.5 h-3.5 text-cyan-400" />
            {totalCount} GENERATED ROUTES
          </span>
          <a
            href="/sitemap-index.xml"
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full surface border border-slate-700/70 hover:border-cyan-400/60 text-cyan-300 transition-colors"
          >
            <FileCode2 className="w-3.5 h-3.5" />
            sitemap-index.xml
          </a>
          <a
            href="/rss.xml"
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full surface border border-slate-700/70 hover:border-amber-400/60 text-amber-300 transition-colors"
          >
            <Rss className="w-3.5 h-3.5" />
            rss.xml
          </a>
        </div>

        {/* Live route filter */}
        <div className="mt-6 max-w-md relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter all routes by path or title..."
            aria-label="Filter sitemap routes"
            className="w-full pl-10 pr-4 py-2.5 rounded-2xl surface border border-slate-700/80 focus:border-cyan-400/60 focus:outline-none font-mono text-xs text-slate-100 placeholder:text-slate-500"
          />
        </div>
      </header>

      <div className="space-y-4">
        {groups.map((group) => {
          const isOpen = query.trim().length > 0 || Boolean(openGroups[group.title]);
          return (
            <section key={group.title} className={`${globalStyles.panel} overflow-hidden`}>
              <button
                type="button"
                onClick={() => toggleGroup(group.title)}
                aria-expanded={isOpen}
                className="w-full flex items-center justify-between gap-3 p-5 sm:p-6 text-left cursor-pointer hover:bg-slate-800/30 transition-colors"
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <span className="font-['Cinzel',serif] text-base sm:text-lg font-bold text-slate-100 truncate">
                    {group.title}
                  </span>
                  <span className="font-mono text-[10px] px-2 py-0.5 rounded-full bg-slate-900/70 border border-slate-700/70 text-cyan-300 shrink-0">
                    {group.items.length}
                  </span>
                </span>
                <ChevronDown
                  className={`w-5 h-5 text-slate-400 shrink-0 transition-transform duration-200 ${
                    isOpen ? 'rotate-180 text-cyan-300' : ''
                  }`}
                />
              </button>

              {isOpen && (
                <div className="px-4 sm:px-6 pb-5 pt-2 border-t border-slate-800/80">
                  <ul className="grid grid-cols-1 md:grid-cols-2 gap-1.5">
                    {group.items.map((route) => (
                      <li key={route.id}>
                        <a
                          href={route.path}
                          className="group flex items-center justify-between gap-3 px-3 py-2 rounded-xl hover:bg-slate-800/50 transition-colors"
                        >
                          <div className="min-w-0">
                            <div className="font-mono text-xs font-semibold text-cyan-300 group-hover:text-cyan-200 truncate">
                              {route.path}
                            </div>
                            <div className="text-xs text-slate-400 truncate">
                              {route.title}
                            </div>
                          </div>
                          <ArrowUpRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-cyan-300 shrink-0" />
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
};

export default SitemapView;
