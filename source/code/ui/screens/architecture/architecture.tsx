import React, { useState } from 'react';
import { ScrollReveal } from '@/ui/components/reveal';
import {
  Terminal,
  Eye,
  Compass,
  Zap,
  Apple,
  Monitor,
} from 'lucide-react';
import { asset } from '@/utils/assets';
import { confSurface } from '@/configs/surface';
import { Latex } from '@/ui/components/latex';

/* ---- Section copy + payloads (loaded from confs/architecture.edn) -------- */
interface ArchitectureContent {
  badge: string;
  titleLead: string;
  titleAccent: string;
  quote: string;
  benchmarksTitle: string;
  benchmarksSubtitle: string;
  downloadTitle: string;
  downloadSubtitle: string;
}
interface ArchitectureSubmodule { name: string; desc: string }
interface ArchitectureLayer {
  title: string; tagline: string; description: string;
  submodules: ArchitectureSubmodule[]; codeSample: string;
}
type ArchitectureLayerKey = 'perceive' | 'reason' | 'act';
interface ArchitectureLayers extends Record<ArchitectureLayerKey, ArchitectureLayer> {}
interface BenchmarkRow { metric: string; logos: string; others: string; diff: string }

interface ArchitectureProps extends ArchitectureContent {
  layers: ArchitectureLayers;
  benchmarks: BenchmarkRow[];
}

const archView = confSurface.resolveView<ArchitectureProps>('architecture');

export interface ArchitectureDetailViewProps {
  /** Section copy override. */
  content?: ArchitectureContent;
  /** Layer payloads override. */
  layers?: ArchitectureLayers;
  /** Benchmark rows override. */
  benchmarks?: BenchmarkRow[];
}

