import React, { useState } from 'react';
import { confSurface, resolveContentSource } from '@/configs/surface';
import { composeViewStyles, globalStyles } from '@/configs/styles';
import { useTelemetryStore } from '@/stores/telemetry';
import { asset } from '@/utils/assets';
import { ArrowRight, Heart, ShieldCheck } from 'lucide-react';

interface FundingDataset {
  raisedUsd: number;
  scales: Array<{ id: string; label: string; targetUsd: number }>;
  milestones: Array<{ amountUsd: number; label: string }>;
  supporters: Array<{ id: string; name: string; role: string; amountUsd: number; date: string; note: string }>;
}

interface FundingConf {
  badge: string;
  titleLead: string;
  titleAccent: string;
  subtitle: string;
}

const viewConf = confSurface.resolveView<FundingConf>('funding');
const data = resolveContentSource<FundingDataset>('funding');

export const FundingView: React.FC = () => {
  const content = viewConf.props;
  const vStyle = composeViewStyles('funding', { outer: 'relative w-full', inner: 'mx-auto' });
  const { formatAmount } = useTelemetryStore();
  const [scaleId, setScaleId] = useState(data.scales[0]?.id ?? 'seed');

  const activeScale = data.scales.find((s) => s.id === scaleId) ?? data.scales[0]!;
  const pct = Math.min(100, Math.max(2, (data.raisedUsd / activeScale.targetUsd) * 100));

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
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-cyan-300 to-amber-300">
              {content.titleAccent}
            </span>
          </h1>
          <p className={`mt-4 ${globalStyles.proseLead} max-w-3xl mx-auto`}>{content.subtitle}</p>
        </header>

        {/* Rescalable Vertical Funding Bar + Supporters Roll */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Large Rescalable Vertical Progress Bar */}
          <section className="lg:col-span-5 p-6 rounded-3xl surface border border-emerald-500/35 space-y-5">
            <div className="space-y-2">
              <div className="font-mono text-[10px] uppercase tracking-widest text-emerald-300">
                Rescale Funding Horizon
              </div>
              <div className="grid grid-cols-2 gap-1.5 font-mono text-[10px]">
                {data.scales.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setScaleId(s.id)}
                    className={`px-2.5 py-2 rounded-xl border cursor-pointer transition-colors ${
                      scaleId === s.id
                        ? 'bg-emerald-400 text-slate-950 border-emerald-400 font-bold'
                        : 'bg-slate-950/70 border-slate-800 text-slate-300 hover:border-emerald-400/50'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-stretch gap-5 pt-2">
              {/* Vertical Bar */}
              <div className="relative w-16 sm:w-20 h-[360px] rounded-2xl bg-slate-950 border border-slate-800 overflow-hidden shrink-0 flex items-end">
                <div
                  className="w-full bg-gradient-to-t from-emerald-500 via-cyan-400 to-amber-300 transition-all duration-700"
                  style={{ height: `${pct}%` }}
                />
                <div className="absolute inset-x-0 top-3 text-center font-mono text-[10px] font-bold text-slate-200">
                  {pct.toFixed(1)}%
                </div>
              </div>

              {/* Milestone Scale Legend */}
              <div className="flex-1 flex flex-col justify-between py-1 space-y-3">
                <div>
                  <div className="font-mono text-[10px] uppercase tracking-widest text-slate-400">Raised So Far</div>
                  <div className="font-['Cinzel',serif] text-3xl font-black text-emerald-300">
                    {formatAmount(data.raisedUsd)}
                  </div>
                  <div className="font-mono text-xs text-slate-400">
                    of {formatAmount(activeScale.targetUsd)} goal
                  </div>
                </div>

                <div className="space-y-2">
                  {data.milestones.map((m) => {
                    const reached = data.raisedUsd >= m.amountUsd;
                    return (
                      <div key={m.label} className="flex items-start gap-2 font-mono text-[11px]">
                        <span className={`mt-1 w-2 h-2 rounded-full shrink-0 ${reached ? 'bg-emerald-400' : 'bg-slate-700'}`} />
                        <div>
                          <span className={reached ? 'text-emerald-300 font-bold' : 'text-slate-300'}>
                            {formatAmount(m.amountUsd)}
                          </span>{' '}
                          <span className="text-slate-400">— {m.label}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <a
                  href="/finance"
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-cyan-400 text-slate-950 font-mono text-xs font-bold uppercase tracking-wider hover:bg-cyan-300 transition-colors"
                >
                  <span>Inspect Open Ledger</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </section>

          {/* Right: Proud Supporters & Contributors */}
          <section className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-['Cinzel',serif] text-2xl font-bold text-slate-100 flex items-center gap-2">
                <Heart className="w-5 h-5 text-rose-400" />
                <span>Proud Supporters &amp; Contributors</span>
              </h2>
              <a href="/contributors" className="font-mono text-xs text-cyan-300 hover:text-cyan-200">
                Join 14 Depts →
              </a>
            </div>

            <div className="space-y-3">
              {data.supporters.map((s) => (
                <article
                  key={s.id}
                  className="p-5 rounded-2xl surface border border-slate-800 hover:border-emerald-400/50 transition-all flex flex-wrap items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <div className="font-['Cinzel',serif] text-lg font-bold text-slate-100">{s.name}</div>
                    <div className="font-mono text-[11px] text-cyan-300">{s.role} · {s.date}</div>
                    <p className="text-xs text-slate-400 mt-1">{s.note}</p>
                  </div>
                  <div className="px-3.5 py-1.5 rounded-full bg-emerald-950/70 border border-emerald-500/40 font-mono text-sm font-bold text-emerald-300 shrink-0">
                    {formatAmount(s.amountUsd)}
                  </div>
                </article>
              ))}
            </div>

            <div className="p-4 rounded-2xl surface border border-amber-400/30 font-mono text-xs text-amber-200 flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
              <span>
                100% non-profit infrastructure except the founder’s transparently capped ~$30,000/yr living stipend. Every transaction is publicly auditable on <a href="/finance" className="underline text-cyan-300">/finance</a>.
              </span>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default FundingView;
