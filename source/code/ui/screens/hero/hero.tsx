import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { Audio } from '@/services/Audio';
import { useAudioStore } from '@/stores/audio';
import { HeroFloatingWidgets } from '@/ui/components/mocks';
import { useIcon } from '@/ui/components/icons';
import type { HeroConf } from '@/configs/confs';
import { useConfView } from '@/hooks/useConf';
import { resolveMetrics, type MetricMap } from '@/libs/conf';
import { asset } from '@/utils/assets';

export interface HeroSectionProps {
  /** Hero copy override; defaults to `confs/hero.edn` `:props`. */
  content?: HeroConf;
  /** Optional live metric value overrides keyed by `HeroConf.metrics[].key`. */
  metrics?: MetricMap;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  content: contentProp,
  metrics: metricsProp,
}) => {
  const heroView = useConfView('hero');
  const content = (contentProp ?? heroView.props) as HeroConf;
  const resolvedMetrics = resolveMetrics(content.metrics, metricsProp);
  const SecondaryIcon = useIcon((content.cta.secondary as { icon?: string }).icon ?? 'graduation-cap');
  const { isAudioActive, toggleAudio } = useAudioStore();
  const [hoveredWordIndex, setHoveredWordIndex] = useState<number | null>(null);

  const handleAudioToggle = async () => {
    const controller = Audio.getInstance();
    if (!isAudioActive) {
      await controller.init();
      controller.playChirp();
      toggleAudio();
    } else {
      const next = controller.toggleMute();
      controller.playToggle(!next);
    }
  };

  return (
    <section
      id="hero"
      className="relative min-h-[96vh] flex flex-col justify-between overflow-hidden pt-20 sm:pt-28 pb-12 sm:pb-16 z-10 w-full"
    >
      {/* ── Top Radiant Amber Ambient Aura ── */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-5xl h-[480px] bg-[radial-gradient(ellipse_at_top,rgba(254,240,138,0.32)_0%,rgba(251,191,36,0.14)_40%,transparent_72%)] dark:bg-[radial-gradient(ellipse_at_top,rgba(251,191,36,0.18)_0%,rgba(56,189,248,0.08)_50%,transparent_75%)] pointer-events-none rounded-full blur-3xl select-none" />

      {/* ── Central Main Hero Typography & CTAs ── */}
      <div className="relative z-20 w-full max-w-5xl mx-auto px-4 sm:px-6 text-center mt-2 sm:mt-6">
        
        {/* Top Pill Badge */}
     
        {/* Monumental Headline: Magical Mount Fade-In + Radial Word Dispersion On Hover */}
        <h1
          className="font-['Cinzel',serif] text-3xl sm:text-5xl md:text-6xl lg:text-[5.2rem] font-bold tracking-tight text-slate-100 dark:text-white leading-[1.1] max-w-4xl mx-auto select-none flex flex-wrap justify-center gap-x-3.5 sm:gap-x-4 gap-y-1 sm:gap-y-2 drop-shadow-[0_2px_14px_rgba(255,255,255,0.18)]"
          onMouseLeave={() => setHoveredWordIndex(null)}
        >
          {content.headline.words.map((word, idx) => {
            const dist = hoveredWordIndex !== null ? Math.abs(idx - hoveredWordIndex) : 0;

            // Radial opacity, blur, and scale calculation
            let wordStyle: React.CSSProperties = {
              animation: `magicFadeIn 0.8s cubic-bezier(0.16, 1, 0.3, 1) backwards`,
              animationDelay: `${idx * 65}ms`,
              transition: 'all 0.35s cubic-bezier(0.16, 1, 0.3, 1)',
            };

            let classes = 'relative inline-block cursor-default ';

            if (hoveredWordIndex !== null) {
              if (dist === 0) {
                classes += 'scale-110 text-amber-300 dark:text-amber-300 drop-shadow-[0_0_25px_rgba(251,191,36,0.9)] z-20 ';
              } else if (dist === 1) {
                classes += 'opacity-80 scale-102 text-cyan-200 z-10 ';
              } else if (dist === 2) {
                classes += 'opacity-55 scale-98 blur-[0.4px] ';
              } else {
                classes += 'opacity-30 scale-95 blur-[1px] ';
              }
            } else {
              classes += 'opacity-100 scale-100 blur-0 ';
            }

            return (
              <span
                key={idx}
                className={classes}
                style={wordStyle}
                onMouseEnter={() => {
                  setHoveredWordIndex(idx);
                  Audio.getInstance().playGlassClick();
                }}
              >
                {word === content.headline.underlineWord ? (
                  <span className="relative inline-block text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-[#804FB7] dark:via-purple-400 to-white">
                    {word}
                  </span>
                ) : word === content.headline.gradientWord ? (
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-sky-200 to-amber-300">
                    {word}
                  </span>
                ) : (
                  word
                )}
              </span>
            );
          })}
        </h1>

        {/* Subtitle: Flipped description underneath */}
        <div className="mt-6 sm:mt-8 max-w-3xl mx-auto">
     

          <p className="text-base sm:text-lg md:text-xl text-slate-200 dark:text-slate-200 font-mono leading-relaxed max-w-2xl mx-auto drop-shadow-[0_2px_10px_rgba(255,255,255,0.18)]">
            {content.subtitle.body}
          </p>
        </div>

        {/* Action Buttons: [ → Launch App ] [ ⬡ Explore Cybernetics ] */}
        <div className="mt-8 sm:mt-10 flex flex-col sm:flex-row items-center justify-center gap-3.5 sm:gap-4 w-full">
          <a
            href={content.cta.primary.href}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto px-7 py-3.5 rounded-2xl bg-slate-950 hover:bg-slate-900 text-white border border-slate-800 font-mono text-xs sm:text-sm font-bold flex items-center justify-center gap-2.5 shadow-xl hover:shadow-2xl hover:scale-105 active:scale-95 transition-all cursor-pointer"
          >
            <img src={asset('logo')} alt="" className="w-4 h-4 object-contain filter drop-shadow" />
            <span>{content.cta.primary.label}</span>
            <ArrowRight className="w-4 h-4" />
          </a>

          <a
            href={content.cta.secondary.href}
            className="w-full sm:w-auto px-7 py-3.5 rounded-2xl bg-slate-900/80 dark:bg-slate-900/80 hover:bg-slate-800 dark:hover:bg-slate-900 border border-slate-700/80 dark:border-slate-700/80 text-slate-200 dark:text-slate-200 font-mono text-xs sm:text-sm font-semibold flex items-center justify-center gap-2.5 shadow-sm hover:shadow-md hover:scale-105 active:scale-95 transition-all cursor-pointer"
          >
            {SecondaryIcon && <SecondaryIcon className="w-4 h-4 text-cyan-400 dark:text-slate-400" />}
            <span>{content.cta.secondary.label}</span>
          </a>
        </div>

        {/* "WHO ARE YOU?" Liquid-Glass Portal (Added Back Spec Section) */}
        <div className="p-5 sm:p-7 rounded-3xl surface border border-cyan-400/40 backdrop-blur-xl max-w-2xl mx-auto shadow-2xl my-8">
          <h2 className="font-['Cinzel',serif] text-xl xs:text-2xl sm:text-3xl font-black tracking-tight text-slate-100 dark:text-slate-100 mb-2 uppercase">
            {content.question.lead}{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-sky-300 to-amber-300">
              {content.question.accent}
            </span>
          </h2>

          <p className="text-sm sm:text-base text-slate-200 dark:text-slate-200 leading-relaxed font-mono">
            {content.question.body}
            <span className="block text-cyan-300 dark:text-cyan-300 font-mono text-xs sm:text-sm mt-1.5 font-semibold">
              {content.question.quote}
            </span>
          </p>
        </div>

        {/* Bottom Production Metrics Strip (Added Back Spec Section) */}
        <div className="w-full max-w-4xl mx-auto my-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 py-4 px-6 rounded-3xl surface border border-slate-800/80 dark:border-slate-800/80 backdrop-blur-xl shadow-lg">
            {resolvedMetrics.map((m) => (
              <div key={m.key} className="flex items-center gap-3">
                <span className={`${m.tone} text-xl font-mono shrink-0`}>{m.glyph}</span>
                <div className="text-left">
                  <div className="text-lg sm:text-xl font-bold font-mono text-slate-100 dark:text-slate-100 light:text-slate-900">
                    {m.resolvedValue}
                  </div>
                  <div className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">{m.label}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Axiomatic Proof Line */}
        <div className="mt-6 text-xs font-mono text-slate-500 dark:text-slate-400">
          {content.proof.items.map((item, i) => (
            <React.Fragment key={item}>
              {i > 0 && <span className="mx-2">•</span>}
              <span>{item}</span>
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* ── Floating UI widgets (CSS float + 3D hover tilt) ── */}
      <HeroFloatingWidgets isAudioActive={isAudioActive} onAudioToggle={handleAudioToggle} />
    
    </section>
  );
};

export default HeroSection;
