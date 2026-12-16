import React from 'react';
import { GenerativeCanvas } from './GenerativeCanvas';
import { BuntingDivider } from './Motifs';
import type { AgencyCase } from './types';

interface CaseDetailViewProps {
  caseItem: AgencyCase;
  allCases: AgencyCase[];
}

export const CaseDetailView: React.FC<CaseDetailViewProps> = ({ caseItem, allCases }) => {
  const siblings = allCases.filter((c) => c.id !== caseItem.id).slice(0, 3);

  return (
    <div className="min-h-screen bg-[#070a26] text-white">
      <header className="sticky top-0 z-40 backdrop-blur-md bg-[#070a26]/85 border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between">
          <a href="/" className="flex items-center gap-2.5 font-semibold tracking-tight text-white">
            <span className="w-3 h-3 rounded-full bg-[#ec1c40] ring-2 ring-[#ffc21a]" />
            <span>Desirable Solutions</span>
          </a>
          <div className="flex items-center gap-4 text-xs ds-mono">
            <a href="/work" className="text-slate-300 hover:text-[#ffc21a]">All Cases</a>
            <a href="/portal" className="px-3 py-1.5 rounded-full bg-[#2a45ff] text-white">Case Portal</a>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-8 py-14">
        <div className="flex flex-wrap items-center gap-3 text-xs ds-mono text-[#ffc21a]">
          <span>{caseItem.caseNum}</span>
          <span>·</span>
          <span className="uppercase">{caseItem.sector}</span>
          <span>·</span>
          <span>{caseItem.place}</span>
          <span>·</span>
          <span>{caseItem.year}</span>
        </div>

        <h1 className="ds-display text-4xl sm:text-6xl font-bold text-white mt-3">
          {caseItem.title}
        </h1>
        <p className="text-lg text-slate-300 mt-4 max-w-3xl leading-relaxed">
          {caseItem.summary}
        </p>

        <div className="mt-8 rounded-2xl overflow-hidden border border-white/15">
          <GenerativeCanvas
            shader={caseItem.shader}
            palette={caseItem.palette}
            className="w-full h-64 sm:h-80"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-10">
          <div className="rounded-2xl border border-white/15 bg-[#0d1340] p-6">
            <div className="ds-mono text-xs uppercase text-slate-400">Outcome</div>
            <div className="text-base font-semibold text-[#16c7a8] mt-2">{caseItem.outcome}</div>
          </div>
          <div className="rounded-2xl border border-white/15 bg-[#0d1340] p-6">
            <div className="ds-mono text-xs uppercase text-slate-400">Telemetry & Locales</div>
            <div className="ds-mono text-sm text-white mt-2">
              {caseItem.metrics.latency} · {caseItem.metrics.locales}
            </div>
            <div className="ds-mono text-xs text-[#ffc21a] mt-1">{caseItem.metrics.status}</div>
          </div>
          <div className="rounded-2xl border border-white/15 bg-[#0d1340] p-6">
            <div className="ds-mono text-xs uppercase text-slate-400">Deliverables</div>
            <ul className="mt-2 space-y-1 text-sm text-slate-200">
              {caseItem.deliverables.map((d) => (
                <li key={d}>• {d}</li>
              ))}
            </ul>
          </div>
        </div>

        <BuntingDivider className="my-14" />

        <section>
          <h2 className="ds-display text-2xl font-semibold text-white mb-6">More Studio Cases</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {siblings.map((s) => (
              <a
                key={s.id}
                href={`/cases/${s.id}`}
                className="rounded-2xl border border-white/10 bg-[#0d1340]/80 p-4 hover:border-[#ffc21a]/60 transition-colors"
              >
                <div className="ds-mono text-[11px] text-[#ffc21a]">{s.caseNum}</div>
                <div className="font-semibold text-white mt-1">{s.title}</div>
                <div className="text-xs text-slate-400 mt-1">{s.place}</div>
              </a>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
};
