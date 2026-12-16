'use client';

import React, { useMemo, useState } from 'react';
import { ArrowUpRight, FileText, Search } from 'lucide-react';
import { loadModule } from '@/configs/loader';
import { soundFX } from '@/ui/agency/SoundEffects';

interface ResourceItem {
  id: string;
  title: string;
  tag: string;
  href: string;
}

interface ResourceCategory {
  id: string;
  name: string;
  items: ResourceItem[];
}

interface ResourcesProps {
  title: string;
  subtitle: string;
  categories: ResourceCategory[];
}

export const ResourcesCascade: React.FC = () => {
  const conf = loadModule<{ props: ResourcesProps }>('resources').props;
  const [catId, setCatId] = useState<string>('all');
  const [q, setQ] = useState('');

  const items = useMemo(() => {
    const query = q.trim().toLowerCase();
    const list =
      catId === 'all'
        ? conf.categories.flatMap((c) => c.items.map((i) => ({ ...i, cat: c.name })))
        : (conf.categories.find((c) => c.id === catId)?.items || []).map((i) => ({
            ...i,
            cat: conf.categories.find((c) => c.id === catId)?.name || '',
          }));
    return query
      ? list.filter((i) => i.title.toLowerCase().includes(query) || i.tag.toLowerCase().includes(query))
      : list;
  }, [catId, q, conf.categories]);

  const totalCount = conf.categories.reduce((acc, c) => acc + c.items.length, 0);

  return (
    <section className="py-16 px-4 sm:px-8 max-w-7xl mx-auto space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="ds-mono text-xs uppercase tracking-[0.2em] text-[#2563eb] inline-flex items-center gap-1.5">
            <FileText className="w-3.5 h-3.5" /> {totalCount} Verified EDN Resources
          </span>
          <h1 className="ds-display text-4xl sm:text-6xl text-zinc-50 light:text-zinc-950 mt-2">
            {conf.title}
          </h1>
          <p className="text-sm sm:text-base text-zinc-300 light:text-zinc-700 mt-2 max-w-2xl">
            {conf.subtitle}
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Filter 100+ resources..."
            className="w-full rounded-full border border-zinc-700 light:border-zinc-300 bg-zinc-900 light:bg-white pl-10 pr-4 py-2 text-xs text-zinc-100 light:text-zinc-900 outline-none focus:border-[#2563eb]"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => {
            setCatId('all');
            soundFX.click();
          }}
          className={`px-3 py-1 rounded-full text-xs ds-mono cursor-pointer ${
            catId === 'all'
              ? 'bg-[#2563eb] text-white font-semibold'
              : 'border border-zinc-700 light:border-zinc-300 text-zinc-300 light:text-zinc-700'
          }`}
        >
          All ({totalCount})
        </button>
        {conf.categories.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => {
              setCatId(c.id);
              soundFX.click();
            }}
            className={`px-3 py-1 rounded-full text-xs ds-mono cursor-pointer ${
              catId === c.id
                ? 'bg-[#2563eb] text-white font-semibold'
                : 'border border-zinc-700 light:border-zinc-300 text-zinc-300 light:text-zinc-700'
            }`}
          >
            {c.name}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map((item) => (
          <a
            key={item.id}
            href={item.href}
            onClick={() => soundFX.pop()}
            className="group rounded-2xl border border-zinc-800 light:border-zinc-200 bg-zinc-900/70 light:bg-white p-5 flex flex-col justify-between gap-3 hover:border-[#2563eb] transition-colors"
          >
            <div className="flex items-center justify-between">
              <span className="ds-mono text-[10px] px-2.5 py-0.5 rounded-full bg-[#2563eb]/15 text-[#2563eb] font-semibold">
                {item.tag}
              </span>
              <ArrowUpRight className="w-4 h-4 text-zinc-400 group-hover:text-[#2563eb]" />
            </div>
            <div className="font-medium text-sm text-zinc-100 light:text-zinc-900">{item.title}</div>
            <div className="ds-mono text-[10px] text-zinc-400 light:text-zinc-600">{item.cat}</div>
          </a>
        ))}
      </div>
    </section>
  );
};
