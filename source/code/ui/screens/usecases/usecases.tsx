import React from 'react';
import { confSurface, resolveContentSource } from '@/configs/surface';
import { globalStyles } from '@/configs/styles';
import { asset } from '@/utils/assets';
import { ArrowLeft, ArrowUpRight, CheckCircle2, Layers } from 'lucide-react';

interface UseCaseRecord {
  slug: string;
  code: string;
  title: string;
  replaces: string;
  summary: string;
  workflows: string[];
}

interface UseCasesConf {
  badge: string;
  titleLead: string;
  titleAccent: string;
  subtitle: string;
}

const ucView = confSurface.resolveView<UseCasesConf>('usecases');
const ucData = resolveContentSource<{ cases: UseCaseRecord[] }>('usecases');

function slugFromPath(path?: string): string | null {
  const clean = (path ?? (typeof window !== 'undefined' ? window.location.pathname : '/usecases')).replace(/\/+$/, '');
  const m = clean.match(/^\/usecases\/([a-z0-9-]+)$/i);
  return m ? m[1]!.toLowerCase() : null;
}

export interface UseCasesViewProps {
  routePath?: string;
}

export const UseCasesView: React.FC<UseCasesViewProps> = ({ routePath }) => {
  const content = ucView.props;
  const cases = ucData.cases ?? [];
  const detailSlug = slugFromPath(routePath);
  const active = detailSlug ? cases.find((c) => c.slug === detailSlug) : undefined;

  if (active) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-4 sm:pt-6 pb-24 space-y-8">
        <a href="/usecases" className="inline-flex items-center gap-1.5 font-mono text-xs text-cyan-300 hover:text-cyan-200">
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to All Use Cases</span>
        </a>
        <header className="pb-6 border-b border-slate-800/80">
          <div className={`${globalStyles.badgePill} mb-4`}>
            <span>{active.code} · REPLACES {active.replaces}</span>
          </div>
          <h1 className={globalStyles.displayH1}>{active.title}</h1>
          <p className="mt-4 font-serif text-base sm:text-lg text-slate-300 max-w-3xl">{active.summary}</p>
        </header>
        <section className="p-6 sm:p-8 rounded-3xl surface border border-cyan-500/30 space-y-4">
          <h2 className="font-['Cinzel',serif] text-2xl font-bold text-slate-100">Daily Sovereign Workflows</h2>
          <ul className="space-y-3">
            {active.workflows.map((wf) => (
              <li key={wf} className="flex items-start gap-2.5 text-sm text-slate-200">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>{wf}</span>
              </li>
            ))}
          </ul>
          <div className="pt-4 flex flex-wrap gap-3">
            <a href="/competitors" className="px-4 py-2 rounded-full bg-cyan-400 text-slate-950 font-mono text-xs font-bold">
              Compare 50 Replaced Apps →
            </a>
            <a href="/hardware" className="px-4 py-2 rounded-full surface border border-slate-700 text-cyan-300 font-mono text-xs">
              Configure Solar Home Mainframe →
            </a>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-4 sm:pt-6 pb-24 space-y-10">
      <header className="pt-5 sm:pt-8 pb-8 border-b border-slate-800/80 text-center">
        <div className={`${globalStyles.badgePill} mb-5`}>
          <img src={asset('logo')} alt="" className="w-3.5 h-3.5 object-contain" />
          <span>{content.badge}</span>
        </div>
        <h1 className={globalStyles.displayH1}>
          {content.titleLead}{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-sky-200 to-amber-300">
            {content.titleAccent}
          </span>
        </h1>
        <p className={`mt-4 ${globalStyles.proseLead} max-w-3xl mx-auto`}>{content.subtitle}</p>
      </header>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {cases.map((c) => (
          <a
            key={c.slug}
            href={`/usecases/${c.slug}`}
            className="group p-6 rounded-3xl surface border border-cyan-500/25 hover:border-cyan-400/60 transition-all flex flex-col justify-between space-y-4"
          >
            <div>
              <div className="flex items-center justify-between font-mono text-[10px] mb-2">
                <span className="px-2.5 py-0.5 rounded-full bg-cyan-950/70 border border-cyan-500/35 text-cyan-300">{c.code}</span>
                <ArrowUpRight className="w-4 h-4 text-slate-500 group-hover:text-cyan-300" />
              </div>
              <h2 className="font-['Cinzel',serif] text-2xl font-bold text-slate-100 group-hover:text-cyan-300 transition-colors">
                {c.title}
              </h2>
              <div className="mt-2 inline-flex items-center gap-1.5 font-mono text-[10px] text-rose-300">
                <Layers className="w-3 h-3" />
                <span>Replaces: {c.replaces}</span>
              </div>
              <p className="mt-3 text-sm text-slate-300 leading-relaxed">{c.summary}</p>
            </div>
            <div className="font-mono text-xs text-cyan-300">Open /usecases/{c.slug} →</div>
          </a>
        ))}
      </section>
    </div>
  );
};

export default UseCasesView;
