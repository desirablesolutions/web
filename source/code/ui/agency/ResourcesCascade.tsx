'use client';

import React, { useMemo, useState } from 'react';
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  useReactTable,
} from '@tanstack/react-table';
import { ArrowUpRight, FileText, Search } from 'lucide-react';
import { loadModule } from '@/configs/loader';
import { soundFX } from '@/ui/agency/SoundEffects';

interface ResourceItem {
  id: string;
  title: string;
  tag: string;
  href: string;
  cat?: string;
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

const columnHelper = createColumnHelper<ResourceItem>();

export const ResourcesCascade: React.FC = () => {
  const conf = loadModule<{ props: ResourcesProps }>('resources').props;
  const [catId, setCatId] = useState<string>('all');
  const [globalFilter, setGlobalFilter] = useState('');

  const data = useMemo(
    () =>
      catId === 'all'
        ? conf.categories.flatMap((c) => c.items.map((i) => ({ ...i, cat: c.name })))
        : (conf.categories.find((c) => c.id === catId)?.items || []).map((i) => ({
            ...i,
            cat: conf.categories.find((c) => c.id === catId)?.name || '',
          })),
    [catId, conf.categories],
  );

  const columns = useMemo(
    () => [
      columnHelper.accessor('tag', {
        header: 'Type',
        cell: (info) => (
          <span className="ds-mono text-[10px] px-2.5 py-0.5 rounded-full bg-[#2563eb]/15 text-[#2563eb] font-semibold">
            {info.getValue()}
          </span>
        ),
      }),
      columnHelper.accessor('title', {
        header: 'Resource',
        cell: (info) => (
          <span className="font-medium text-sm text-zinc-100 light:text-zinc-900">{info.getValue()}</span>
        ),
      }),
      columnHelper.accessor('cat', {
        header: 'Category',
        cell: (info) => (
          <span className="ds-mono text-[11px] text-zinc-400 light:text-zinc-600">{info.getValue()}</span>
        ),
      }),
      columnHelper.accessor('href', {
        header: '',
        cell: (info) => (
          <a
            href={info.getValue()}
            onClick={() => soundFX.pop()}
            className="inline-flex items-center gap-1 ds-mono text-xs text-[#2563eb] hover:underline"
          >
            Open <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
        ),
      }),
    ],
    [],
  );

  const table = useReactTable({
    data,
    columns,
    state: { globalFilter },
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
  });

  const totalCount = conf.categories.reduce((acc, c) => acc + c.items.length, 0);

  return (
    <section className="py-16 px-4 sm:px-8 max-w-7xl mx-auto space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="ds-mono text-xs uppercase tracking-[0.2em] text-[#2563eb] inline-flex items-center gap-1.5">
            <FileText className="w-3.5 h-3.5" /> {totalCount} Verified EDN Resources · TanStack Table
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
            value={globalFilter}
            onChange={(e) => setGlobalFilter(e.target.value)}
            placeholder="Filter 100+ resources..."
            className="w-full rounded-full border border-zinc-700 light:border-zinc-300 bg-zinc-900/80 light:bg-white pl-10 pr-4 py-2 text-xs text-zinc-100 light:text-zinc-900 outline-none focus:border-[#2563eb]"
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

      <div className="rounded-2xl border border-zinc-800 light:border-zinc-200 bg-zinc-950/80 light:bg-white/90 overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            {table.getHeaderGroups().map((hg) => (
              <tr key={hg.id} className="border-b border-zinc-800 light:border-zinc-200 ds-mono text-[11px] uppercase text-zinc-400 light:text-zinc-600">
                {hg.headers.map((header) => (
                  <th key={header.id} className="py-3 px-4">
                    {flexRender(header.column.columnDef.header, header.getContext())}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody className="divide-y divide-zinc-800/70 light:divide-zinc-200">
            {table.getRowModel().rows.map((row) => (
              <tr key={row.id} className="hover:bg-white/[0.03] light:hover:bg-zinc-50 transition-colors">
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id} className="py-3 px-4">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};
