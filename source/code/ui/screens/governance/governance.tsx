import React, { useMemo, useState } from 'react';
import { confSurface, resolveContentSource } from '@/configs/surface';
import { globalStyles } from '@/configs/styles';
import { asset } from '@/utils/assets';
import { Citations } from '@/ui/components/citations';
import { ArrowRight, Scale, ShieldAlert, ShieldCheck } from 'lucide-react';

interface GovernanceValue {
  id: string;
  name: string;
  angleDeg: number;
  balance: string;
  article: string;
  rule: string;
}

interface GovernanceDataset {
  title: string;
  preamble: string;
  values: GovernanceValue[];
  charterClauses: Array<{ code: string; title: string; body: string }>;
}

interface GovernanceConf {
  badge: string;
  titleLead: string;
  titleAccent: string;
  subtitle: string;
}

const govView = confSurface.resolveView<GovernanceConf>('governance');
const govData = resolveContentSource<GovernanceDataset>('governance');

const CX = 200;
const CY = 200;
const R = 142;

function polar(angleDeg: number, radius = R) {
  const rad = (angleDeg * Math.PI) / 180;
  return { x: CX + radius * Math.cos(rad), y: CY + radius * Math.sin(rad) };
}

/** Two interlocked squares (octagram) + counter-balancing diameter chords. */
const SQUARES = [
  [0, 2, 4, 6],
  [1, 3, 5, 7],
];

