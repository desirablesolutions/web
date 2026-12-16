import React, { useMemo, useState } from 'react';
import { confSurface, resolveContentSource } from '@/configs/surface';
import { composeViewStyles, globalStyles } from '@/configs/styles';
import { asset } from '@/utils/assets';
import { ArrowRight, ShieldCheck, Users } from 'lucide-react';

interface Department {
  id: string;
  category: string;
  name: string;
  replaces: string;
  compensation: string;
  summary: string;
}

interface ContributorsDataset {
  covenant: string;
  departments: Department[];
}

interface ContributorsConf {
  badge: string;
  titleLead: string;
  titleAccent: string;
  subtitle: string;
}

const viewConf = confSurface.resolveView<ContributorsConf>('contributors');
const data = resolveContentSource<ContributorsDataset>('contributors');

export const ContributorsView: React.FC = () => {
  const content = viewConf.props;
  const vStyle = composeViewStyles('contributors', { outer: 'relative w-full', inner: 'mx-auto' });
  const [cat, setCat] = useState<string>('ALL');

  const categories = useMemo(
    () => ['ALL', ...Array.from(new Set((data.departments ?? []).map((d) => d.category)))],
    [],
  );

  const visible = useMemo(
    () => (cat === 'ALL' ? data.departments : data.departments.filter((d) => d.category === cat)),
    [cat],
  );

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

          <div className="mt-6 max-w-3xl mx-auto p-4 rounded-2xl surface border border-emerald-500/35 font-mono text-xs text-emerald-200 flex items-start gap-2.5 text-left">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <span>{data.covenant}</span>
          </div>
        </header>

        {/* Department Filter */}
        <div className="mb-8 flex flex-wrap items-center justify-center gap-1.5 font-mono text-[10px] uppercase tracking-wider">
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCat(c)}
              className={`px-3 py-1.5 rounded-full border cursor-pointer transition-colors ${
                cat === c
                  ? 'bg-cyan-400 text-slate-950 border-cyan-400 font-bold'
                  : 'surface border-slate-700/80 text-slate-300 hover:border-cyan-400'
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        {/* 14 Decentralized Departments Grid */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {visible.map((dept, idx) => (
            <article
              key={dept.id}
              className="p-6 rounded-3xl surface border border-slate-800 hover:border-cyan-400/50 transition-all flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-wider mb-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-cyan-950/70 border border-cyan-500/35 text-cyan-300">
                    {dept.category}
                  </span>
                  <span className="text-slate-500">DEPT {String(idx + 1).padStart(2, '0')}</span>
                </div>
                <h2 className="font-['Cinzel',serif] text-xl font-bold text-slate-100">{dept.name}</h2>
                <div className="mt-1 font-mono text-[11px] text-rose-300/90">
                  Replaces: {dept.replaces}
                </div>
                <p className="mt-3 text-sm text-slate-300 leading-relaxed">{dept.summary}</p>
              </div>
              <div className="pt-3 border-t border-slate-800/80 font-mono text-[11px] text-amber-300">
                {dept.compensation}
              </div>
            </article>
          ))}
        </section>

        {/* Bottom CTA */}
        <div className="mt-12 p-6 sm:p-8 rounded-3xl surface border border-cyan-500/35 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Users className="w-6 h-6 text-cyan-400 shrink-0" />
            <div>
              <div className="font-['Cinzel',serif] text-lg font-bold text-slate-100">
                Ready to Converge on Sovereign Infrastructure?
              </div>
              <p className="font-mono text-xs text-slate-400">
                Inspect our transparent funding bar and open operating ledger.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <a
              href="/funding"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-cyan-400 text-slate-950 font-mono text-xs font-bold uppercase tracking-wider hover:bg-cyan-300 transition-colors"
            >
              <span>Funding</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
            <a
              href="/finance"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-emerald-400/50 text-emerald-300 font-mono text-xs uppercase tracking-wider hover:border-emerald-300 transition-colors"
            >
              <span>Open Ledger</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContributorsView;
