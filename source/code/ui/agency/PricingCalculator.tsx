'use client';

import React, { useMemo, useState } from 'react';
import { Calculator, Check, Sparkles, TrendingDown } from 'lucide-react';
import { GlassButton, GlassCard } from '@/ui/liquid-glass';
import { ShinyText } from '@/ui/agency/ReactBitsEffects';
import { soundFX } from '@/ui/agency/SoundEffects';

interface ScopeOption {
  id: string;
  label: string;
  market: number;
  ours: number;
  days: number;
}

interface AddonOption {
  id: string;
  label: string;
  market: number;
  ours: number;
}

const SCOPES: ScopeOption[] = [
  { id: 'practice', label: 'Personal Practice + Isolated CMS', market: 3500, ours: 1750, days: 10 },
  { id: 'brand', label: 'Regal Brand Identity & Type System', market: 5000, ours: 2500, days: 14 },
  { id: 'microniche', label: 'Micro-Niche Algorithmic / Web App', market: 12000, ours: 6000, days: 21 },
  { id: 'sovereign', label: 'Full Multi-Tenant CMS + Client Fleet', market: 18000, ours: 9000, days: 28 },
];

const ADDONS: AddonOption[] = [
  { id: 'i18n', label: 'Trilingual EN / FR / HT EDN Overlays', market: 1400, ours: 700 },
  { id: 'clerk', label: 'Clerk Org Auth + Signed Invite URLs', market: 1200, ours: 600 },
  { id: 'github', label: 'GitHub App Auto-Publish Pipeline', market: 1000, ours: 500 },
  { id: 'steward', label: 'Annual Stewardship & Audit Ledger', market: 1200, ours: 500 },
];

