'use client';

import React, { useMemo, useState } from 'react';
import { BookOpen, Check, Code2, Copy, Cpu, Layers, Search, Sparkles } from 'lucide-react';
import { loadModule } from '@/configs/loader';
import { GlassCard } from '@/ui/liquid-glass';

interface LexiconStyle {
  id: string;
  name: string;
  mood: string;
  bestFor: string;
  forbidden: string;
}

interface LexiconArch {
  id: string;
  name: string;
  flow: string;
  summary: string;
}

interface LexiconScript {
  id: string;
  name: string;
  rule: string;
  example: string;
}

interface LexiconSector {
  id: string;
  name: string;
  count: number;
  apps: string[];
}

interface LexiconProps {
  title: string;
  subtitle: string;
  styles: LexiconStyle[];
  architectures: LexiconArch[];
  scripts: LexiconScript[];
  sectors: LexiconSector[];
}

export const LexiconStudio: React.FC = () => {
  const conf = loadModule<{ props: LexiconProps }>('lexicon').props;
  const [selectedStyle, setSelectedStyle] = useState<string>(conf.styles[0]?.id || 'editorial-broadsheet');
  const [selectedArch, setSelectedArch] = useState<string>(conf.architectures[0]?.id || 'functional-core');
  const [selectedScript, setSelectedScript] = useState<string>(conf.scripts[0]?.id || 'transducers');
  const [activeSectorId, setActiveSectorId] = useState<string>(conf.sectors[0]?.id || 'dev-engineering');
  const [selectedApp, setSelectedApp] = useState<string>(conf.sectors[0]?.apps[0] || '001 IDE / Code Editor');
  const [query, setQuery] = useState('');
  const [copied, setCopied] = useState(false);

  const activeSector = conf.sectors.find((s) => s.id === activeSectorId) || conf.sectors[0];

  const filteredApps = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return activeSector?.apps || [];
    return conf.sectors.flatMap((s) => s.apps).filter((a) => a.toLowerCase().includes(q));
  }, [query, activeSector, conf.sectors]);

  const loveBrief = useMemo(() => {
    const appSlug = selectedApp
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    return `@Namespace[agency:commission:${appSlug}
  [:sector <${activeSector?.id}>]
  [:template <"${selectedApp}">]]

@::delegation:template :: <::form [
  [:style <:"${selectedStyle}">]
  [:architecture <:"${selectedArch}">]
  [:viewmodel <:"layered-subscriptions">]
  [:script <:"${selectedScript}">]
  [:deliverable <:"Deterministic ${selectedApp} delivered at 50% below market via Desirable Solutions EDN + Sevalla stack.">]
]>`;
  }, [selectedApp, activeSector, selectedStyle, selectedArch, selectedScript]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(loveBrief);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors in headless mode
    }
  };

  return (
    <section id="lexicon" className="py-20 px-4 sm:px-8 max-w-7xl mx-auto space-y-12">
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <span className="ds-mono text-xs uppercase tracking-[0.22em] text-[#ffc21a] inline-flex items-center gap-2">
          <BookOpen className="w-3.5 h-3.5" />
          @Namespace[agency:lexicon:master] · Foundation Formula
        </span>
        <h2 className="ds-display text-4xl sm:text-6xl text-[#f1ead9] uppercase tracking-[0.04em]">
          {conf.title}
        </h2>
        <p className="ds-editorial italic text-base sm:text-xl text-[#f1ead9]/80">{conf.subtitle}</p>
      </div>

      {/* 3-Column Contract Selector: Style + Architecture + Functional Script */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Column 1: UI Style Contracts */}
        <div className="rounded-2xl border border-[#f1ead9]/15 bg-[#050714]/80 p-5 space-y-3">
          <div className="flex items-center justify-between border-b border-white/10 pb-2">
            <span className="ds-mono text-[11px] uppercase tracking-[0.18em] text-[#ffc21a] inline-flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" /> I. Visual Style
            </span>
            <span className="ds-mono text-[10px] text-slate-400">{conf.styles.length} contracts</span>
          </div>
          <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
            {conf.styles.map((st) => {
              const active = selectedStyle === st.id;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setSelectedStyle(st.id)}
                  className={`w-full text-left p-3 rounded-xl border transition-all cursor-pointer ${
                    active
                      ? 'border-[#ffc21a] bg-[#ffc21a]/12 text-white'
                      : 'border-white/10 bg-white/[0.02] text-slate-300 hover:bg-white/[0.06]'
                  }`}
                >
                  <div className="ds-display text-lg text-[#f1ead9]">{st.name}</div>
                  <div className="text-[11px] text-slate-300 mt-0.5">{st.mood}</div>
                  <div className="ds-mono text-[10px] text-[#16c7a8] mt-1">Avoid: {st.forbidden}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Column 2: Architecture Contracts */}
        <div className="rounded-2xl border border-[#f1ead9]/15 bg-[#050714]/80 p-5 space-y-3">
          <div className="flex items-center justify-between border-b border-white/10 pb-2">
            <span className="ds-mono text-[11px] uppercase tracking-[0.18em] text-[#16c7a8] inline-flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5" /> II. Architecture
            </span>
            <span className="ds-mono text-[10px] text-slate-400">Unidirectional</span>
          </div>
          <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
            {conf.architectures.map((arch) => {
              const active = selectedArch === arch.id;
              return (
                <button
                  key={arch.id}
                  type="button"
                  onClick={() => setSelectedArch(arch.id)}
                  className={`w-full text-left p-3 rounded-xl border transition-all cursor-pointer ${
                    active
                      ? 'border-[#16c7a8] bg-[#16c7a8]/12 text-white'
                      : 'border-white/10 bg-white/[0.02] text-slate-300 hover:bg-white/[0.06]'
                  }`}
                >
                  <div className="ds-display text-lg text-[#f1ead9]">{arch.name}</div>
                  <div className="ds-mono text-[10px] text-[#ffc21a] mt-0.5">{arch.flow}</div>
                  <div className="text-[11px] text-slate-300 mt-1">{arch.summary}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Column 3: Functional Script Forms */}
        <div className="rounded-2xl border border-[#f1ead9]/15 bg-[#050714]/80 p-5 space-y-3">
          <div className="flex items-center justify-between border-b border-white/10 pb-2">
            <span className="ds-mono text-[11px] uppercase tracking-[0.18em] text-[#f1ead9] inline-flex items-center gap-1.5">
              <Code2 className="w-3.5 h-3.5 text-[#ffc21a]" /> III. Script Form
            </span>
            <span className="ds-mono text-[10px] text-slate-400">Pure Functions</span>
          </div>
          <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
            {conf.scripts.map((sc) => {
              const active = selectedScript === sc.id;
              return (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => setSelectedScript(sc.id)}
                  className={`w-full text-left p-3 rounded-xl border transition-all cursor-pointer ${
                    active
                      ? 'border-[#2a45ff] bg-[#2a45ff]/20 text-white'
                      : 'border-white/10 bg-white/[0.02] text-slate-300 hover:bg-white/[0.06]'
                  }`}
                >
                  <div className="ds-display text-lg text-[#f1ead9]">{sc.name}</div>
                  <div className="text-[11px] text-slate-300 mt-0.5">{sc.rule}</div>
                  <code className="block ds-mono text-[10px] text-[#16c7a8] mt-1 truncate">
                    {sc.example}
                  </code>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Interactive 158-App Sector Meta-Template Catalog + Live LOVE Delegation Brief */}
      <GlassCard
        blur={6}
        tint={0.74}
        className="border border-[#ffc21a]/25 bg-[#050714]/80 p-6 sm:p-8 text-[#f1ead9] space-y-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="ds-mono text-[11px] uppercase tracking-[0.2em] text-[#ffc21a] inline-flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5" /> LOVE-UI · 158 App Meta-Templates (11 Societal Sectors)
            </span>
            <h3 className="ds-display text-2xl sm:text-3xl text-[#f1ead9] mt-1">
              Compose Your Agent-Executable Commission Brief
            </h3>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search 158 app templates..."
              className="w-full rounded-full border border-white/15 bg-[#0d1340]/80 pl-8 pr-3.5 py-1.5 text-xs text-white outline-none focus:border-[#ffc21a]"
            />
          </div>
        </div>

        {/* Sector Tabs */}
        <div className="flex flex-wrap gap-1.5">
          {conf.sectors.map((sec) => (
            <button
              key={sec.id}
              type="button"
              onClick={() => {
                setActiveSectorId(sec.id);
                setQuery('');
              }}
              className={`px-3 py-1 rounded-full text-[11px] ds-mono transition-colors cursor-pointer ${
                activeSectorId === sec.id && !query
                  ? 'bg-[#ffc21a] text-[#050714] font-semibold'
                  : 'border border-white/15 bg-white/[0.03] text-slate-300 hover:text-white'
              }`}
            >
              {sec.name} ({sec.count})
            </button>
          ))}
        </div>

        {/* App Template Pills + Live Delegation Output */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 flex flex-wrap gap-2 max-h-56 overflow-y-auto pr-1">
            {filteredApps.map((app) => (
              <button
                key={app}
                type="button"
                onClick={() => setSelectedApp(app)}
                className={`px-3 py-1.5 rounded-xl text-xs ds-mono border transition-all cursor-pointer ${
                  selectedApp === app
                    ? 'border-[#16c7a8] bg-[#16c7a8]/20 text-[#16c7a8] font-semibold'
                    : 'border-white/10 bg-[#0d1340]/60 text-slate-200 hover:border-[#ffc21a]/40'
                }`}
              >
                {app}
              </button>
            ))}
          </div>

          <div className="lg:col-span-5 rounded-2xl border border-white/15 bg-[#050714] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="ds-mono text-[10px] uppercase tracking-wider text-[#ffc21a]">
                Generated LOVE Delegation Contract
              </span>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/15 text-[11px] ds-mono text-white cursor-pointer"
              >
                {copied ? <Check className="w-3 h-3 text-[#16c7a8]" /> : <Copy className="w-3 h-3" />}
                {copied ? 'Copied' : 'Copy LOVE'}
              </button>
            </div>
            <pre className="ds-mono text-[11px] text-[#16c7a8] overflow-x-auto whitespace-pre-wrap leading-relaxed">
              {loveBrief}
            </pre>
            <div className="pt-2 border-t border-white/10 flex justify-end">
              <a
                href="/account"
                className="px-4 py-1.5 rounded-full bg-[#ffc21a] text-[#050714] text-xs font-semibold hover:brightness-110"
              >
                Commission This Case →
              </a>
            </div>
          </div>
        </div>
      </GlassCard>
    </section>
  );
};
