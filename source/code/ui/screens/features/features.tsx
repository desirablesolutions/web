import React, { useState } from 'react';
import { CORE_FEATURES, USE_CASES_DATA } from '@/utils/data';
import type { SectionsConf } from '@/configs/confs';
import { useConf } from '@/hooks/useConf';
import type { FeatureBlock } from '@/types/navigation';
import { MessageSquareCode, Layers, Eye, Compass, ShieldCheck, Database, Activity, Cpu, ArrowRight, Sparkles, Globe2, HeartHandshake } from 'lucide-react';
import { ScrollReveal } from '@/ui/components/reveal';
import { useIcon } from '@/ui/components/icons';
import { asset } from '@/utils/assets';

const iconMap: Record<string, React.ReactNode> = {
  MessageSquareCode: <MessageSquareCode className="w-5 h-5 text-cyan-400" />,
  Layers: <Layers className="w-5 h-5 text-indigo-400" />,
  Eye: <Eye className="w-5 h-5 text-amber-400" />,
  Compass: <Compass className="w-5 h-5 text-rose-400" />,
  ShieldCheck: <ShieldCheck className="w-5 h-5 text-emerald-400" />,
  Database: <Database className="w-5 h-5 text-sky-400" />,
  Activity: <Activity className="w-5 h-5 text-purple-400" />,
  Cpu: <Cpu className="w-5 h-5 text-amber-300" />,
};

type PhaseKey = 'perceive' | 'reason' | 'act';

const LOOP_PHASES: Record<
  PhaseKey,
  {
    step: string;
    label: string;
    headline: string;
    summary: string;
    formula: string;
    trustXp: string;
    residual: string;
    ruleTier: string;
    coherenceTarget: number;
    goalAngle: number;
  }
> = {
  perceive: {
    step: '01',
    label: 'Perceive',
    headline: 'Restore Grounded Perception & Measure Economic Residual',
    summary:
      'Every cycle begins by observing lived reality without algorithmic distortion. The loop measures the residual between potential value and economy lost to failure, anchoring trust to verifiable observables.',
    formula: 'ΔE(t) = E_potential(t) − E_lost(t)',
    trustXp: '+120 XP',
    residual: 'ΔE 0.18',
    ruleTier: 'Tier I · Observer',
    coherenceTarget: 0.72,
    goalAngle: -0.65,
  },
  reason: {
    step: '02',
    label: 'Reason',
    headline: 'Earn Trust XP & Unlock Higher-Order Production Rules',
    summary:
      'As people fulfill commitments and shrink failure residual, they accumulate Trust XP and coherence points—earning stewardship over higher-order production rules weighted by future potential.',
    formula: 'T(t+1) = T(t) + α·XP − β·ΔE_loss + γ·E_future',
    trustXp: '+480 XP',
    residual: 'ΔE 0.07',
    ruleTier: 'Tier II · Steward',
    coherenceTarget: 0.88,
    goalAngle: 0.55,
  },
  act: {
    step: '03',
    label: 'Act',
    headline: 'Tune Hopf Fibration Fibers Toward the Active Goal Point',
    summary:
      'Authorized production rules execute deterministically, deforming coupled Hopf fibers (S³ → S²) in real time so every action converges smoothly onto the active goal point g* and feeds back into Perception.',
    formula: 'π: S³ → S² · lim(t→g*) ‖φ(t) − g*‖ = 0',
    trustXp: '+960 XP',
    residual: 'ΔE 0.01',
    ruleTier: 'Tier III · Architect',
    coherenceTarget: 0.98,
    goalAngle: 1.85,
  },
};

export interface FeaturesSectionProps {
  content?: SectionsConf['features'];
  features?: FeatureBlock[];
}

