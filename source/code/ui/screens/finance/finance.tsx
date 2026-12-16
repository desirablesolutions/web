import React, { useMemo, useState } from 'react';
import { confSurface, resolveContentSource } from '@/configs/surface';
import { composeViewStyles, globalStyles } from '@/configs/styles';
import { useTelemetryStore } from '@/stores/telemetry';
import { asset } from '@/utils/assets';
import { Download, Search, ShieldCheck } from 'lucide-react';

interface LedgerEntry {
  id: string;
  date: string;
  type: 'INFLOW' | 'OUTFLOW';
  category: string;
  description: string;
  amountUsd: number;
  hash: string;
}

interface FinanceDataset {
  founderCapUsd: number;
  founderCapNote: string;
  allocations: Array<{ category: string; pct: number; color: string }>;
  ledger: LedgerEntry[];
}

interface FinanceConf {
  badge: string;
  titleLead: string;
  titleAccent: string;
  subtitle: string;
}

const viewConf = confSurface.resolveView<FinanceConf>('finance');
const data = resolveContentSource<FinanceDataset>('finance');

export const FinanceLedgerView: React.FC = () => {
  const content = viewConf.props;
  const vStyle = composeViewStyles('finance', { outer: 'relative w-full', inner: 'mx-auto' });
  const { formatAmount } = useTelemetryStore();
  const [cat, setCat] = useState('ALL');
  const [query, setQuery] = useState('');

  const categories = useMemo(
    () => ['ALL', ...Array.from(new Set((data.ledger ?? []).map((t) => t.category)))],
    [],
  );

  const totals = useMemo(() => {
    let inflow = 0;
    let outflow = 0;
    for (const tx of data.ledger ?? []) {
      if (tx.amountUsd >= 0) inflow += tx.amountUsd;
      else outflow += Math.abs(tx.amountUsd);
    }
    return { inflow, outflow, balance: inflow - outflow };
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (data.ledger ?? []).filter((tx) => {
      if (cat !== 'ALL' && tx.category !== cat) return false;
      if (!q) return true;
      return (
        tx.id.toLowerCase().includes(q) ||
        tx.description.toLowerCase().includes(q) ||
        tx.category.toLowerCase().includes(q)
      );
    });
  }, [cat, query]);

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'logos-os-open-ledger.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className={vStyle.outer}>
      <div className={vStyle.inner}>
        <header className="pt-5 sm:pt-8 pb-8 border-b border-slate-800/80 mb-8 text-center">
          <div className={`${globalStyles.badgePill} mb-5`}>
            <img src={asset('logo')} alt="" className="w-3.5 h-3.5 object-contain" />
            <span>{content.badge}</span>
          </div>
          <h1 className={globalStyles.displayH1}>
            {content.titleLead}{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-emerald-300 to-amber-300">
              {content.titleAccent}
            </span>
          </h1>
          <p className={`mt-4 ${globalStyles.proseLead} max-w-3xl mx-auto`}>{content.subtitle}</p>
        </header>

        {/* Founder Stipend Cap Banner */}
        <div className="mb-8 p-5 rounded-3xl surface border border-amber-400/40 flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <div className="font-mono text-xs font-bold uppercase tracking-wider text-amber-300">
              Founder Personal Draw Cap: {formatAmount(data.founderCapUsd)} / Year (For Life)
            </div>
            <p className="text-sm text-slate-300 leading-relaxed">{data.founderCapNote}</p>
          </div>
        </div>

        {/* KPI Totals */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8 font-mono">
          <div className="p-5 rounded-2xl surface border border-emerald-500/30">
            <div className="text-[10px] uppercase tracking-widest text-slate-400">Total Inflows</div>
            <div className="mt-1 text-2xl font-bold text-emerald-300">{formatAmount(totals.inflow)}</div>
          </div>
          <div className="p-5 rounded-2xl surface border border-rose-500/30">
            <div className="text-[10px] uppercase tracking-widest text-slate-400">Total Outflows</div>
            <div className="mt-1 text-2xl font-bold text-rose-300">{formatAmount(totals.outflow)}</div>
          </div>
          <div className="p-5 rounded-2xl surface border border-cyan-500/30">
            <div className="text-[10px] uppercase tracking-widest text-slate-400">Commons Treasury Balance</div>
            <div className="mt-1 text-2xl font-bold text-cyan-300">{formatAmount(totals.balance)}</div>
          </div>
        </div>

        {/* Target Allocation Bar */}
        <section className="mb-8 p-6 rounded-3xl surface border border-slate-800 space-y-3">
          <div className="flex items-center justify-between font-mono text-xs">
            <span className="uppercase tracking-widest text-cyan-300">Target Commons Allocation</span>
            <button
              type="button"
              onClick={exportJson}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-slate-700 hover:border-cyan-400 text-slate-300 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Ledger JSON</span>
            </button>
          </div>
          <div className="h-3 rounded-full overflow-hidden flex bg-slate-900">
            {data.allocations.map((a) => (
              <div key={a.category} className={a.color} style={{ width: `${a.pct}%` }} title={`${a.category}: ${a.pct}%`} />
            ))}
          </div>
          <div className="flex flex-wrap gap-3 font-mono text-[11px] text-slate-300 pt-1">
            {data.allocations.map((a) => (
              <span key={a.category} className="inline-flex items-center gap-1.5">
                <span className={`w-2.5 h-2.5 rounded-full ${a.color}`} />
                <span>{a.category} ({a.pct}%)</span>
              </span>
            ))}
          </div>
        </section>

        {/* Filter & Search Ledger */}
        <div className="mb-5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5 font-mono text-[10px] uppercase tracking-wider">
            {categories.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCat(c)}
                className={`px-3 py-1.5 rounded-full border cursor-pointer transition-colors ${
                  cat === c
                    ? 'bg-cyan-400 text-slate-950 border-cyan-400 font-bold'
                    : 'surface border-slate-700 text-slate-300 hover:border-cyan-400'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
          <div className="relative sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search ledger..."
              aria-label="Search open ledger"
              className="w-full pl-9 pr-3 py-1.5 rounded-full surface border border-slate-700 font-mono text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
            />
          </div>
        </div>

        {/* Ledger Rows */}
        <div className="space-y-2.5">
          {filtered.map((tx) => (
            <div
              key={tx.id}
              className="p-4 rounded-2xl surface border border-slate-800 flex flex-wrap items-center justify-between gap-3 font-mono text-xs"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 text-[10px] text-slate-400">
                  <span className="text-cyan-300 font-bold">{tx.id}</span>
                  <span>{tx.date}</span>
                  <span className="px-2 py-0.5 rounded-full bg-slate-900 border border-slate-700">{tx.category}</span>
                  <span className="text-slate-500">{tx.hash}</span>
                </div>
                <div className="mt-1 text-slate-100 font-sans text-sm">{tx.description}</div>
              </div>
              <div className={`text-sm font-bold shrink-0 ${tx.amountUsd >= 0 ? 'text-emerald-300' : 'text-rose-300'}`}>
                {tx.amountUsd >= 0 ? '+' : '-'}{formatAmount(Math.abs(tx.amountUsd))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default FinanceLedgerView;
