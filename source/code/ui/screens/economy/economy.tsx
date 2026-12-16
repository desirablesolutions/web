import React, { useState } from 'react';
import { ScrollReveal } from '@/ui/components/reveal';
import { Audio } from '@/services/Audio';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  GitBranch,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { asset } from '@/utils/assets';
import { confSurface, resolveContentSource } from '@/configs/surface';
import { globalStyles, viewStyles } from '@/configs/styles';
import { Citations } from '@/ui/components/citations';
import { Latex } from '@/ui/components/latex';

const sectorsData = resolveContentSource<{
  sectors: Array<{ index: string; slug: string; name: string; relatedRoles: string[] }>;
}>('sectors');

interface WalkthroughStep {
  id: string;
  step: string;
  tag: string;
  title: string;
  summary: string;
  mechanism: string;
  takeaway: string;
}

interface EconomyPillar {
  number: string;
  title: string;
  description: string;
}

interface EconomyContent {
  badge: string;
  titleLead: string;
  titleAccent: string;
  subtitle: string;
  rallyQuote: {
    text: string;
    caption: string;
  };
  walkthroughBadge: string;
  walkthroughTitle: string;
  walkthroughSubtitle: string;
  steps: WalkthroughStep[];
  simulatorBadge: string;
  simulatorTitle: string;
  simulatorSubtitle: string;
  pillarsTitle: string;
  pillarsSubtitle: string;
  pillars: EconomyPillar[];
  cta: {
    title: string;
    description: string;
    primaryLabel: string;
    primaryHref: string;
    secondaryLabel: string;
    secondaryHref: string;
  };
}

const economyView = confSurface.resolveView<EconomyContent>('economy');

export interface EconomyDetailViewProps {
  content?: EconomyContent;
}

