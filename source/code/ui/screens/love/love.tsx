import React from 'react';
import { confSurface } from '@/configs/surface';
import { ShareDropdown } from '@/ui/components/share-dropdown';
import {
  ArrowUpRight,
  Compass,
  Cpu,
  ExternalLink,
  GitBranch,
  Infinity as InfinityIcon,
  Sparkles,
} from 'lucide-react';

interface SiteMeta {
  machVersion?: string;
}

const PILLARS = [
  {
    icon: Compass,
    badge: '01 · PRECISION OF LANGUAGE',
    title: 'Zero-Ambiguity Symbolic Clarity',
    body: 'Natural language is rich in feeling but vague in execution; conventional code is rigid and blind to human meaning. L.O.V.E. bridges both—giving everyday human intent the exact precision of formal mathematics without sacrificing readability.',
  },
  {
    icon: Cpu,
    badge: '02 · GENERALIZED PROGRAMMATIC THINKING',
    title: 'Beyond Linear Instruction Lists',
    body: 'Using bracket-only Reverse Polish Notation (RPN) Lisp fused with declarative schemas, L.O.V.E. generalizes mathematical and programmatic thinking into composable invariants, proofs, and typed contracts anyone can inspect.',
  },
  {
    icon: InfinityIcon,
    badge: '03 · NON-LINEAR DESIRE ACROSS TIMESPACE',
    title: 'Teleological Desire Constructions',
    body: 'Human desires do not unfold in a single straight line. L.O.V.E. models branching horizons, backward-chaining goals, and multi-agent consensus across timespace—turning aspirations into verifiable, living trajectories.',
  },
];

const LOVE_SPEC_SAMPLE = `@Namespace[desire:timespace:commons]

[#desire sovereign:neighborhood-mesh
  [:horizon <::months 18>]
  [:topology :non-linear/sheaf]
  [:invariants
    [[:uptime 0.999 >=]
     [:custody :local-first ==]
     [:enclosure :zero ==]]]
  [:contract
    [:pool :crowdfund/assurance]
    [:release :on-verifiable-proof]
    [:audit :public/agplv3]]]`;

export const LoveView: React.FC = () => {
  const siteConf = confSurface.resolveView<SiteMeta>('site').props;
  const versionTag = siteConf?.machVersion ?? 'M1';

  return (
    <div className="relative w-full pb-20">
      <div className="max-w-6xl mx-auto space-y-14">
        {/* Masthead */}
        <header className="pt-4 pb-8 border-b border-slate-800/80 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-950/70 border border-purple-400/40 font-mono text-[10px] uppercase tracking-widest text-purple-300">
              <Sparkles className="w-3.5 h-3.5" />
              L.O.V.E. METALANGUAGE · PRECISION OF LANGUAGE ({versionTag})
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <a
                href="https://love-metalang.xyz"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-mono text-[11px] font-bold uppercase tracking-wider transition-colors"
              >
                <span>love-metalang.xyz</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <ShareDropdown
                title="L.O.V.E. Metalanguage // Non-Linear Desire Constructions Across Timespace"
                text="A precision-of-language tool generalizing mathematical programmatic thinking into non-linear desire constructions across timespace."
                path="/love"
                label="Share L.O.V.E"
              />
            </div>
          </div>

          <h1 className="font-['Cinzel',serif] text-3xl sm:text-5xl lg:text-6xl font-black text-slate-100 leading-tight">
            Pure <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-purple-300 to-rose-300">L.O.V.E.</span> Metalanguage
          </h1>
          <p className="font-serif text-base sm:text-lg text-slate-300 max-w-3xl leading-relaxed">
            L.O.V.E. is a <strong className="text-slate-100">precision-of-language tool</strong>{' '}
            designed to generalize mathematical and programmatic thinking into{' '}
            <strong className="text-cyan-300">non-linear desire constructions across timespace</strong>—allowing
            individuals and communities to declare teleological goals, formal invariants, and
            cooperative contracts in one deterministic syntax.
          </p>
        </header>

        {/* Three Core Pillars */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {PILLARS.map((p) => {
            const Icon = p.icon;
            return (
              <article
                key={p.badge}
                className="p-6 rounded-3xl surface border border-slate-700/70 space-y-3 shadow-[0_10px_30px_rgba(0,0,0,0.3)]"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] uppercase tracking-widest text-cyan-400">
                    {p.badge}
                  </span>
                  <Icon className="w-4 h-4 text-purple-300 shrink-0" />
                </div>
                <h2 className="font-['Cinzel',serif] text-xl font-bold text-slate-100">
                  {p.title}
                </h2>
                <p className="font-serif text-sm text-slate-300 leading-relaxed">{p.body}</p>
              </article>
            );
          })}
        </section>

        {/* Non-Linear Desire Construction Code Showcase */}
        <section className="p-6 sm:p-8 rounded-[2rem] surface border border-cyan-500/35 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 space-y-4">
            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-emerald-300">
              <GitBranch className="w-3.5 h-3.5" />
              BRACKET-ONLY RPN LISP · DECLARATIVE DESIRE
            </span>
            <h2 className="font-['Cinzel',serif] text-2xl sm:text-3xl font-bold text-slate-100">
              From Desire to Verifiable Reality
            </h2>
            <p className="font-serif text-sm sm:text-base text-slate-300 leading-relaxed">
              Every <code className="font-mono text-cyan-300">.love</code> program evaluates
              deterministically on an explicit stack while remaining legible to humans, AI agents
              (Liquid Foundation Models), and blockchain assurance contracts alike.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <a
                href="https://love-metalang.xyz"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-mono text-xs font-bold uppercase tracking-wider transition-colors"
              >
                <span>Visit Official Site</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <a
                href="/specification"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full surface border border-slate-700/80 hover:border-cyan-400 text-slate-200 hover:text-cyan-300 font-mono text-xs uppercase tracking-wider transition-colors"
              >
                <span>Read Spec</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
              <a
                href="/support"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full surface border border-slate-700/80 hover:border-emerald-400 text-slate-200 hover:text-emerald-300 font-mono text-xs uppercase tracking-wider transition-colors"
              >
                <span>Desire Contracts</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          <div className="lg:col-span-7 rounded-2xl bg-slate-950 border border-cyan-500/30 overflow-hidden shadow-[0_12px_36px_rgba(0,0,0,0.45)]">
            <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-800/90 bg-slate-900/90 font-mono text-[11px] text-slate-400">
              <span>desire-contract.love</span>
              <span className="text-[10px] uppercase tracking-widest text-cyan-400">L.O.V.E · RPN</span>
            </div>
            <pre className="p-4 sm:p-5 font-mono text-xs sm:text-[13px] leading-relaxed overflow-x-auto text-cyan-200">
              <code>{LOVE_SPEC_SAMPLE}</code>
            </pre>
          </div>
        </section>
      </div>
    </div>
  );
};

export default LoveView;