export const FeaturesSection: React.FC<FeaturesSectionProps> = ({
  content: contentProp,
  features = CORE_FEATURES,
}) => {
  const sectionsConf = useConf('sections');
  const content = contentProp ?? sectionsConf.features;
  const [activeTab, setActiveTab] = useState<PhaseKey>('perceive');

  const phaseMeta = LOOP_PHASES[activeTab];
  const filteredFeatures = features.filter((f) => f.category === activeTab).slice(0, 3);

  return (
    <section id="features" className="relative py-24 px-4 sm:px-6 max-w-7xl mx-auto z-20">
      <ScrollReveal>
        {/* Section Header */}
        <div className="relative z-10 text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-950/80 surface light:bg-cyan-50/90 border border-cyan-500/40 text-cyan-300 font-mono text-xs uppercase tracking-widest mb-4 shadow-[0_0_15px_rgba(56,189,248,0.2)]">
            <img src={asset('logo')} alt="" className="w-3.5 h-3.5 object-contain filter drop-shadow-[0_0_4px_rgba(56,189,248,0.9)]" />
            <span>{content.badge}</span>
          </div>

          <h2 className="font-['Cinzel',serif] text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-slate-100 uppercase">
            {content.titleLead} <span className="text-cyan-400">{content.titleAccent}</span>
          </h2>

          <p className="mt-4 font-['Cormorant_Garamond',serif] text-lg sm:text-2xl text-slate-300 italic max-w-2xl mx-auto leading-relaxed">
            {content.subtitle}
          </p>

          {/* Linear Feedback Loop 3-Tab Stepper: Perceive → Reason → Act */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-2 sm:gap-3 font-mono text-xs">
            {(['perceive', 'reason', 'act'] as const).map((tab, idx) => {
              const p = LOOP_PHASES[tab];
              const isActive = activeTab === tab;
              return (
                <React.Fragment key={tab}>
                  <button
                    type="button"
                    onClick={() => setActiveTab(tab)}
                    className={`px-5 py-2.5 rounded-full border transition-all uppercase tracking-wider cursor-pointer flex items-center gap-2 ${
                      isActive
                        ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300 font-bold shadow-[0_0_18px_rgba(56,189,248,0.3)]'
                        : 'surface border-slate-800 text-slate-400 hover:text-slate-200 hover:border-cyan-500/40'
                    }`}
                  >
                    <span className="text-[10px] text-amber-400">{p.step}</span>
                    <span>{p.label}</span>
                  </button>
                  {idx < 2 && <ArrowRight className="w-4 h-4 text-slate-500 hidden sm:inline" />}
                </React.Fragment>
              );
            })}
          </div>
        </div>

        {/* Active Phase Explanation Card */}
        <div className="max-w-4xl mx-auto mb-10 p-6 sm:p-7 rounded-3xl surface border border-cyan-500/30 backdrop-blur-xl text-center">
          <div className="text-[10px] font-mono uppercase tracking-widest text-amber-400 mb-1.5">
            PHASE {phaseMeta.step} · {phaseMeta.ruleTier}
          </div>
          <h3 className="font-['Cinzel',serif] text-xl sm:text-2xl font-bold text-slate-100">
            {phaseMeta.headline}
          </h3>
          <p className="mt-2.5 text-sm text-slate-300 leading-relaxed max-w-2xl mx-auto">
            {phaseMeta.summary}
          </p>
        </div>

        {/* 3 Focused Primitives for Active Phase */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl mx-auto">
          {filteredFeatures.map((feat) => (
            <div
              key={feat.id}
              className="group p-6 rounded-3xl surface border border-slate-800 hover:border-cyan-500/50 backdrop-blur-xl transition-all duration-300 flex flex-col justify-between hover:shadow-[0_0_30px_rgba(56,189,248,0.15)] hover:-translate-y-1"
            >
              <div>
                <div className="w-10 h-10 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  {iconMap[feat.iconName] || <Sparkles className="w-5 h-5 text-cyan-400" />}
                </div>

                <h3 className="font-['Cinzel',serif] text-lg font-bold text-slate-100 group-hover:text-cyan-300 transition-colors">
                  {feat.title}
                </h3>

                <p className="mt-2 text-xs sm:text-sm text-slate-300 leading-relaxed">
                  {feat.description}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-800/80 text-[10px] font-mono text-cyan-400 tracking-wider">
                {feat.metric}
              </div>
            </div>
          ))}
        </div>

      {/* Pure L.O.V.E Metalanguage Showcase */}
      <div className="mt-16 p-8 rounded-3xl surface border border-slate-800 backdrop-blur-xl max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-5">
          <div className="text-xs font-mono text-emerald-400 uppercase tracking-widest mb-2">
            PURE L.O.V.E METALANGUAGE
          </div>
          <h3 className="font-['Cinzel',serif] text-2xl sm:text-3xl font-bold text-slate-100">
            Teleology in Pure{' '}
            <a
              href="https://love-metalang.xyz"
              target="_blank"
              rel="noopener noreferrer"
              className="text-cyan-400 hover:text-cyan-300 underline decoration-cyan-400/50 underline-offset-4 transition-colors"
            >
              L.O.V.E
            </a>
          </h3>
          <p className="mt-3 text-sm text-slate-300 leading-relaxed">
            An augmented declarative schema language fused with bracket-only RPN Lisp. Express life goals, formal invariants, and backward-chaining trajectories in one human-readable syntax.
          </p>
          <div className="mt-4 flex flex-wrap gap-2 text-[10px] font-mono uppercase tracking-wider">
            <span className="px-2.5 py-1 rounded-full bg-cyan-950/70 border border-cyan-500/30 text-cyan-300">Bracket-Only RPN Lisp</span>
            <span className="px-2.5 py-1 rounded-full bg-purple-950/70 border border-purple-500/30 text-purple-300">Augmented TOML</span>
            <span className="px-2.5 py-1 rounded-full bg-emerald-950/70 border border-emerald-500/30 text-emerald-300">Typed Contracts</span>
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <a
              href="/love"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-mono text-[11px] font-bold uppercase tracking-wider transition-colors"
            >
              <span>Explore L.O.V.E. Metalanguage →</span>
            </a>
          </div>
        </div>

        {/* Syntax-highlighted L.O.V.E code panel */}
        <div className="lg:col-span-7 rounded-2xl bg-slate-950 border border-cyan-500/30 shadow-[0_12px_36px_rgba(0,0,0,0.45)] overflow-hidden">
          <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-800/90 bg-slate-900/90 text-[11px] font-mono text-slate-400">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400/80" />
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/80" />
              <span className="ml-2 text-slate-300">graduate.love</span>
            </div>
            <span className="text-[10px] uppercase tracking-widest text-cyan-400">L.O.V.E · RPN</span>
          </div>

          <pre className="p-4 sm:p-5 font-mono text-xs sm:text-[13px] leading-relaxed overflow-x-auto text-slate-200">
            <code>
              <span className="text-purple-400">@Namespace</span>
              <span className="text-slate-400">[</span>
              <span className="text-sky-300">life:teleology:degree</span>
              <span className="text-slate-400">]</span>
              {'\n\n'}
              <span className="text-slate-400">[</span>
              <span className="text-rose-400 font-bold">#goal</span>{' '}
              <span className="text-amber-300 font-semibold">graduate:bachelors</span>
              {'\n'}
              {'  '}
              <span className="text-slate-400">[</span>
              <span className="text-cyan-400">:horizon</span>{' '}
              <span className="text-emerald-400">&lt;::years 4&gt;</span>
              <span className="text-slate-400">]</span>
              {'\n'}
              {'  '}
              <span className="text-slate-400">[</span>
              <span className="text-cyan-400">:credits</span>{' '}
              <span className="text-slate-400">[</span>
              <span className="text-cyan-400">:required</span>{' '}
              <span className="text-amber-300">120</span>{' '}
              <span className="text-cyan-400">:completed</span>{' '}
              <span className="text-amber-300">84</span>
              <span className="text-slate-400">]]</span>
              {'\n'}
              {'  '}
              <span className="text-slate-400">[</span>
              <span className="text-cyan-400">:invariants</span>{' '}
              <span className="text-slate-400">[[</span>
              <span className="text-cyan-400">:gpa</span>{' '}
              <span className="text-amber-300">3.7</span>{' '}
              <span className="text-purple-400">&gt;=</span>
              <span className="text-slate-400">] [</span>
              <span className="text-cyan-400">:debt</span>{' '}
              <span className="text-amber-300">0</span>{' '}
              <span className="text-purple-400">==</span>
              <span className="text-slate-400">]]]</span>
              {'\n'}
              {'  '}
              <span className="text-slate-400">[</span>
              <span className="text-cyan-400">:milestones</span>{' '}
              <span className="text-slate-400">[[</span>
              <span className="text-cyan-400">:thesis</span>{' '}
              <span className="text-emerald-400">::defended</span>
              <span className="text-slate-400">] [</span>
              <span className="text-cyan-400">:honors</span>{' '}
              <span className="text-emerald-400">::verified</span>
              <span className="text-slate-400">]]]]</span>
              {'\n'}
              <span className="text-slate-400">[[</span>
              <span className="text-rose-400">#credits:required</span>{' '}
              <span className="text-rose-400">#credits:completed</span>{' '}
              <span className="text-purple-400">-</span>
              <span className="text-slate-400">] [</span>
              <span className="text-cyan-400">:remaining</span>
              <span className="text-slate-400">] </span>
              <span className="text-purple-400">!bind</span>
              <span className="text-slate-400">]</span>
              {'\n'}
              <span className="text-slate-400">[</span>
              <span className="text-rose-400">#goal:graduate:bachelors</span>{' '}
              <span className="text-slate-400">[</span>
              <span className="text-cyan-400">:status</span>{' '}
              <span className="text-emerald-400">::active</span>
              <span className="text-slate-400">] </span>
              <span className="text-purple-400">@solve</span>
              <span className="text-slate-400">]</span>
            </code>
          </pre>
        </div>
      </div>

      {/* ── International Cognitive Safety Net (Awwwards Editorial Grid) ── */}
      <div id="use-cases" className="mt-24 pt-16 border-t border-slate-800/80 relative">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[38rem] h-56 bg-[radial-gradient(ellipse_at_center,rgba(56,189,248,0.12),transparent_70%)]"
        />

        <div className="relative text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyan-950/80 surface light:bg-cyan-50/90 border border-cyan-500/40 text-cyan-300 font-mono text-xs uppercase tracking-widest mb-4 shadow-[0_0_15px_rgba(56,189,248,0.2)]">
            <img src={asset('logo')} alt="" className="w-3.5 h-3.5 object-contain filter drop-shadow-[0_0_4px_rgba(56,189,248,0.9)]" />
            <span>{content.useCasesBadge}</span>
          </div>
          <h3 className="font-['Cinzel',serif] text-3xl sm:text-5xl font-black text-slate-100 tracking-tight leading-[1.08]">
            {content.useCasesTitleLead}{' '}
            <span className="bg-gradient-to-r from-cyan-300 via-sky-200 to-amber-300 bg-clip-text text-transparent">
              {content.useCasesTitleAccent}
            </span>
          </h3>
          <p className="mt-4 text-base sm:text-lg font-serif text-slate-300 leading-relaxed max-w-2xl mx-auto">
            {content.useCasesSubtitle}
          </p>

          {/* Safety Net Guarantee Strip */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2 font-mono text-[10px] uppercase tracking-wider">
            <span className="px-3 py-1 rounded-full surface border border-emerald-500/40 text-emerald-300">
              100% Free Core
            </span>
            <span className="px-3 py-1 rounded-full surface border border-cyan-500/40 text-cyan-300">
              Works Offline Anywhere
            </span>
            <span className="px-3 py-1 rounded-full surface border border-amber-400/40 text-amber-300">
              Zero Ads · Zero Tracking
            </span>
            <span className="px-3 py-1 rounded-full surface border border-purple-400/40 text-purple-300">
              Every Language & Border
            </span>
          </div>
        </div>

        {/* Awwwards-Style Glass Bento Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
          {USE_CASES_DATA.map((uc) => {
            const Icon = useIcon(uc.icon, Globe2) ?? Globe2;
            const accentStyles: Record<string, { iconBox: string; badge: string; dot: string; glow: string }> = {
              cyan:    { iconBox: 'bg-cyan-500/15 border-cyan-400/40 text-cyan-300',       badge: 'text-cyan-300',    dot: 'bg-cyan-400',    glow: 'group-hover:border-cyan-400/60 group-hover:shadow-[0_14px_36px_rgba(56,189,248,0.16)]' },
              rose:    { iconBox: 'bg-rose-500/15 border-rose-400/40 text-rose-300',       badge: 'text-rose-300',    dot: 'bg-rose-400',    glow: 'group-hover:border-rose-400/60 group-hover:shadow-[0_14px_36px_rgba(251,113,133,0.16)]' },
              emerald: { iconBox: 'bg-emerald-500/15 border-emerald-400/40 text-emerald-300', badge: 'text-emerald-300', dot: 'bg-emerald-400', glow: 'group-hover:border-emerald-400/60 group-hover:shadow-[0_14px_36px_rgba(52,211,153,0.16)]' },
              amber:   { iconBox: 'bg-amber-500/15 border-amber-400/40 text-amber-300',    badge: 'text-amber-300',   dot: 'bg-amber-400',   glow: 'group-hover:border-amber-400/60 group-hover:shadow-[0_14px_36px_rgba(251,191,36,0.16)]' },
              sky:     { iconBox: 'bg-sky-500/15 border-sky-400/40 text-sky-300',          badge: 'text-sky-300',     dot: 'bg-sky-400',     glow: 'group-hover:border-sky-400/60 group-hover:shadow-[0_14px_36px_rgba(56,189,248,0.16)]' },
              indigo:  { iconBox: 'bg-indigo-500/15 border-indigo-400/40 text-indigo-300', badge: 'text-indigo-300',  dot: 'bg-indigo-400',  glow: 'group-hover:border-indigo-400/60 group-hover:shadow-[0_14px_36px_rgba(129,140,248,0.16)]' },
              violet:  { iconBox: 'bg-violet-500/15 border-violet-400/40 text-violet-300', badge: 'text-violet-300',  dot: 'bg-violet-400',  glow: 'group-hover:border-violet-400/60 group-hover:shadow-[0_14px_36px_rgba(167,139,250,0.16)]' },
              pink:    { iconBox: 'bg-pink-500/15 border-pink-400/40 text-pink-300',       badge: 'text-pink-300',    dot: 'bg-pink-400',    glow: 'group-hover:border-pink-400/60 group-hover:shadow-[0_14px_36px_rgba(244,114,182,0.16)]' },
              orange:  { iconBox: 'bg-orange-500/15 border-orange-400/40 text-orange-300', badge: 'text-orange-300',  dot: 'bg-orange-400',  glow: 'group-hover:border-orange-400/60 group-hover:shadow-[0_14px_36px_rgba(251,146,60,0.16)]' },
              teal:    { iconBox: 'bg-teal-500/15 border-teal-400/40 text-teal-300',       badge: 'text-teal-300',    dot: 'bg-teal-400',    glow: 'group-hover:border-teal-400/60 group-hover:shadow-[0_14px_36px_rgba(45,212,191,0.16)]' },
              fuchsia: { iconBox: 'bg-fuchsia-500/15 border-fuchsia-400/40 text-fuchsia-300', badge: 'text-fuchsia-300', dot: 'bg-fuchsia-400', glow: 'group-hover:border-fuchsia-400/60 group-hover:shadow-[0_14px_36px_rgba(232,121,249,0.16)]' },
              lime:    { iconBox: 'bg-lime-500/15 border-lime-400/40 text-lime-300',       badge: 'text-lime-300',    dot: 'bg-lime-400',    glow: 'group-hover:border-lime-400/60 group-hover:shadow-[0_14px_36px_rgba(163,230,53,0.16)]' },
            };
            const palette = accentStyles[uc.accent ?? 'cyan'] ?? accentStyles.cyan;

            const roleHref = `/roles/${uc.slug ?? 'everyone'}`;

            return (
              <a
                key={uc.sector}
                href={roleHref}
                className={`group relative p-6 rounded-2xl surface backdrop-blur-2xl border border-slate-700/70 transition-all duration-300 flex flex-col justify-between hover:-translate-y-1.5 shadow-[0_8px_28px_rgba(0,0,0,0.32),inset_0_1px_1px_rgba(255,255,255,0.12)] overflow-hidden ${palette.glow}`}
              >
                <div>
                  {/* Top Row: Iconic Medallion + Sector Index */}
                  <div className="flex items-start justify-between gap-3 mb-5">
                    <div
                      className={`w-12 h-12 rounded-2xl border flex items-center justify-center transition-transform duration-300 group-hover:scale-110 shadow-[inset_0_1px_1px_rgba(255,255,255,0.2)] ${palette.iconBox}`}
                    >
                      <Icon className="w-6 h-6" />
                    </div>
                    <div className="text-right">
                      <span className={`block text-[10px] font-mono font-bold uppercase tracking-widest ${palette.badge}`}>
                        {uc.badge}
                      </span>
                      <span className="text-[10px] font-mono text-slate-500">
                        /{uc.sector}
                      </span>
                    </div>
                  </div>

                  {/* Friendly Title & Everyday Explanation */}
                  <h4 className="font-['Cinzel',serif] text-lg font-bold text-slate-100 leading-snug mb-2.5 group-hover:text-cyan-300 transition-colors">
                    {uc.title}
                  </h4>
                  <p className="text-sm text-slate-300 leading-relaxed font-sans">
                    {uc.desc}
                  </p>
                </div>

                {/* Direct Daily Benefit Pill + Explore Link */}
                {uc.benefit && (
                  <div className="mt-5 pt-3.5 border-t border-slate-800/70 flex items-center justify-between gap-2 font-mono text-[11px] text-slate-200">
                    <span className="inline-flex items-center gap-2 min-w-0">
                      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${palette.dot}`} />
                      <span className="truncate">{uc.benefit}</span>
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-cyan-300 group-hover:translate-x-0.5 transition-all shrink-0" />
                  </div>
                )}
              </a>
            );
          })}
        </div>

        {/* Universal Inclusion Safety-Net Banner */}
        <div className="mt-8 p-6 sm:p-8 rounded-3xl surface backdrop-blur-2xl border border-cyan-500/35 shadow-[0_12px_36px_rgba(0,0,0,0.35),inset_0_1px_1px_rgba(255,255,255,0.14)] flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4 text-center md:text-left flex-col sm:flex-row">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-cyan-500/20 to-amber-500/20 border border-cyan-400/40 flex items-center justify-center shrink-0">
              <HeartHandshake className="w-7 h-7 text-cyan-300" />
            </div>
            <div>
              <h4 className="font-['Cinzel',serif] text-lg sm:text-xl font-bold text-slate-100">
                Don’t see your role listed? You belong here too.
              </h4>
              <p className="mt-1 text-sm text-slate-300 max-w-2xl leading-relaxed">
                LOGOS is built as an international safety net for human cognition — free, private, and welcoming for every age, background, neurotype, and nation on Earth.
              </p>
            </div>
          </div>
          <a
            href="/roles"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-cyan-950/80 border border-cyan-400/40 hover:border-cyan-300 font-mono text-xs text-cyan-300 uppercase tracking-wider shrink-0 transition-colors"
          >
            <Globe2 className="w-4 h-4" />
            <span>EXPLORE ALL ROLES</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </ScrollReveal>
  </section>
);
};

export default FeaturesSection;