export const EconomyDetailView: React.FC<EconomyDetailViewProps> = ({
  content = economyView.props,
}) => {
  const steps = content.steps ?? [];
  const pillars = content.pillars ?? [];
  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const [usageAdoption, setUsageAdoption] = useState(74);
  const [trustLevel, setTrustLevel] = useState(84);
  const [productionLevel, setProductionLevel] = useState(86);
  const [mitoticR0, setMitoticR0] = useState(2.6);
  const dialSvgRef = React.useRef<SVGSVGElement | null>(null);
  const [isDraggingDial, setIsDraggingDial] = useState(false);

  const activeStep = steps[activeStepIdx] ?? steps[0];

  // 1. Thresholds:
  //    - Critical Citizen Usage Threshold (Θ_usage = 38%): network critical mass where P2P mutual support contracts out-scale state/corporate intermediaries.
  //    - Sovereign Commons Threshold (Θ_sovereign = 85%): complete conversion from coercive state participation to voluntary human-to-human treaties.
  const USAGE_CRITICAL_THRESHOLD = 38;
  const SOVEREIGN_THRESHOLD = 85;
  const usageThresholdCrossed = usageAdoption >= USAGE_CRITICAL_THRESHOLD;

  // 2. Cybernetic Loop Stability: geometric mean of Open-Audit Trust (T) & Co-op Production (P)
  const loopStability = Math.round(Math.sqrt(trustLevel * productionLevel));

  // 3. Sovereign Conversion Index: Ω(U, T, P, R₀) = √(T·P) · (0.58 + 0.42·(U/100)^0.75) · (1 + 0.16·ln(R₀))
  const usageFactor = 0.58 + 0.42 * Math.pow(usageAdoption / 100, 0.75);
  const viralFactor = 1 + 0.16 * Math.log(Math.max(1, mitoticR0));
  const omegaScore = Math.min(100, Math.round(loopStability * usageFactor * viralFactor));
  const thresholdCrossed = omegaScore >= SOVEREIGN_THRESHOLD && usageThresholdCrossed;

  // 4. Economy Conversion Breakdown (100% of Citizen Economic Flow):
  //    Converts from Extractive Country/State Overhead -> Direct Human-to-Human Mutual Support Contracts + Shared Commons Funding Pools
  const rawCountryShare = thresholdCrossed
    ? 0
    : Math.max(
        0,
        Math.min(
          64,
          Math.round(
            64 *
              (1 - (omegaScore / SOVEREIGN_THRESHOLD) * 0.72) *
              (usageThresholdCrossed ? 0.65 : 1.0),
          ),
        ),
      );
  const countryStateShare = rawCountryShare;
  const convertedHumanEconomy = 100 - countryStateShare;
  // Split converted human economy between Mutual Support Contracts (treaties like countries) and Shared Funding Pools
  const mutualContractsShare = Math.round(
    convertedHumanEconomy * (0.56 + (trustLevel / 100) * 0.08),
  );
  const sharedFundingShare = Math.max(0, convertedHumanEconomy - mutualContractsShare);

  // 5. Direct Citizen Advantage Metrics (vs. Status-Quo Extractive Country Baseline)
  //    - Baseline household extraction in status-quo country/corporate rent: ~$28,500/yr
  const citizenAnnualSavingsUsd = Math.round(
    (convertedHumanEconomy / 100) * 28500 * (0.75 + (productionLevel / 100) * 0.45),
  );
  const citizenHoursReclaimedWeekly = (
    (convertedHumanEconomy / 100) *
    (11.5 + (mitoticR0 - 1) * 1.45)
  ).toFixed(1);
  const prosperityMultiplier = (
    1 +
    (omegaScore / 100) * (productionLevel / 100) * (usageAdoption / 100) * (2.4 + mitoticR0 * 0.48)
  ).toFixed(2);
  const activeMutualTreatiesCount = Math.round(
    12 + (usageAdoption / 100) * 140 * Math.pow(mitoticR0, 0.85),
  );

  const handleStepSelect = (idx: number) => {
    Audio.getInstance().playGlassClick();
    setActiveStepIdx(idx);
  };

  const clamp = (val: number, min: number, max: number) => Math.min(max, Math.max(min, val));

  const updateUsageFromPointer = (clientX: number, clientY: number) => {
    const svg = dialSvgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = clientX - cx;
    const dy = clientY - cy;
    // Angle in degrees where top-center = 0, range -135deg to +135deg (270deg sweep)
    let deg = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
    if (deg > 180) deg -= 360;
    const clampedDeg = clamp(deg, -135, 135);
    const pct = Math.round(5 + ((clampedDeg + 135) / 270) * 95);
    setUsageAdoption(clamp(pct, 5, 100));
  };

  const applyPreset = (preset: { u: number; t: number; p: number; r0: number }) => {
    Audio.getInstance().playGlassClick();
    setUsageAdoption(preset.u);
    setTrustLevel(preset.t);
    setProductionLevel(preset.p);
    setMitoticR0(preset.r0);
  };

  const handleUsageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUsageAdoption(parseInt(e.target.value, 10));
    Audio.getInstance().playTick();
  };

  const handleTrustChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setTrustLevel(parseInt(e.target.value, 10));
    Audio.getInstance().playTick();
  };

  const handleProductionChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setProductionLevel(parseInt(e.target.value, 10));
    Audio.getInstance().playTick();
  };

  const handleMitoticChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setMitoticR0(parseFloat(e.target.value));
    Audio.getInstance().playTick();
  };

  const vStyle = viewStyles('economy');

  return (
    <div className={vStyle.shell}>
      {/* Masthead — Triquetra-only subtitle icon */}
      <ScrollReveal>
        <div className="relative z-10 text-center max-w-4xl mx-auto pt-5 sm:pt-8 pb-10">
          <div className={`${globalStyles.badgePill} mb-6`}>
            <img
              src={asset('logo')}
              alt=""
              className="w-3.5 h-3.5 object-contain filter drop-shadow-[0_0_4px_rgba(56,189,248,0.9)]"
            />
            <span>{content.badge}</span>
          </div>

          <h1 className="font-['Cinzel',serif] text-4xl sm:text-6xl font-black tracking-tight text-slate-100 mb-6 leading-[1.08] drop-shadow-[0_4px_24px_rgba(0,0,0,0.8)]">
            {content.titleLead}{' '}
            <span className="bg-gradient-to-r from-amber-300 via-rose-300 to-cyan-300 bg-clip-text text-transparent">
              {content.titleAccent}
            </span>
          </h1>

          <p className="font-serif text-lg sm:text-xl text-slate-300 font-light leading-relaxed max-w-3xl mx-auto">
            {content.subtitle}
          </p>
        </div>
      </ScrollReveal>

      {/* Rallying Quote Callout */}
      {content.rallyQuote && (
        <ScrollReveal delay={60}>
          <blockquote className="relative z-10 max-w-4xl mx-auto mb-16 p-8 sm:p-10 rounded-[2rem] surface backdrop-blur-2xl border border-amber-400/40 shadow-[0_0_50px_rgba(251,191,36,0.12),inset_0_1px_1px_rgba(255,255,255,0.14)] text-center overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(251,191,36,0.08),transparent_65%)] pointer-events-none" />
            <p className="relative font-['Cinzel',serif] text-xl sm:text-3xl font-bold text-slate-100 leading-snug tracking-wide">
              “{content.rallyQuote.text}”
            </p>
            <footer className="relative mt-4 font-mono text-[10px] sm:text-xs uppercase tracking-[0.22em] text-amber-300/90">
              {content.rallyQuote.caption}
            </footer>
          </blockquote>
        </ScrollReveal>
      )}

      {/* Formal Derivation: Economic Eversion via Contracts of Desire */}
      <ScrollReveal delay={80}>
        <section id="eversion-derivation" className="relative z-10 mb-20 p-6 sm:p-10 rounded-[2.5rem] surface backdrop-blur-2xl border border-cyan-500/35 shadow-[0_16px_48px_rgba(0,0,0,0.4)]">
          <div className="mb-8">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950/70 border border-cyan-500/40 font-mono text-[10px] uppercase tracking-widest text-cyan-300">
              01 · FORMAL DERIVATION · MATH, STRATEGY &amp; CODE
            </span>
            <h2 className="mt-3 font-['Cinzel',serif] text-2xl sm:text-4xl font-black text-slate-100">
              The Equation of <span className="text-cyan-300">Economic Eversion</span>
            </h2>
            <p className="mt-2 font-serif text-sm sm:text-base text-slate-300 max-w-3xl leading-relaxed">
              Economic eversion turns the extractive pyramid inside-out: instead of citizens paying
              coercive rent to states and platforms for access to technology, small{' '}
              <strong className="text-cyan-200">Contracts of Desire</strong> (micro-unions formed around
              shared technological advancement dependencies) compound mutual-support surplus until voluntary
              commons out-compete extraction.
            </p>
          </div>

          {/* Large, Clear, Mobile-First KaTeX Equations (Inline, No Mid-Line Breaks) */}
          <div className="space-y-4 mb-8">
            <Latex
              label="I. Penrose Abstract Index Loop & Contour Integrand (Micro-Union Mutual Support)"
              math={String.raw`\oint_{\gamma_k} \mathcal{C}^{\alpha}_{\ \beta}\,\delta x^{\beta} \;=\; \sum_{j \in \mathcal{U}_k} w^{\alpha}_{\ j}\,\Delta T^{j}_{\ \beta} \;-\; c_{\text{coord}}^{\alpha}`}
            />
            <Latex
              label="II. Formal D-Operator Derivative over Topos Pathways (Typology in Sub/Superscript)"
              math={String.raw`\mathcal{D}^{\,\text{co-op}}_{\,\tau \in \mathcal{E}}\!\left[\Phi^{\mu}_{\ \nu}\right] \;=\; \nabla^{\,\text{mut}}_{\tau}\Phi^{\mu}_{\ \nu} \;-\; \Gamma^{\mu}_{\ \nu\rho}\,R_{\text{ext}}^{\rho}`}
            />
            <Latex
              label="III. Economic Eversion Phase-Transition Threshold (Contracts of Desire)"
              math={String.raw`\Omega(U,T,P,R_0) \;=\; \sqrt{T\cdot P}\,\Bigl(0.58 + 0.42\,(U/100)^{0.75}\Bigr)\Bigl(1 + 0.16\ln R_0\Bigr) \;\ge\; \Theta_{\text{sovereign}}`}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {/* 1. Real-World Math */}
            <div className="p-5 rounded-2xl bg-slate-950/70 border border-slate-800/90 space-y-3">
              <div className="font-mono text-[10px] uppercase tracking-widest text-cyan-300">
                I. Penrose Index &amp; Topos Semantics
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Each closed contour <Latex display={false} math={String.raw`\gamma_k`} /> traces a
                micro-union loop of peers contracting mutual-support tensor{' '}
                <Latex display={false} math={String.raw`\mathcal{C}^{\alpha}_{\ \beta}`} /> over
                technological capability deltas <Latex display={false} math={String.raw`\Delta T^{j}_{\ \beta}`} />.
                The formal operator <Latex display={false} math={String.raw`\mathcal{D}^{\,\text{co-op}}_{\,\tau \in \mathcal{E}}`} />{' '}
                differentiates value along topos pathways <Latex display={false} math={String.raw`\tau`} />,
                inverting extractive rent <Latex display={false} math={String.raw`R_{\text{ext}}^{\rho}`} /> into commons surplus.
              </p>
            </div>

            {/* 2. Political Strategy */}
            <div className="p-5 rounded-2xl bg-slate-950/70 border border-slate-800/90 space-y-3">
              <div className="font-mono text-[10px] uppercase tracking-widest text-amber-300">
                II. Political Strategy
              </div>
              <ul className="space-y-2 text-xs text-slate-300 leading-relaxed">
                <li>
                  <strong className="text-slate-100">Dependency Inversion:</strong> Anchor micro-unions
                  on shared technical dependencies (local AI, mesh power, open-audit ledgers) so every
                  upgrade strengthens the union, not a monopoly.
                </li>
                <li>
                  <strong className="text-slate-100">Coordinated Exit (Hirschman):</strong> No permission
                  from legacy institutions is required; once adoption crosses{' '}
                  <code className="text-cyan-300">Θ_usage = 38%</code>, mutual treaties out-scale state overhead.
                </li>
                <li>
                  <strong className="text-slate-100">Polycentric Commons (Ostrom):</strong> Small,
                  high-trust cells federate via open cryptographic audits, eliminating free-rider decay.
                </li>
              </ul>
            </div>

            {/* 3. Executable Invariant */}
            <div className="p-5 rounded-2xl bg-slate-950/70 border border-slate-800/90 space-y-3">
              <div className="font-mono text-[10px] uppercase tracking-widest text-emerald-300">
                III. Contract of Desire (Invariant)
              </div>
              <pre className="p-3 rounded-xl bg-slate-900/90 border border-emerald-500/25 font-mono text-[11px] text-emerald-200 overflow-x-auto leading-relaxed">
{`type ContractOfDesire = {
  unionSize: number;      // k peers
  techDelta: number;      // ΔT shared capability
  coordCost: number;      // c_coord -> 0
  extractiveRent: number; // R_ext legacy tax
};

const everts = (c: ContractOfDesire) => {
  const leverage = Math.pow(c.unionSize, 1.35);
  const surplus = c.techDelta * leverage - c.coordCost;
  return surplus > c.extractiveRent;
};`}
              </pre>
            </div>
          </div>

          {/* 12 Sectors of Human Control Cross-Link Strip */}
          <div className="mt-7 pt-6 border-t border-slate-800/80">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <span className="font-mono text-[10px] uppercase tracking-widest text-amber-300">
                12 SECTORS OF HUMAN CONTROL · ROLE INTERSECTIONS
              </span>
              <a
                href="/sectors"
                className="inline-flex items-center gap-1 font-mono text-xs text-cyan-300 hover:text-cyan-200 transition-colors"
              >
                <span>Explore Interactive 12-Sector Dodecagram</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>
            <div className="flex flex-wrap gap-2">
              {(sectorsData.sectors ?? []).map((s) => (
                <a
                  key={s.slug}
                  href="/sectors"
                  className="px-3 py-1 rounded-full surface border border-slate-700/80 hover:border-cyan-400/60 font-mono text-[11px] text-slate-200 hover:text-cyan-300 transition-colors"
                >
                  {s.index} · {s.name}
                </a>
              ))}
            </div>
          </div>
        </section>
      </ScrollReveal>

      {/* Interactive 4-Stage Educational Walkthrough */}
      {activeStep && (
        <ScrollReveal delay={100}>
          <section id="walkthrough" className="relative z-10 mb-20">
            <div className="text-center max-w-3xl mx-auto mb-8">
              <span className="font-mono text-xs text-cyan-400 tracking-widest uppercase">
                {content.walkthroughBadge}
              </span>
              <h2 className="mt-2 font-['Cinzel',serif] text-2xl sm:text-4xl font-bold text-slate-100">
                {content.walkthroughTitle}
              </h2>
              <p className="mt-2 text-sm font-mono text-slate-400">
                {content.walkthroughSubtitle}
              </p>
            </div>

            {/* Step Selector Pills */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
              {steps.map((s, idx) => {
                const active = idx === activeStepIdx;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => handleStepSelect(idx)}
                    className={`p-4 rounded-2xl surface backdrop-blur-xl border text-left transition-all duration-200 cursor-pointer ${
                      active
                        ? 'border-cyan-400/80 shadow-[0_0_24px_rgba(56,189,248,0.22),inset_0_1px_1px_rgba(255,255,255,0.18)]'
                        : 'border-slate-700/70 hover:border-cyan-500/40 opacity-80 hover:opacity-100'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1.5 font-mono text-[10px] uppercase tracking-wider">
                      <span className={active ? 'text-cyan-300 font-bold' : 'text-slate-500'}>
                        STAGE {s.step}
                      </span>
                      <span className={active ? 'text-amber-300' : 'text-slate-500'}>
                        {s.tag}
                      </span>
                    </div>
                    <div className="font-['Cinzel',serif] text-sm font-bold text-slate-100 leading-snug">
                      {s.title}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Active Stage Detail Card */}
            <div className="p-7 sm:p-10 rounded-[2rem] surface backdrop-blur-2xl border border-cyan-500/30 shadow-[0_16px_48px_rgba(0,0,0,0.45),inset_0_1px_1px_rgba(255,255,255,0.14)]">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-5 mb-6 border-b border-slate-800/80">
                <div className="flex items-center gap-3">
                  <span className="px-3 py-1 rounded-full bg-cyan-950/80 border border-cyan-500/40 font-mono text-xs font-bold text-cyan-300">
                    STAGE {activeStep.step} / 0{steps.length}
                  </span>
                  <span className="font-mono text-xs uppercase tracking-widest text-amber-300">
                    {activeStep.tag}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={activeStepIdx === 0}
                    onClick={() => handleStepSelect(Math.max(0, activeStepIdx - 1))}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full surface border border-slate-700/70 font-mono text-[10px] uppercase text-slate-300 hover:border-cyan-400/60 disabled:opacity-40 cursor-pointer"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    PREV
                  </button>
                  <button
                    type="button"
                    disabled={activeStepIdx === steps.length - 1}
                    onClick={() => handleStepSelect(Math.min(steps.length - 1, activeStepIdx + 1))}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-cyan-400 text-slate-950 font-mono text-[10px] font-bold uppercase hover:bg-cyan-300 disabled:opacity-40 cursor-pointer"
                  >
                    NEXT
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <h3 className="font-['Cinzel',serif] text-2xl sm:text-3xl font-bold text-slate-100 mb-4">
                {activeStep.title}
              </h3>

              <p className="font-serif text-base sm:text-lg text-slate-300 leading-relaxed mb-6">
                {activeStep.summary}
              </p>

              <div className="p-4 rounded-2xl bg-cyan-950/35 border border-cyan-500/30 font-mono text-xs sm:text-sm text-cyan-200 mb-5 flex items-center gap-3">
                <RefreshCw className="w-4 h-4 text-cyan-400 shrink-0" />
                <span>{activeStep.mechanism}</span>
              </div>

              <div className="p-4 rounded-2xl surface border border-amber-500/30 font-serif text-sm sm:text-base text-slate-200 italic leading-relaxed">
                {activeStep.takeaway}
              </div>
            </div>
          </section>
        </ScrollReveal>
      )}

      {/* Interactive Citizen Conversion & Mutual-Support Economy Simulator */}
      <ScrollReveal delay={140}>
        <section id="simulator" className="relative z-10 mb-20 p-6 sm:p-11 rounded-[2.5rem] surface backdrop-blur-2xl border border-cyan-500/30 shadow-[0_0_60px_rgba(6,182,212,0.14)] overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-96 bg-[radial-gradient(ellipse_at_center,rgba(34,211,238,0.10),transparent_70%)] pointer-events-none" />

          <div className="max-w-5xl mx-auto">
            {/* Simulator Header & Scenario Preset Buttons */}
            <div className="mb-8 border-b border-cyan-500/20 pb-6 flex flex-col lg:flex-row lg:items-end justify-between gap-5">
              <div>
                <span className="font-mono text-xs text-cyan-400 tracking-widest uppercase">
                  {content.simulatorBadge}
                </span>
                <h2 className="mt-1 font-['Cinzel',serif] text-2xl sm:text-3xl font-bold text-slate-100">
                  {content.simulatorTitle}
                </h2>
                <p className="mt-2 text-sm font-mono text-slate-400 max-w-2xl">
                  {content.simulatorSubtitle}
                </p>
              </div>

              {/* Quick Scenario Presets for One-Tap Simulation */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-[10px] uppercase tracking-widest text-slate-400 mr-1">
                  PRESETS:
                </span>
                {[
                  { label: 'Status-Quo Country (18%)', u: 18, t: 38, p: 42, r0: 1.1 },
                  { label: 'Usage Threshold (38%)', u: 38, t: 68, p: 72, r0: 1.8 },
                  { label: 'Civic Majority (74%)', u: 74, t: 84, p: 86, r0: 2.6 },
                  { label: 'Sovereign Commons (96%)', u: 96, t: 96, p: 96, r0: 4.2 },
                ].map((pr) => {
                  const isActivePreset =
                    Math.abs(usageAdoption - pr.u) <= 3 && Math.abs(trustLevel - pr.t) <= 4;
                  return (
                    <button
                      key={pr.label}
                      type="button"
                      onClick={() => applyPreset(pr)}
                      className={`px-3 py-1.5 rounded-xl font-mono text-[11px] transition-all cursor-pointer border ${
                        isActivePreset
                          ? 'bg-cyan-400 text-slate-950 font-bold border-cyan-300 shadow-[0_0_16px_rgba(56,189,248,0.35)]'
                          : 'surface border-slate-700/80 text-slate-300 hover:border-cyan-400/60 hover:text-cyan-200'
                      }`}
                    >
                      {pr.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* LEFT (7 cols): Big Interactive Rotary Dial + 4 Big Tactile Sliders with -/+ Controls */}
              <div className="lg:col-span-7 space-y-6">
                {/* BIG MASTER INTERACTIVE ROTARY / ARC DIAL FOR CITIZEN ADOPTION & CONVERSION */}
                <div className="p-5 sm:p-6 rounded-2xl surface border border-cyan-500/35 flex flex-col sm:flex-row items-center gap-6">
                  {/* Interactive 220px SVG Rotary Dial — Drag or Click anywhere on the ring */}
                  <div className="relative shrink-0 select-none">
                    {(() => {
                      const size = 216;
                      const cx = size / 2;
                      const cy = size / 2;
                      const r = 82;
                      const pctNorm = (usageAdoption - 5) / 95;
                      const startAngle = -225 * (Math.PI / 180);
                      const sweepRad = 270 * (Math.PI / 180);
                      const currentAngle = startAngle + pctNorm * sweepRad;
                      const threshNorm = (USAGE_CRITICAL_THRESHOLD - 5) / 95;
                      const threshAngle = startAngle + threshNorm * sweepRad;
                      const circumference = 2 * Math.PI * r;
                      const arcLen = circumference * 0.75;
                      const filledLen = arcLen * pctNorm;
                      const thumbX = cx + r * Math.cos(currentAngle);
                      const thumbY = cy + r * Math.sin(currentAngle);
                      const threshX = cx + r * Math.cos(threshAngle);
                      const threshY = cy + r * Math.sin(threshAngle);

                      return (
                        <svg
                          ref={dialSvgRef}
                          width={size}
                          height={size}
                          viewBox={`0 0 ${size} ${size}`}
                          role="slider"
                          aria-label="Citizen Network Usage and Economy Conversion Dial"
                          aria-valuemin={5}
                          aria-valuemax={100}
                          aria-valuenow={usageAdoption}
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
                              e.preventDefault();
                              setUsageAdoption((v) => clamp(v + 2, 5, 100));
                            } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
                              e.preventDefault();
                              setUsageAdoption((v) => clamp(v - 2, 5, 100));
                            }
                          }}
                          onPointerDown={(e) => {
                            e.currentTarget.setPointerCapture(e.pointerId);
                            setIsDraggingDial(true);
                            updateUsageFromPointer(e.clientX, e.clientY);
                            Audio.getInstance().playTick();
                          }}
                          onPointerMove={(e) => {
                            if (!isDraggingDial) return;
                            updateUsageFromPointer(e.clientX, e.clientY);
                          }}
                          onPointerUp={(e) => {
                            if (isDraggingDial) {
                              e.currentTarget.releasePointerCapture(e.pointerId);
                              setIsDraggingDial(false);
                            }
                          }}
                          className="cursor-grab active:cursor-grabbing touch-none focus:outline-none"
                        >
                          <defs>
                            <linearGradient id="econ-dial-grad" x1="0%" y1="100%" x2="100%" y2="0%">
                              <stop offset="0%" stopColor="#38bdf8" />
                              <stop offset="55%" stopColor="#34d399" />
                              <stop offset="100%" stopColor="#fbbf24" />
                            </linearGradient>
                          </defs>

                          {/* Background 270° Track */}
                          <circle
                            cx={cx}
                            cy={cy}
                            r={r}
                            fill="none"
                            stroke="rgba(30, 41, 59, 0.95)"
                            strokeWidth="18"
                            strokeDasharray={`${arcLen} ${circumference}`}
                            strokeLinecap="round"
                            transform={`rotate(135 ${cx} ${cy})`}
                          />

                          {/* Active Filled 270° Arc */}
                          <circle
                            cx={cx}
                            cy={cy}
                            r={r}
                            fill="none"
                            stroke="url(#econ-dial-grad)"
                            strokeWidth="18"
                            strokeDasharray={`${filledLen} ${circumference}`}
                            strokeLinecap="round"
                            transform={`rotate(135 ${cx} ${cy})`}
                          />

                          {/* Critical Usage Threshold Marker (Θ_usage = 38%) */}
                          <circle
                            cx={threshX}
                            cy={threshY}
                            r={6}
                            fill="#fbbf24"
                            stroke="#020617"
                            strokeWidth="2"
                          />

                          {/* Large Draggable Dial Thumb Handle */}
                          <circle
                            cx={thumbX}
                            cy={thumbY}
                            r={15}
                            fill="#ffffff"
                            stroke="#020617"
                            strokeWidth="4"
                          />
                          <circle cx={thumbX} cy={thumbY} r={6} fill="#0284c7" />

                          {/* Center Telemetry Readout */}
                          <text
                            x={cx}
                            y={cy - 18}
                            textAnchor="middle"
                            className="fill-slate-400 font-mono text-[10px] uppercase tracking-widest"
                          >
                            CITIZEN USAGE
                          </text>
                          <text
                            x={cx}
                            y={cy + 12}
                            textAnchor="middle"
                            className="fill-white font-mono text-3xl font-black"
                          >
                            {usageAdoption}%
                          </text>
                          <text
                            x={cx}
                            y={cy + 32}
                            textAnchor="middle"
                            className={`font-mono text-[10px] font-bold ${
                              usageThresholdCrossed ? 'fill-emerald-300' : 'fill-amber-300'
                            }`}
                          >
                            {usageThresholdCrossed
                              ? `≥ Θ_usage (${USAGE_CRITICAL_THRESHOLD}%)`
                              : `< Θ_usage (${USAGE_CRITICAL_THRESHOLD}%)`}
                          </text>
                          <text
                            x={cx}
                            y={size - 14}
                            textAnchor="middle"
                            className="fill-cyan-300/90 font-mono text-[10px] uppercase tracking-wider"
                          >
                            DRAG OR TAP DIAL
                          </text>
                        </svg>
                      );
                    })()}
                  </div>

                  {/* Right of Rotary Dial: Direct Stepper Controls & Usage Explanation */}
                  <div className="flex-1 space-y-3.5 w-full">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs uppercase tracking-wider text-cyan-300 font-bold">
                        1. Citizen Usage &amp; Treaty Adoption (U)
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full font-mono text-[11px] font-bold border ${
                          usageThresholdCrossed
                            ? 'bg-emerald-950/80 text-emerald-300 border-emerald-500/40'
                            : 'bg-amber-950/80 text-amber-300 border-amber-500/40'
                        }`}
                      >
                        {usageThresholdCrossed ? 'CRITICAL MASS ACTIVE' : 'PRE-THRESHOLD'}
                      </span>
                    </div>

                    <p className="font-serif text-xs sm:text-sm text-slate-300 leading-relaxed">
                      Move the big rotary dial or track slider below. Once{' '}
                      <strong className="text-cyan-300">
                        {USAGE_CRITICAL_THRESHOLD}% of citizens
                      </strong>{' '}
                      transact via shared funding and mutual support contracts, peer-to-peer civic
                      treaties outcompete coercive state taxation.
                    </p>

                    {/* Big Tactile Track + Large -5% / +5% Step Buttons */}
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        aria-label="Decrease citizen usage by 5 percent"
                        onClick={() => {
                          setUsageAdoption((v) => clamp(v - 5, 5, 100));
                          Audio.getInstance().playTick();
                        }}
                        className="w-11 h-11 rounded-xl surface border border-slate-600/80 hover:border-cyan-400 text-slate-100 font-mono text-lg font-bold flex items-center justify-center shrink-0 cursor-pointer active:scale-95"
                      >
                        −
                      </button>
                      <input
                        type="range"
                        min="5"
                        max="100"
                        step="1"
                        value={usageAdoption}
                        onChange={handleUsageChange}
                        aria-label="Citizen Network Usage Slider"
                        className="aa-economy-slider flex-1"
                      />
                      <button
                        type="button"
                        aria-label="Increase citizen usage by 5 percent"
                        onClick={() => {
                          setUsageAdoption((v) => clamp(v + 5, 5, 100));
                          Audio.getInstance().playTick();
                        }}
                        className="w-11 h-11 rounded-xl surface border border-slate-600/80 hover:border-cyan-400 text-slate-100 font-mono text-lg font-bold flex items-center justify-center shrink-0 cursor-pointer active:scale-95"
                      >
                        +
                      </button>
                    </div>
                    <div className="flex justify-between text-[10px] font-mono text-slate-400">
                      <span>5% (Isolated)</span>
                      <span className="text-amber-300 font-bold">
                        38% (Θ_usage Tipping Point)
                      </span>
                      <span>100% (Universal)</span>
                    </div>
                  </div>
                </div>

                {/* DIAL 2: Community Trust & Mutual Contract Reliability (T) */}
                <div className="p-4 sm:p-5 rounded-2xl surface border border-slate-700/80 space-y-2.5">
                  <div className="flex justify-between items-center gap-2">
                    <label
                      htmlFor="econ-trust-slider"
                      className="font-mono text-xs sm:text-sm font-bold text-slate-200"
                    >
                      2. Mutual Contract Trust &amp; Open-Audit Transparency (T)
                    </label>
                    <span className="font-mono text-base font-black text-cyan-300 bg-cyan-950/80 px-3 py-1 rounded-lg border border-cyan-500/40">
                      {trustLevel}%
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      aria-label="Decrease trust by 5 percent"
                      onClick={() => {
                        setTrustLevel((v) => clamp(v - 5, 20, 100));
                        Audio.getInstance().playTick();
                      }}
                      className="w-10 h-10 rounded-xl surface border border-slate-600/80 hover:border-cyan-400 text-slate-100 font-mono text-base font-bold flex items-center justify-center shrink-0 cursor-pointer active:scale-95"
                    >
                      −
                    </button>
                    <input
                      id="econ-trust-slider"
                      type="range"
                      min="20"
                      max="100"
                      step="1"
                      value={trustLevel}
                      onChange={handleTrustChange}
                      className="aa-economy-slider flex-1"
                    />
                    <button
                      type="button"
                      aria-label="Increase trust by 5 percent"
                      onClick={() => {
                        setTrustLevel((v) => clamp(v + 5, 20, 100));
                        Audio.getInstance().playTick();
                      }}
                      className="w-10 h-10 rounded-xl surface border border-slate-600/80 hover:border-cyan-400 text-slate-100 font-mono text-base font-bold flex items-center justify-center shrink-0 cursor-pointer active:scale-95"
                    >
                      +
                    </button>
                  </div>
                  <div className="flex justify-between text-[10px] font-mono text-slate-400">
                    <span>20% (Opaque State/Corp Rent)</span>
                    <span>60% (Federated Audit)</span>
                    <span>100% (Cryptographic Proof)</span>
                  </div>
                </div>

                {/* DIAL 3: Shared Funding & Cooperative Productive Capacity (P) */}
                <div className="p-4 sm:p-5 rounded-2xl surface border border-slate-700/80 space-y-2.5">
                  <div className="flex justify-between items-center gap-2">
                    <label
                      htmlFor="econ-prod-slider"
                      className="font-mono text-xs sm:text-sm font-bold text-slate-200"
                    >
                      3. Shared Funding &amp; Co-op Productive Capacity (P)
                    </label>
                    <span className="font-mono text-base font-black text-emerald-300 bg-emerald-950/80 px-3 py-1 rounded-lg border border-emerald-500/40">
                      {productionLevel}%
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      aria-label="Decrease production by 5 percent"
                      onClick={() => {
                        setProductionLevel((v) => clamp(v - 5, 20, 100));
                        Audio.getInstance().playTick();
                      }}
                      className="w-10 h-10 rounded-xl surface border border-slate-600/80 hover:border-emerald-400 text-slate-100 font-mono text-base font-bold flex items-center justify-center shrink-0 cursor-pointer active:scale-95"
                    >
                      −
                    </button>
                    <input
                      id="econ-prod-slider"
                      type="range"
                      min="20"
                      max="100"
                      step="1"
                      value={productionLevel}
                      onChange={handleProductionChange}
                      className="aa-economy-slider flex-1"
                    />
                    <button
                      type="button"
                      aria-label="Increase production by 5 percent"
                      onClick={() => {
                        setProductionLevel((v) => clamp(v + 5, 20, 100));
                        Audio.getInstance().playTick();
                      }}
                      className="w-10 h-10 rounded-xl surface border border-slate-600/80 hover:border-emerald-400 text-slate-100 font-mono text-base font-bold flex items-center justify-center shrink-0 cursor-pointer active:scale-95"
                    >
                      +
                    </button>
                  </div>
                  <div className="flex justify-between text-[10px] font-mono text-slate-400">
                    <span>20% (Extractive Dependence)</span>
                    <span>60% (Shared Treasury Pools)</span>
                    <span>100% (Autonomous Commons)</span>
                  </div>
                </div>

                {/* DIAL 4: Mitotic Commons Spread Rate (R₀) */}
                <div className="p-4 sm:p-5 rounded-2xl surface border border-slate-700/80 space-y-2.5">
                  <div className="flex justify-between items-center gap-2">
                    <label
                      htmlFor="econ-r0-slider"
                      className="font-mono text-xs sm:text-sm font-bold text-slate-200"
                    >
                      4. Mitotic Treaty Replication Rate (R₀ · Inter-Citizen Spread)
                    </label>
                    <span className="font-mono text-base font-black text-amber-300 bg-amber-950/80 px-3 py-1 rounded-lg border border-amber-500/40">
                      R₀ = {mitoticR0.toFixed(1)}x
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      aria-label="Decrease mitotic spread rate"
                      onClick={() => {
                        setMitoticR0((v) => Number(clamp(v - 0.3, 1.0, 5.0).toFixed(1)));
                        Audio.getInstance().playTick();
                      }}
                      className="w-10 h-10 rounded-xl surface border border-slate-600/80 hover:border-amber-400 text-slate-100 font-mono text-base font-bold flex items-center justify-center shrink-0 cursor-pointer active:scale-95"
                    >
                      −
                    </button>
                    <input
                      id="econ-r0-slider"
                      type="range"
                      min="1.0"
                      max="5.0"
                      step="0.1"
                      value={mitoticR0}
                      onChange={handleMitoticChange}
                      className="aa-economy-slider flex-1"
                    />
                    <button
                      type="button"
                      aria-label="Increase mitotic spread rate"
                      onClick={() => {
                        setMitoticR0((v) => Number(clamp(v + 0.3, 1.0, 5.0).toFixed(1)));
                        Audio.getInstance().playTick();
                      }}
                      className="w-10 h-10 rounded-xl surface border border-slate-600/80 hover:border-amber-400 text-slate-100 font-mono text-base font-bold flex items-center justify-center shrink-0 cursor-pointer active:scale-95"
                    >
                      +
                    </button>
                  </div>
                  <div className="flex justify-between text-[10px] font-mono text-slate-400">
                    <span>1.0x (Linear Adoption)</span>
                    <span>2.5x (Mitotic Cell Division)</span>
                    <span>5.0x (Exponential Treaty Mesh)</span>
                  </div>
                </div>
              </div>

              {/* RIGHT (5 cols): Economy Conversion Breakdown (Country -> Other Humans) & Citizen Advantage */}
              <div className="lg:col-span-5 space-y-5">
                {/* 1. ECONOMY CONVERSION METER: Country/State -> Other Humans via Mutual Support Contracts & Shared Funding */}
                <div className="p-5 sm:p-6 rounded-2xl surface border border-cyan-500/40 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] uppercase tracking-widest text-cyan-300 font-bold">
                      ECONOMY CONVERSION: COUNTRY → OTHER HUMANS
                    </span>
                    <span className="font-mono text-xs font-bold text-emerald-300">
                      {convertedHumanEconomy}% PEER-TO-PEER
                    </span>
                  </div>

                  {/* Stacked 3-Segment Conversion Bar */}
                  <div className="h-5 w-full rounded-full bg-slate-950 border border-slate-700/80 overflow-hidden flex p-0.5 gap-0.5">
                    {countryStateShare > 0 && (
                      <div
                        style={{ width: `${countryStateShare}%` }}
                        className="h-full bg-rose-500/85 rounded-l-full transition-all duration-300"
                        title={`Extractive Country / State & Corporate Rent: ${countryStateShare}%`}
                      />
                    )}
                    <div
                      style={{ width: `${mutualContractsShare}%` }}
                      className="h-full bg-cyan-400 transition-all duration-300"
                      title={`Peer-to-Peer Mutual Support Contracts (Like Countries): ${mutualContractsShare}%`}
                    />
                    <div
                      style={{ width: `${sharedFundingShare}%` }}
                      className="h-full bg-emerald-400 rounded-r-full transition-all duration-300"
                      title={`Shared Commons Funding Pools: ${sharedFundingShare}%`}
                    />
                  </div>

                  {/* 3 Conversion Ledger Rows */}
                  <div className="space-y-2.5 font-mono text-xs">
                    <div className="flex items-center justify-between p-2.5 rounded-xl bg-rose-950/35 border border-rose-500/30">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-rose-400 shrink-0" />
                        <div>
                          <div className="text-rose-200 font-bold">
                            Country / State &amp; Corporate Extraction (G_state)
                          </div>
                          <div className="text-[10px] text-rose-300/75">
                            Coercive tax, debt interest &amp; bureaucratic middleman rent
                          </div>
                        </div>
                      </div>
                      <span className="text-base font-black text-rose-300 ml-2">
                        {countryStateShare}%
                      </span>
                    </div>

                    <div className="flex items-center justify-between p-2.5 rounded-xl bg-cyan-950/40 border border-cyan-500/35">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 shrink-0" />
                        <div>
                          <div className="text-cyan-200 font-bold">
                            Mutual Support Contracts (Citizen-to-Citizen Treaties)
                          </div>
                          <div className="text-[10px] text-cyan-300/80">
                            Healthcare, housing, defense &amp; arbitration covenants ({activeMutualTreatiesCount} active treaties)
                          </div>
                        </div>
                      </div>
                      <span className="text-base font-black text-cyan-300 ml-2">
                        {mutualContractsShare}%
                      </span>
                    </div>

                    <div className="flex items-center justify-between p-2.5 rounded-xl bg-emerald-950/40 border border-emerald-500/35">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 shrink-0" />
                        <div>
                          <div className="text-emerald-200 font-bold">
                            Shared Commons Funding Pools (Direct Human Treasury)
                          </div>
                          <div className="text-[10px] text-emerald-300/80">
                            Co-funded civic infrastructure, open tooling &amp; emergency relief
                          </div>
                        </div>
                      </div>
                      <span className="text-base font-black text-emerald-300 ml-2">
                        {sharedFundingShare}%
                      </span>
                    </div>
                  </div>
                </div>

                {/* 2. DIRECT CITIZEN ADVANTAGE CARDS */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="p-4 rounded-2xl bg-emerald-950/35 border border-emerald-500/35">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-300 font-bold">
                        CITIZEN NET GAIN / YR
                      </span>
                      <TrendingUp className="w-4 h-4 text-emerald-400" />
                    </div>
                    <div className="font-mono text-2xl sm:text-3xl font-black text-white">
                      +${citizenAnnualSavingsUsd.toLocaleString('en-US')}
                    </div>
                    <p className="mt-1 text-[11px] font-mono text-emerald-300/85">
                      Retained per household vs. state tax &amp; rent extraction ({prosperityMultiplier}x dividend)
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-cyan-950/40 border border-cyan-500/35">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[10px] font-mono uppercase tracking-wider text-cyan-300 font-bold">
                        LIFE-TIME RECLAIMED
                      </span>
                      <ShieldCheck className="w-4 h-4 text-cyan-400" />
                    </div>
                    <div className="font-mono text-2xl sm:text-3xl font-black text-white">
                      +{citizenHoursReclaimedWeekly}h<span className="text-sm font-normal text-cyan-300">/wk</span>
                    </div>
                    <p className="mt-1 text-[11px] font-mono text-cyan-300/85">
                      Freed from compliance overhead • Loop stability {loopStability}%
                    </p>
                  </div>
                </div>

                {/* 3. FORMAL THRESHOLD EQUATIONS FOR USER USAGE & STATE-TO-HUMAN CONVERSION */}
                <div className="p-4 sm:p-5 rounded-2xl surface border border-cyan-500/35 font-mono text-xs space-y-2.5">
                  <div className="flex items-center justify-between text-[10px] uppercase tracking-widest text-cyan-300">
                    <span>USAGE &amp; SOVEREIGN CONVERSION THRESHOLD</span>
                    <span className={thresholdCrossed ? 'text-emerald-300 font-bold' : 'text-amber-300 font-bold'}>
                      Ω = {omegaScore}% / Θ = {SOVEREIGN_THRESHOLD}%
                    </span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 text-slate-100 text-[11px] space-y-1 overflow-x-auto">
                    <div>
                      1) U_usage ({usageAdoption}%) ≥ Θ_usage ({USAGE_CRITICAL_THRESHOLD}%) ⇒ P2P Treaties Out-Scale State
                    </div>
                    <div>
                      2) Ω(U,T,P,R₀) = √(T·P)·(0.58 + 0.42·U^0.75)·(1 + α·ln R₀) ≥ Θ ({SOVEREIGN_THRESHOLD}%) ⇒ G_state → 0%
                    </div>
                  </div>
                  <div
                    className={`text-[11px] leading-relaxed ${
                      thresholdCrossed ? 'text-emerald-300' : 'text-amber-200/90'
                    }`}
                  >
                    {thresholdCrossed
                      ? `✔ BOTH THRESHOLDS CROSSED (U = ${usageAdoption}% ≥ ${USAGE_CRITICAL_THRESHOLD}%, Ω = ${omegaScore}% ≥ ${SOVEREIGN_THRESHOLD}%): 100% of civic protection & capital now flows directly between humans via mutual support contracts (${mutualContractsShare}%) and shared funding pools (${sharedFundingShare}%), acting as voluntary peer-to-peer countries with G_state = 0%.`
                      : !usageThresholdCrossed
                        ? `Move the Citizen Usage dial up by +${USAGE_CRITICAL_THRESHOLD - usageAdoption}% to cross the ${USAGE_CRITICAL_THRESHOLD}% network adoption tipping point where mutual support contracts lock in.`
                        : `Citizen usage has crossed the ${USAGE_CRITICAL_THRESHOLD}% tipping point! Raise Usage, Trust, Production, or R₀ by +${SOVEREIGN_THRESHOLD - omegaScore}% Ω to complete 100% conversion from state overhead to peer-to-peer human contracts.`}
                  </div>
                </div>
              </div>
            </div>
          </div>

        </section>
      </ScrollReveal>

      {/* Three Invariants */}
      <ScrollReveal delay={180}>
        <section id="pillars" className="mb-20">
          <div className="text-center max-w-3xl mx-auto mb-10">
            <h2 className="font-['Cinzel',serif] text-2xl sm:text-4xl font-bold text-slate-100">
              {content.pillarsTitle}
            </h2>
            <p className="mt-2 text-sm font-mono text-slate-400">
              {content.pillarsSubtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {pillars.map((p) => (
              <div
                key={p.number}
                className="p-7 rounded-3xl surface backdrop-blur-xl border border-slate-700/70 hover:border-cyan-500/40 transition-all"
              >
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950/70 border border-cyan-500/40 font-mono text-xs font-bold text-cyan-300 mb-4">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>INVARIANT {p.number}</span>
                </div>
                <h3 className="font-['Cinzel',serif] text-xl font-bold text-slate-100 mb-3">
                  {p.title}
                </h3>
                <p className="font-serif text-sm sm:text-base text-slate-300 leading-relaxed">
                  {p.description}
                </p>
              </div>
            ))}
          </div>

        </section>
      </ScrollReveal>

      {/* Shared Citations Accordion */}
      <div className="max-w-5xl mx-auto mb-16">
        <Citations
          domain="economy"
          id="citations"
          badge="ECONOMIC & INSTITUTIONAL LITERATURE"
          title="Citations"
          subtitle="Peer-reviewed economics, game theory, and commons governance foundations for Economic Eversion and Contracts of Desire."
        />
      </div>

      {/* CTA */}
      {content.cta && (
        <ScrollReveal delay={200}>
          <section id="cta" className="p-8 sm:p-12 rounded-[2.5rem] surface backdrop-blur-2xl border border-cyan-500/30 text-center max-w-4xl mx-auto">
            <h2 className="font-['Cinzel',serif] text-2xl sm:text-3xl font-bold text-slate-100 mb-3">
              {content.cta.title}
            </h2>
            <p className="font-serif text-base sm:text-lg text-slate-300 max-w-2xl mx-auto mb-7">
              {content.cta.description}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <a
                href={content.cta.primaryHref}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-cyan-400 text-slate-950 font-mono text-xs font-bold uppercase tracking-wider hover:bg-cyan-300 transition-colors"
              >
                <GitBranch className="w-4 h-4" />
                <span>{content.cta.primaryLabel}</span>
              </a>
              <a
                href={content.cta.secondaryHref}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full surface border border-cyan-500/40 text-cyan-300 font-mono text-xs uppercase tracking-wider hover:border-cyan-300 transition-colors"
              >
                <span>{content.cta.secondaryLabel}</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          </section>
        </ScrollReveal>
      )}
    </div>
  );
};

export default EconomyDetailView;