export const PricingCalculator: React.FC = () => {
  const [scopeId, setScopeId] = useState<string>('practice');
  const [selectedAddons, setSelectedAddons] = useState<string[]>(['clerk', 'github']);
  const [solidarity, setSolidarity] = useState<boolean>(false);

  const scope = SCOPES.find((s) => s.id === scopeId) || SCOPES[0];

  const toggleAddon = (id: string) => {
    soundFX.click();
    setSelectedAddons((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const totals = useMemo(() => {
    const addonMarket = ADDONS.filter((a) => selectedAddons.includes(a.id)).reduce(
      (sum, a) => sum + a.market,
      0,
    );
    const addonOurs = ADDONS.filter((a) => selectedAddons.includes(a.id)).reduce(
      (sum, a) => sum + a.ours,
      0,
    );
    const marketTotal = scope.market + addonMarket;
    const rawOurs = scope.ours + addonOurs;
    const finalOurs = solidarity ? Math.round(rawOurs * 0.5) : rawOurs;
    const saved = marketTotal - finalOurs;
    const pctSaved = Math.round((saved / marketTotal) * 100);
    return { marketTotal, finalOurs, saved, pctSaved };
  }, [scope, selectedAddons, solidarity]);

  return (
    <GlassCard
      live
      blur={6}
      tint={0.72}
      className="border border-zinc-800 light:border-zinc-200 bg-zinc-950/80 light:bg-white/90 p-6 sm:p-10 text-zinc-100 light:text-zinc-950 space-y-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800 light:border-zinc-200 pb-6">
        <div>
          <span className="ds-mono text-xs uppercase tracking-[0.2em] text-[#2563eb] inline-flex items-center gap-1.5">
            <Calculator className="w-3.5 h-3.5" /> Interactive 1/2 Market Estimator
          </span>
          <h3 className="ds-display text-3xl sm:text-4xl mt-1">
            Calculate Your Case Investment
          </h3>
        </div>
        <button
          type="button"
          onClick={() => {
            setSolidarity((v) => !v);
            soundFX.chime();
          }}
          className={`px-4 py-2 rounded-full text-xs ds-mono border transition-all cursor-pointer ${
            solidarity
              ? 'border-[#2563eb] bg-[#2563eb] text-white font-semibold'
              : 'border-zinc-700 light:border-zinc-300 text-zinc-300 light:text-zinc-700 hover:border-[#2563eb]'
          }`}
        >
          {solidarity ? '✓ Atelier Solidarité (-50% Applied)' : 'Apply Humanitarian / NGO Waiver'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Scope + Addons */}
        <div className="lg:col-span-7 space-y-6">
          <div className="space-y-2.5">
            <div className="ds-mono text-[11px] uppercase tracking-wider text-zinc-400 light:text-zinc-600">
              1 · Select Primary Case Architecture
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {SCOPES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    setScopeId(s.id);
                    soundFX.pop(500);
                  }}
                  className={`text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                    scopeId === s.id
                      ? 'border-[#2563eb] bg-[#2563eb]/12'
                      : 'border-zinc-800 light:border-zinc-200 bg-zinc-900/60 light:bg-zinc-50 hover:border-[#2563eb]/50'
                  }`}
                >
                  <div className="font-medium text-sm text-zinc-100 light:text-zinc-900">{s.label}</div>
                  <div className="flex items-center justify-between mt-2 ds-mono text-xs">
                    <span className="text-[#2563eb] font-semibold">${s.ours.toLocaleString()}</span>
                    <span className="text-zinc-500 line-through">${s.market.toLocaleString()}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2.5">
            <div className="ds-mono text-[11px] uppercase tracking-wider text-zinc-400 light:text-zinc-600">
              2 · Modular Capabilities
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {ADDONS.map((a) => {
                const active = selectedAddons.includes(a.id);
                return (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => toggleAddon(a.id)}
                    className={`flex items-center justify-between gap-2 p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                      active
                        ? 'border-[#2563eb] bg-[#2563eb]/12'
                        : 'border-zinc-800 light:border-zinc-200 bg-zinc-900/60 light:bg-zinc-50'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2 text-xs text-zinc-200 light:text-zinc-800">
                      <span
                        className={`w-4 h-4 rounded flex items-center justify-center border ${
                          active
                            ? 'bg-[#2563eb] border-[#2563eb] text-white'
                            : 'border-zinc-600 light:border-zinc-400'
                        }`}
                      >
                        {active && <Check className="w-3 h-3" />}
                      </span>
                      {a.label}
                    </span>
                    <span className="ds-mono text-[11px] text-[#2563eb] shrink-0">
                      +${a.ours}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Glassy Tall Serif Figures Readout */}
        <div className="lg:col-span-5 rounded-3xl border border-[#2563eb]/35 bg-zinc-900/80 light:bg-zinc-50 p-6 sm:p-7 space-y-5">
          <div className="flex items-center justify-between">
            <span className="ds-mono text-[11px] uppercase tracking-wider text-[#2563eb] inline-flex items-center gap-1.5">
              <TrendingDown className="w-3.5 h-3.5" /> {totals.pctSaved}% Below Market
            </span>
            <span className="ds-mono text-xs text-zinc-400 light:text-zinc-600">
              ~{scope.days} days delivery
            </span>
          </div>

          <div>
            <div className="ds-mono text-xs text-zinc-400 light:text-zinc-600 line-through">
              Agency Market Rate: ${totals.marketTotal.toLocaleString()} USD
            </div>
            <div className="ds-display text-5xl sm:text-6xl text-zinc-50 light:text-zinc-950 mt-1">
              <ShinyText text={`$${totals.finalOurs.toLocaleString()}`} />
            </div>
            <div className="ds-mono text-xs text-[#2563eb] mt-2 font-semibold">
              You save ${totals.saved.toLocaleString()} USD immediately
            </div>
          </div>

          <div className="pt-4 border-t border-zinc-800 light:border-zinc-200 space-y-3">
            <div className="flex items-center justify-between text-xs ds-mono text-zinc-400 light:text-zinc-600">
              <span>50% Start / 50% Handover</span>
              <span>${Math.round(totals.finalOurs / 2).toLocaleString()} / milestone</span>
            </div>
            <GlassButton
              asChild
              material="tinted"
              size="lg"
              onClick={() => soundFX.chime()}
              className="w-full bg-[#2563eb] text-white font-semibold"
            >
              <a href="/account">
                <Sparkles className="w-4 h-4" />
                <span>Lock In This Case Estimate</span>
              </a>
            </GlassButton>
          </div>
        </div>
      </div>
    </GlassCard>
  );
};