export const GovernanceView: React.FC = () => {
  const content = govView.props;
  const values = govData.values ?? [];
  const [activeId, setActiveId] = useState(values[0]?.id ?? 'sovereignty');

  const activeValue = useMemo(
    () => values.find((v) => v.id === activeId) ?? values[0],
    [values, activeId],
  );

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-4 sm:pt-6 pb-24 space-y-10">
      <header className="pt-5 sm:pt-8 pb-8 border-b border-slate-800/80 text-center">
        <div className={`${globalStyles.badgePill} mb-5`}>
          <img src={asset('logo')} alt="" className="w-3.5 h-3.5 object-contain" />
          <span>{content.badge}</span>
        </div>
        <h1 className={globalStyles.displayH1}>
          {content.titleLead}{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-purple-400 to-amber-300">
            {content.titleAccent}
          </span>
        </h1>
        <p className={`mt-4 ${globalStyles.proseLead} max-w-3xl mx-auto`}>{content.subtitle}</p>
      </header>

      {/* Interactive Balanced Value Graph Octagram */}
      <section id="value-graph" className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-7 p-4 sm:p-6 rounded-3xl surface border border-cyan-500/30 backdrop-blur-xl flex flex-col items-center">
          <div className="w-full flex items-center justify-between font-mono text-[10px] uppercase tracking-widest text-slate-400 mb-2">
            <span className="inline-flex items-center gap-1.5 text-cyan-300">
              <Scale className="w-3.5 h-3.5" />
              DCO BALANCED VALUE GRAPH
            </span>
            <span>SELECT ANY INVARIANT</span>
          </div>

          <svg viewBox="0 0 400 400" className="w-full max-w-[430px] aspect-square" role="img" aria-label="DCO Balanced Value Octagram">
            <circle cx={CX} cy={CY} r={92} fill="rgba(15, 23, 42, 0.72)" stroke="rgba(128, 79, 183, 0.35)" strokeWidth={1.3} />

            {/* Opposing balance chords */}
            {[0, 1, 2, 3].map((idx) => {
              const a = values[idx];
              const b = values[idx + 4];
              if (!a || !b) return null;
              const pa = polar(a.angleDeg, R - 18);
              const pb = polar(b.angleDeg, R - 18);
              const lit = activeValue?.id === a.id || activeValue?.id === b.id;
              return (
                <line
                  key={idx}
                  x1={pa.x}
                  y1={pa.y}
                  x2={pb.x}
                  y2={pb.y}
                  stroke={lit ? '#fbbf24' : 'rgba(56, 189, 248, 0.18)'}
                  strokeWidth={lit ? 1.8 : 1}
                  strokeDasharray={lit ? undefined : '3 4'}
                />
              );
            })}

            {/* Interlocked octagram squares */}
            {SQUARES.map((sq, sIdx) => {
              const pts = sq
                .map((i) => {
                  const v = values[i];
                  if (!v) return `${CX},${CY}`;
                  const p = polar(v.angleDeg, R - 18);
                  return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
                })
                .join(' ');
              return (
                <polygon
                  key={sIdx}
                  points={pts}
                  fill="none"
                  stroke="rgba(56, 189, 248, 0.55)"
                  strokeWidth={1.4}
                />
              );
            })}

            {/* 8 Value Nodes */}
            {values.map((v) => {
              const p = polar(v.angleDeg, R - 18);
              const lp = polar(v.angleDeg, R + 18);
              const selected = v.id === activeValue?.id;
              return (
                <g
                  key={v.id}
                  onClick={() => setActiveId(v.id)}
                  className="cursor-pointer"
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setActiveId(v.id);
                    }
                  }}
                >
                  <circle cx={p.x} cy={p.y} r={14} fill="transparent" />
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r={selected ? 6.5 : 4.2}
                    fill={v.id === 'boycott' ? '#fb7185' : selected ? '#38bdf8' : '#a855f7'}
                    stroke="#020617"
                    strokeWidth={1.5}
                  />
                  <text
                    x={lp.x}
                    y={lp.y}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    className={`font-mono text-[9.5px] font-bold ${selected ? 'fill-cyan-300' : 'fill-slate-300'}`}
                  >
                    {v.name}
                  </text>
                </g>
              );
            })}

            <text x={CX} y={CY - 6} textAnchor="middle" className="font-['Cinzel',serif] text-[12px] font-bold fill-slate-100">
              {activeValue?.name.toUpperCase()}
            </text>
            <text x={CX} y={CY + 12} textAnchor="middle" className="font-mono text-[9px] fill-amber-300">
              BALANCED BY {activeValue?.balance.toUpperCase()}
            </text>
          </svg>
        </div>

        {/* Active Value Article */}
        {activeValue && (
          <article className="lg:col-span-5 p-6 rounded-3xl surface border border-purple-500/35 backdrop-blur-xl space-y-4">
            <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-widest">
              <span className="px-2.5 py-0.5 rounded-full bg-purple-950/70 border border-purple-500/40 text-purple-300">
                {activeValue.article}
              </span>
              <span className="text-amber-300">COUNTERWEIGHT: {activeValue.balance}</span>
            </div>
            <h2 className="font-['Cinzel',serif] text-3xl font-black text-slate-100">
              {activeValue.name}
            </h2>
            <p className="text-sm text-slate-200 leading-relaxed">{activeValue.rule}</p>

            <div className="pt-3 border-t border-slate-800/80 flex flex-wrap gap-2">
              <a
                href="/competitors"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-rose-500/15 border border-rose-500/40 text-rose-200 hover:bg-rose-500/25 font-mono text-xs transition-colors"
              >
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>Inspect Big Tech Offenders</span>
              </a>
              <a
                href="/action"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-cyan-400 text-slate-950 font-mono text-xs font-bold hover:bg-cyan-300 transition-colors"
              >
                <span>Take Action</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </article>
        )}
      </section>

      {/* Binding Charter Clauses */}
      <section id="charter" className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {govData.charterClauses.map((clause) => (
          <div key={clause.code} className="p-6 rounded-3xl surface border border-cyan-500/25 space-y-2.5">
            <div className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-emerald-300">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{clause.code}</span>
            </div>
            <h3 className="font-['Cinzel',serif] text-lg font-bold text-slate-100">{clause.title}</h3>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{clause.body}</p>
          </div>
        ))}
      </section>

      <Citations
        domain="economy"
        id="citations"
        badge="GOVERNANCE & COMMONS LITERATURE"
        title="Citations"
        subtitle="Polycentric commons, exit/voice game theory, and institutional economics grounding the DCO Constitution."
      />
    </div>
  );
};

export default GovernanceView;
