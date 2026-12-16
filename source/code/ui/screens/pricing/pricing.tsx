import React, { useState } from 'react';
import { PRICING_TIERS } from '@/utils/data';
import type { PricingConf } from '@/configs/confs';
import { useConf } from '@/hooks/useConf';
import type { PricingTier } from '@/types/navigation';
import { useTelemetryStore } from '@/stores/telemetry';
import { Check, Sparkles, ExternalLink } from 'lucide-react';
import { ScrollReveal } from '@/ui/components/reveal';
import { asset } from '@/utils/assets';
import { useAudioFeedback } from '@/hooks/useAudioFeedback';

export interface PricingSectionProps {
  content?: PricingConf;
  tiers?: PricingTier[];
}

export const PricingSection: React.FC<PricingSectionProps> = ({
  content: contentProp,
  tiers = PRICING_TIERS,
}) => {
  const pricingConf = useConf('pricing');
  const content = contentProp ?? pricingConf;
  const [isAnnual, setIsAnnual] = useState(true);
  const { formatAmount } = useTelemetryStore();
  const { playGlassClick, playToggle } = useAudioFeedback();

  const topRowTiers = tiers.slice(0, 3);
  const bottomRowTiers = tiers.slice(3);

  const renderTierCard = (tier: PricingTier, idx: number, isBottomCard = false) => {
    const rawPrice = isAnnual ? tier.termPriceAnnually : tier.termPriceMonthly;
    const displayPrice = rawPrice === 0 ? '$0' : formatAmount(rawPrice);
    const membershipHref = `${content.membership.baseUrl}?tier=${tier.id}&billing=${
      isAnnual ? 'annual' : 'monthly'
    }`;
    const joinLabel = tier.ctaLabel || tier.name;

    return (
      <div
        key={tier.id}
        className={`relative p-6 sm:p-7 rounded-3xl backdrop-blur-2xl transition-all duration-300 flex flex-col justify-between surface ${
          isBottomCard
            ? 'w-full md:w-[calc(50%-0.5rem)] lg:w-[calc(33.333%-0.85rem)] h-fit self-start'
            : 'h-full'
        } ${
          tier.isFeatured
            ? 'border-2 border-cyan-400/90 shadow-[0_0_35px_rgba(56,189,248,0.25)] lg:-translate-y-2 z-10'
            : 'border border-slate-800 hover:border-slate-700 shadow-xl hover:scale-[1.01]'
        }`}
      >
        {tier.isFeatured && (
          <div className="absolute -top-3.5 right-4 sm:right-6 px-3 py-0.5 rounded-full bg-cyan-950 border border-cyan-400 text-cyan-300 text-[9px] font-mono tracking-widest uppercase flex items-center gap-1 shadow-md">
            <Sparkles className="w-3 h-3 text-cyan-400" />
            {tier.featureBadge}
          </div>
        )}

        <div>
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-bold text-cyan-400 uppercase tracking-widest">
              {tier.name}
            </span>
            <span className="text-[10px] font-mono text-slate-500 uppercase">
              {content.card.tierLabel} {idx + 1}
            </span>
          </div>

          {/* Price Display */}
          <div className="mt-3 flex items-baseline gap-1">
            <span className="font-['Cinzel',serif] text-3xl sm:text-4xl font-extrabold text-slate-100 tracking-tight">
              {displayPrice}
            </span>
            <span className="font-mono text-xs text-slate-400 tracking-wider">
              {content.card.perMonth}
            </span>
            {isAnnual && rawPrice > 0 && (
              <span className="ml-2 text-[10px] font-mono text-emerald-400">
                {content.billing.annualNote}
              </span>
            )}
          </div>

          <div className="mt-1 text-[10px] font-mono text-slate-400 leading-tight">
            {tier.description}
          </div>

          {/* Feature Checklist */}
          <div className="space-y-2 pt-5 border-t border-slate-800/80 mt-4">
            <div className="text-[9px] font-mono uppercase tracking-widest text-slate-500 mb-2">
              {content.card.capabilities}
            </div>
            {tier.features.map((feat, fIdx) => (
              <div key={fIdx} className="flex items-start gap-2 text-[11px] sm:text-xs text-slate-300">
                <div className="w-3.5 h-3.5 rounded-full bg-cyan-950 border border-cyan-500/40 flex items-center justify-center shrink-0 mt-0.5">
                  <Check className="w-2.5 h-2.5 text-cyan-400" />
                </div>
                <span className="leading-tight">{feat}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Tier CTA Button */}
        <div className="mt-6 pt-4 border-t border-slate-800/80">
          <a
            href={membershipHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => playGlassClick()}
            title={joinLabel}
            className={`w-full py-3 px-4 rounded-full font-mono text-xs uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
              tier.isFeatured
                ? 'bg-gradient-to-r from-cyan-400 via-sky-300 to-indigo-400 hover:from-cyan-300 hover:to-indigo-300 text-slate-950 font-bold shadow-[0_0_20px_rgba(56,189,248,0.4)] hover:scale-[1.02] active:scale-95'
                : 'bg-slate-800 hover:bg-cyan-950/80 text-cyan-200 hover:text-white border border-cyan-500/30 hover:border-cyan-400 font-semibold hover:scale-[1.02] active:scale-95'
            }`}
          >
            <span>{joinLabel}</span>
            <ExternalLink className="w-3.5 h-3.5 shrink-0" />
          </a>
        </div>
      </div>
    );
  };

  return (
    <section id="pricing" className="relative py-24 px-3 sm:px-6 max-w-[96rem] mx-auto z-20">
      <ScrollReveal>
        {/* Header */}
        <div className="relative z-10 text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-950/80 surface light:bg-cyan-50/90 border border-cyan-500/40 text-cyan-300 font-mono text-xs uppercase tracking-widest mb-4 shadow-[0_0_15px_rgba(56,189,248,0.2)]">
            <img src={asset('logo')} alt="" className="w-3.5 h-3.5 object-contain filter drop-shadow-[0_0_4px_rgba(56,189,248,0.9)]" />
            <span>{content.badge}</span>
          </div>

          <h2 className="font-['Cinzel',serif] text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-slate-100 uppercase">
            {content.title.lead}{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-sky-300 to-amber-300">
              {content.title.accent}
            </span>
          </h2>

          <p className="mt-4 text-slate-300 font-mono text-xs sm:text-sm uppercase tracking-wider max-w-2xl mx-auto">
            {content.subtitle}
          </p>

          {/* Global Calibration Toggle */}
          <div className="mt-8 inline-flex items-center gap-3 p-1.5 rounded-full surface border border-slate-700/80 shadow-lg relative z-20">
            <button
              type="button"
              onClick={() => {
                setIsAnnual(false);
                playToggle(false);
              }}
              aria-pressed={!isAnnual}
              className={`px-5 py-2 rounded-full text-xs font-mono transition-all cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                !isAnnual ? 'bg-cyan-500 text-slate-950 font-bold shadow-md' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {content.billing.monthly}
            </button>
            <button
              type="button"
              onClick={() => {
                setIsAnnual(true);
                playToggle(true);
              }}
              aria-pressed={isAnnual}
              className={`flex items-center gap-1.5 px-5 py-2 rounded-full text-xs font-mono transition-all cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                isAnnual ? 'bg-cyan-500 text-slate-950 font-bold shadow-md' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <span>{content.billing.annual}</span>
              <span className="px-1.5 py-0.5 rounded-md bg-emerald-950 text-emerald-300 text-[10px] font-mono border border-emerald-500/30">
                {content.billing.annualBadge}
              </span>
            </button>
          </div>
        </div>

        {/* Row 1: 3 Synced whoisarepo.space Membership Tiers */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-5 items-stretch max-w-7xl mx-auto">
          {topRowTiers.map((tier, idx) => renderTierCard(tier, idx, false))}
        </div>

        {/* Full-Width Rectangular Sci-Fi Magic Lifetime Access Bar ($111.11) */}
        <div className="mt-6 max-w-7xl mx-auto">
          <div className="relative overflow-hidden rounded-3xl surface border-2 border-cyan-400/80 shadow-[0_0_50px_rgba(56,189,248,0.28),0_0_90px_rgba(128,79,183,0.2)] p-6 sm:p-8">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(56,189,248,0.18),transparent_55%),radial-gradient(ellipse_at_bottom_right,rgba(168,85,247,0.2),transparent_55%)]"
            />
            <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
              <div className="space-y-2.5 max-w-2xl">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950/90 border border-cyan-400/60 font-mono text-[10px] uppercase tracking-widest text-cyan-300">
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                  <span>FOUNDING LIFETIME COVENANT · ONE-TIME ACCESS</span>
                </div>
                <h3 className="font-['Cinzel',serif] text-2xl sm:text-3xl font-black text-slate-100 uppercase tracking-wide">
                  Sovereign Lifetime Membership
                </h3>
                <p className="text-xs sm:text-sm font-mono text-slate-300 leading-relaxed">
                  Permanent lifetime access to all LOGOS-OS Mach 1+ runtimes, sovereign knowledge sync, DCO steward voice, permanent Orion constellation credit, and zero recurring subscriptions — ever.
                </p>
                <div className="flex flex-wrap gap-2 pt-1 font-mono text-[10px] text-cyan-200">
                  <span className="px-2.5 py-1 rounded-full border border-cyan-500/40 bg-black/50">All 3 Tiers Unlocked Forever</span>
                  <span className="px-2.5 py-1 rounded-full border border-purple-500/40 bg-black/50">Permanent Orion Star</span>
                  <span className="px-2.5 py-1 rounded-full border border-amber-500/40 bg-black/50">Merch &amp; Hardware Perks</span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end gap-3 shrink-0 w-full lg:w-auto">
                <div className="text-left lg:text-right">
                  <div className="font-mono text-[10px] uppercase tracking-widest text-amber-300">
                    One-Time · Lifetime
                  </div>
                  <div className="font-['Cinzel',serif] text-4xl sm:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-white to-amber-300 leading-none">
                    $111.11
                  </div>
                </div>
                <a
                  href={`${content.membership.baseUrl}?tier=LIFETIME&amount=111.11`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => playGlassClick()}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-gradient-to-r from-cyan-400 via-sky-300 to-amber-300 hover:from-cyan-300 hover:to-amber-200 text-slate-950 font-mono text-xs font-black uppercase tracking-wider shadow-[0_0_28px_rgba(56,189,248,0.5)] hover:scale-[1.03] active:scale-95 transition-all cursor-pointer"
                >
                  <span>Claim Lifetime Access</span>
                  <ExternalLink className="w-4 h-4 shrink-0" />
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Row 2: Any additional tiers if configured */}
        {bottomRowTiers.length > 0 && (
          <div className="flex flex-col md:flex-row justify-center items-start gap-4 lg:gap-5 mt-4 lg:mt-5 max-w-7xl mx-auto">
            {bottomRowTiers.map((tier, idx) => renderTierCard(tier, idx + 3, true))}
          </div>
        )}
      </ScrollReveal>
    </section>
  );
};

export default PricingSection;
