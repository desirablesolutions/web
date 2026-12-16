import React, { useMemo, useState } from 'react';
import { confSurface, resolveContentSource } from '@/configs/surface';
import { globalStyles } from '@/configs/styles';
import { asset } from '@/utils/assets';
import { Citations } from '@/ui/components/citations';
import { Bot, Check, Copy, FileCode2, ShieldCheck } from 'lucide-react';

interface AgentPrinciple {
  code: string;
  title: string;
  summary: string;
}

interface AgentAsset {
  id: string;
  category: string;
  filename: string;
  title: string;
  description: string;
  content: string;
}

interface AgentsDataset {
  principles: AgentPrinciple[];
  assets: AgentAsset[];
}

interface AgentsConf {
  badge: string;
  titleLead: string;
  titleAccent: string;
  subtitle: string;
}

const agentsView = confSurface.resolveView<AgentsConf>('agents');
const agentsData = resolveContentSource<AgentsDataset>('agents');

export const AgentsView: React.FC = () => {
  const content = agentsView.props;
  const principles = agentsData.principles ?? [];
  const assets = agentsData.assets ?? [];

  const [category, setCategory] = useState<string>('ALL');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const categories = useMemo(
    () => ['ALL', ...Array.from(new Set(assets.map((a) => a.category)))],
    [assets],
  );

  const filteredAssets = useMemo(
    () => (category === 'ALL' ? assets : assets.filter((a) => a.category === category)),
    [assets, category],
  );

  const copyAsset = (item: AgentAsset) => {
    navigator.clipboard?.writeText(item.content).catch(() => {});
    setCopiedId(item.id);
    window.setTimeout(() => setCopiedId((prev) => (prev === item.id ? null : prev)), 1600);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-4 sm:pt-6 pb-24 space-y-10">
      <header className="pt-5 sm:pt-8 pb-8 border-b border-slate-800/80 text-center">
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

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <a
            href="/agents/llms.txt"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-mono text-xs font-bold uppercase tracking-wider transition-colors shadow-[0_0_24px_rgba(56,189,248,0.35)]"
          >
            <FileCode2 className="w-4 h-4" />
            <span>Open /agents/llms.txt (.love program)</span>
          </a>
        </div>
      </header>

      {/* Four Alignment Axioms */}
      <section id="axioms" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {principles.map((p) => (
          <div key={p.code} className="p-5 rounded-2xl surface border border-cyan-500/25 space-y-2">
            <div className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-cyan-300">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{p.code}</span>
            </div>
            <h2 className="font-['Cinzel',serif] text-base font-bold text-slate-100">{p.title}</h2>
            <p className="text-xs text-slate-300 leading-relaxed">{p.summary}</p>
          </div>
        ))}
      </section>

      {/* Copyable Agent Assets Kit */}
      <section id="assets" className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-emerald-300">
            <Bot className="w-4 h-4" />
            <span>DROP-IN AGENT ASSETS ({filteredAssets.length})</span>
          </div>

          <div className="inline-flex flex-wrap items-center gap-1.5 p-1 rounded-full surface border border-cyan-500/30 font-mono text-[10px] uppercase tracking-wider">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3 py-1 rounded-full transition-colors cursor-pointer ${
                  category === cat
                    ? 'bg-cyan-400 text-slate-950 font-bold'
                    : 'text-slate-300 hover:text-cyan-300'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-5">
          {filteredAssets.map((item) => {
            const copied = copiedId === item.id;
            return (
              <article
                key={item.id}
                className="p-5 sm:p-7 rounded-3xl surface border border-cyan-500/25 backdrop-blur-xl space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] mb-1">
                      <span className="px-2.5 py-0.5 rounded-full bg-cyan-950/75 border border-cyan-500/35 text-cyan-300 uppercase">
                        {item.category}
                      </span>
                      <span className="inline-flex items-center gap-1 text-slate-400">
                        <FileCode2 className="w-3 h-3" />
                        {item.filename}
                      </span>
                    </div>
                    <h3 className="font-['Cinzel',serif] text-xl font-bold text-slate-100">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-xs sm:text-sm text-slate-300 max-w-3xl">
                      {item.description}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => copyAsset(item)}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full font-mono text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                      copied
                        ? 'bg-emerald-400 text-slate-950'
                        : 'bg-cyan-400/15 hover:bg-cyan-400 text-cyan-200 hover:text-slate-950 border border-cyan-400/45'
                    }`}
                  >
                    {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? 'Copied' : 'Copy Asset'}</span>
                  </button>
                </div>

                <pre className="p-4 rounded-2xl bg-slate-950/85 border border-slate-800/90 font-mono text-xs text-cyan-100/95 overflow-x-auto leading-relaxed">
                  {item.content}
                </pre>
              </article>
            );
          })}
        </div>
      </section>

      <Citations
        domain="theory"
        id="citations"
        badge="CYBERNETIC & EPISTEMIC FOUNDATIONS"
        title="Citations"
        subtitle="Cybernetics, systems theory, and governance literature grounding sovereign AI agent alignment."
      />
    </div>
  );
};

export default AgentsView;