export const ArchitectureDetailView: React.FC<ArchitectureDetailViewProps> = ({
  content = archView.props,
  layers = archView.props.layers,
  benchmarks = archView.props.benchmarks,
}) => {
  const [activeLayer, setActiveLayer] = useState<'perceive' | 'reason' | 'act'>('perceive');

  const architectureLayers = layers;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 relative">

      {/* Hero Header */}
      <ScrollReveal className="relative z-10 text-center max-w-4xl mx-auto pt-10 pb-16">
        <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-cyan-950/80 surface light:bg-cyan-50/90 border border-cyan-500/40 text-cyan-300 font-mono text-xs uppercase tracking-widest mb-6 shadow-[0_0_20px_rgba(56,189,248,0.25)]">
          <img src={asset('logo')} alt="" className="w-4 h-4 object-contain filter drop-shadow-[0_0_6px_rgba(56,189,248,0.9)]" />
          <span>{content.badge}</span>
        </div>

        <h1 className="font-['Cinzel',serif] text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-slate-100 leading-[1.08]">
          {content.titleLead}{' '}
          <span className="block text-transparent bg-clip-text bg-linear-to-r from-cyan-400 via-sky-200 to-indigo-300">
            {content.titleAccent}
          </span>
        </h1>

        <p className="mt-6 font-['Cormorant_Garamond',serif] text-xl sm:text-2xl text-slate-300 italic max-w-3xl mx-auto leading-relaxed">
          {content.quote}
        </p>
      </ScrollReveal>

      {/* URI-Channel P2P Sheaf Architecture (Anytype-Style Personal Channels) */}
      <ScrollReveal className="relative z-10 max-w-5xl mx-auto mb-16">
        <section id="sheaf-p2p" className="p-6 sm:p-10 rounded-[2.5rem] surface border border-cyan-500/35 backdrop-blur-2xl shadow-2xl space-y-6">
          <div>
            <span className="inline-block px-3 py-1 rounded-full bg-cyan-950/80 border border-cyan-500/40 text-cyan-300 font-mono text-[10px] uppercase tracking-widest mb-3">
              URI-CHANNEL P2P TOPOLOGY · SHEAFABLE ANYTYPE CHANNELS
            </span>
            <h2 className="text-2xl sm:text-4xl font-bold font-['Cinzel',serif] text-slate-100">
              Personal URI Channels Glued as Mathematical Sheaves
            </h2>
            <p className="mt-2 text-sm sm:text-base text-slate-300 leading-relaxed max-w-3xl">
              Every citizen owns local-first, content-addressed channels (inspired by Anytype objects
              and CRDT DAGs) addressed by deterministic URIs. When two peers share an overlap, their
              local channels restrict and glue cleanly into a shared community sheaf — with zero central broker.
            </p>
          </div>

          {/* Visual URI-Channel -> Sheaf Gluing Diagram */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
            <div className="space-y-2.5">
              {[
                { uri: 'logos://peer/ada/care', label: 'Individual Channel U₁', tone: 'border-cyan-500/40 text-cyan-300' },
                { uri: 'logos://peer/kofi/grid', label: 'Individual Channel U₂', tone: 'border-emerald-500/40 text-emerald-300' },
                { uri: 'logos://peer/mina/clinic', label: 'Individual Channel U₃', tone: 'border-amber-500/40 text-amber-300' },
              ].map((ch) => (
                <div key={ch.uri} className={`p-3.5 rounded-2xl bg-slate-950/75 border ${ch.tone} font-mono`}>
                  <div className="text-[10px] uppercase tracking-widest opacity-80">{ch.label}</div>
                  <div className="mt-1 text-xs font-bold truncate">{ch.uri}</div>
                </div>
              ))}
            </div>

            <div className="p-4 rounded-2xl bg-slate-950/60 border border-purple-500/35 text-center space-y-2">
              <div className="font-mono text-[10px] uppercase tracking-widest text-purple-300">
                Restriction &amp; Overlap Sync
              </div>
              <Latex
                display={false}
                math={String.raw`\rho_{U_i,\, U_i \cap U_j}(s_i) = \rho_{U_j,\, U_i \cap U_j}(s_j)`}
                className="text-sm sm:text-base"
              />
              <p className="text-[11px] text-slate-400">
                Peers verify signed CRDT state only on shared intersections — private local data never leaves the device.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-gradient-to-br from-cyan-950/70 via-slate-950/90 to-emerald-950/60 border border-cyan-400/50 space-y-2">
              <div className="font-mono text-[10px] uppercase tracking-widest text-emerald-300">
                Glued Community Sheaf
              </div>
              <div className="font-mono text-xs font-bold text-cyan-200">
                logos://sheaf/bioregion-7/commons
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Deterministic global section synthesized directly from sovereign peer channels — forkable, offline-resilient, and mathematically coherent.
              </p>
            </div>
          </div>

          <Latex
            label="Sheaf Gluing Axiom (Pullback over Channel Intersections)"
            math={String.raw`\mathcal{F}(U_i \cup U_j) \;\cong\; \mathcal{F}(U_i) \times_{\mathcal{F}(U_i \cap U_j)} \mathcal{F}(U_j)`}
          />
        </section>
      </ScrollReveal>

      {/* Layer Navigation Tabs */}
      <ScrollReveal className="relative z-10 max-w-4xl mx-auto mb-12">
        <div id="layers" className="p-1.5 rounded-full surface border border-cyan-500/30 backdrop-blur-2xl flex flex-wrap sm:flex-nowrap justify-between gap-1">
          {(['perceive', 'reason', 'act'] as const).map((layer) => (
            <button
              key={layer}
              onClick={() => setActiveLayer(layer)}
              className={`flex-1 py-3 px-6 rounded-full font-mono text-xs uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-2 ${
                activeLayer === layer
                  ? 'bg-linear-to-r from-cyan-500 to-indigo-600 text-white font-bold shadow-[0_0_20px_rgba(56,189,248,0.35)]'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              {layer === 'perceive' && <Eye className="w-4 h-4" />}
              {layer === 'reason' && <Compass className="w-4 h-4" />}
              {layer === 'act' && <Zap className="w-4 h-4" />}
              <span>{layer}</span>
            </button>
          ))}
        </div>
      </ScrollReveal>

      {/* Active Layer Deep Dive Card */}
      <ScrollReveal className="relative z-10 max-w-5xl mx-auto mb-20">
        {(() => {
          const l = architectureLayers[activeLayer];
          return (
            <div className="p-8 sm:p-14 rounded-[2.5rem] surface border border-cyan-500/30 backdrop-blur-2xl shadow-2xl overflow-hidden">
              <div className="inline-block px-3 py-1 rounded-full bg-cyan-950/80 surface light:bg-cyan-50/90 border border-cyan-500/40 text-cyan-300 font-mono text-xs uppercase tracking-widest mb-3">
                {l.tagline}
              </div>

              <h2 className="text-2xl sm:text-4xl font-bold font-['Cinzel',serif] text-slate-100 mb-4">
                {l.title}
              </h2>

              <p className="text-sm sm:text-base text-slate-300 font-light leading-relaxed mb-8">
                {l.description}
              </p>

              {/* Submodules Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                {l.submodules.map((sm, i) => (
                  <div key={i} className="p-5 rounded-2xl surface border border-slate-800">
                    <div className="font-mono text-xs text-cyan-400 font-bold mb-1.5">{sm.name}</div>
                    <div className="text-xs text-slate-400 leading-relaxed">{sm.desc}</div>
                  </div>
                ))}
              </div>

              {/* Live Code Snippet */}
              <div className="rounded-2xl bg-slate-950 border border-slate-800/80 p-5 font-mono text-xs overflow-x-auto text-cyan-300/90 shadow-inner">
                <div className="flex items-center justify-between text-[11px] text-slate-500 pb-3 border-b border-slate-900 mb-3">
                  <span>KERNEL INTERFACE SPECIFICATION // TYPESCRIPT</span>
                  <span>IMMUTABLE RUNTIME</span>
                </div>
                <pre>{l.codeSample}</pre>
              </div>
            </div>
          );
        })()}
      </ScrollReveal>

      {/* Production Performance Benchmarks */}
      <ScrollReveal className="relative z-10 max-w-5xl mx-auto mb-20">
        <section id="benchmarks" className="p-8 sm:p-12 rounded-[2.5rem] surface border border-slate-800 backdrop-blur-2xl">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h3 className="font-['Cinzel',serif] text-2xl sm:text-3xl font-bold text-slate-100 uppercase">
              {content.benchmarksTitle}
            </h3>
            <p className="mt-2 text-xs font-mono text-slate-400 uppercase tracking-wider">
              {content.benchmarksSubtitle}
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left font-mono text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-slate-500 text-[11px]">
                  <th className="py-3 px-4">PERFORMANCE METRIC</th>
                  <th className="py-3 px-4 text-cyan-400 font-bold">LOGOS-OS MACH 1</th>
                  <th className="py-3 px-4">STANDARD CHAT LLM</th>
                  <th className="py-3 px-4 text-emerald-400">MEASURED DELTA</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {benchmarks.map((b, i) => (
                  <tr key={i} className="hover:bg-slate-800/30 transition-colors">
                    <td className="py-4 px-4 font-semibold text-slate-200">{b.metric}</td>
                    <td className="py-4 px-4 font-bold text-cyan-300">{b.logos}</td>
                    <td className="py-4 px-4 text-slate-400">{b.others}</td>
                    <td className="py-4 px-4 font-bold text-emerald-400">{b.diff}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </ScrollReveal>

      {/* Client Binary Releases Strip */}
      <ScrollReveal className="relative z-10 max-w-5xl mx-auto text-center">
        <div id="releases" className="p-8 sm:p-12 rounded-[2.5rem] surface border border-cyan-500/20 backdrop-blur-xl">
          <h4 className="font-['Cinzel',serif] text-xl sm:text-2xl font-bold text-slate-100 uppercase mb-2">
            {content.downloadTitle}
          </h4>
          <p className="text-xs font-mono text-slate-400 max-w-md mx-auto mb-6">
            {content.downloadSubtitle}
          </p>

          <div className="flex flex-wrap justify-center gap-4">
            <button
              onClick={() => alert('LOGOS macOS/iOS client compiling for TestFlight.')}
              className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-slate-800/80 hover:bg-slate-700 border border-slate-700 text-xs font-mono text-slate-200 cursor-pointer transition-all"
            >
              <Apple className="w-4 h-4 text-cyan-400" />
              <span>APPLE SILICON / IOS</span>
            </button>
            <button
              onClick={() => alert('LOGOS Linux x86_64 / arm64 AppImage release ready.')}
              className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-slate-800/80 hover:bg-slate-700 border border-slate-700 text-xs font-mono text-slate-200 cursor-pointer transition-all"
            >
              <Terminal className="w-4 h-4 text-emerald-400" />
              <span>LINUX TAR / APPIMAGE</span>
            </button>
            <button
              onClick={() => alert('LOGOS Windows x64 native binary package available.')}
              className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-slate-800/80 hover:bg-slate-700 border border-slate-700 text-xs font-mono text-slate-200 cursor-pointer transition-all"
            >
              <Monitor className="w-4 h-4 text-amber-400" />
              <span>WINDOWS CLIENT</span>
            </button>
          </div>
        </div>
      </ScrollReveal>
    </div>
  );
};

export default ArchitectureDetailView;
