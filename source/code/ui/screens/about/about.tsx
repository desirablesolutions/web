import React from 'react';
import { ScrollReveal } from '@/ui/components/reveal';
import { Heart, ArrowRight, Shield, Orbit, Activity } from 'lucide-react';
import { asset } from '@/utils/assets';
import { confSurface } from '@/configs/surface';
import { useAudioFeedback } from '@/hooks/useAudioFeedback';

interface AboutData {
  badge: string;
  title: string;
  subtitle: string;
  genesis: {
    logTitle: string;
    architect: string;
    paragraphs: string[];
    quote: string;
  };
  pillarsSection: {
    tag: string;
    title: string;
    pillars: Array<{
      id: string;
      icon: string;
      number: string;
      text: string;
    }>;
  };
  cta: {
    title: string;
    description: string;
    gofundmeUrl: string;
    gofundmeLabel: string;
    manifestoUrl: string;
    manifestoLabel: string;
    architectureUrl: string;
    architectureLabel: string;
  };
}

const PILLAR_ICONS: Record<string, React.FC<{ className?: string }>> = {
  Shield,
  Orbit,
  Heart,
};

export const AboutView: React.FC = () => {
  const data = confSurface.getProps<AboutData>('about');
  const { playGlassClick, playHover } = useAudioFeedback();

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8 pb-24">
      {/* Header Badge & Hero Title */}
      <ScrollReveal>
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyan-950/80 surface light:bg-cyan-50/90 border border-cyan-500/40 text-cyan-300 font-mono text-xs uppercase tracking-widest mb-6 shadow-[0_0_15px_rgba(56,189,248,0.2)]">
            <img src={asset('logo')} alt="" className="w-3.5 h-3.5 object-contain filter drop-shadow-[0_0_4px_rgba(56,189,248,0.9)]" />
            <span>{data.badge}</span>
          </div>
          <h1 className="font-['Cinzel',serif] text-4xl sm:text-6xl font-black text-slate-100 mb-6 tracking-wide">
            {data.title}
          </h1>
          <p className="font-serif text-lg sm:text-xl text-slate-300 max-w-3xl mx-auto leading-relaxed">
            {data.subtitle}
          </p>
        </div>
      </ScrollReveal>

      {/* Narrative Section: Genesis & Clinical Urgency */}
      <ScrollReveal delay={100}>
        <section id="genesis" className="p-8 sm:p-12 rounded-[2.5rem] surface border border-cyan-500/30 backdrop-blur-2xl shadow-2xl space-y-8 font-serif text-slate-300 text-base sm:text-lg leading-relaxed mb-16">
          <div className="flex items-center gap-3 border-b border-cyan-500/20 pb-4">
            <Activity className="w-5 h-5 text-rose-400 animate-pulse" />
            <span className="font-mono text-xs uppercase tracking-widest text-slate-400">
              {data.genesis.logTitle}
            </span>
          </div>

          {data.genesis.paragraphs.map((p, idx) => (
            <p key={idx}>{p}</p>
          ))}

          <div className="p-6 sm:p-8 rounded-2xl bg-amber-950/40 surface light:bg-amber-50/90 border border-amber-500/40 text-amber-200 italic font-['Cormorant_Garamond',serif] text-xl sm:text-2xl leading-relaxed shadow-inner">
            &ldquo;{data.genesis.quote}&rdquo;
          </div>
        </section>
      </ScrollReveal>

      {/* Three Architectural Pillars Grid */}
      <ScrollReveal delay={150}>
        <section id="pillars" className="mb-16">
          <div className="text-center mb-10">
            <span className="font-mono text-xs uppercase tracking-widest text-cyan-400">
              {data.pillarsSection.tag}
            </span>
            <h2 className="font-['Cinzel',serif] text-2xl sm:text-3xl font-bold text-slate-100 mt-2">
              {data.pillarsSection.title}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {data.pillarsSection.pillars.map((pillar) => {
              const Icon = PILLAR_ICONS[pillar.icon] ?? Shield;
              const isRose = pillar.icon === 'Heart';

              return (
                <div
                  key={pillar.id}
                  onMouseEnter={() => playHover()}
                  className="p-6 sm:p-8 rounded-3xl surface border border-cyan-500/20 backdrop-blur-xl flex flex-col justify-between hover:border-cyan-400/50 transition-all duration-300 group"
                >
                  <div>
                    <div
                      className={`w-12 h-12 rounded-2xl bg-cyan-950/80 border border-cyan-500/30 p-2.5 flex items-center justify-center ${
                        isRose ? 'text-rose-400 group-hover:shadow-[0_0_20px_rgba(244,63,94,0.4)]' : 'text-cyan-400 group-hover:shadow-[0_0_20px_rgba(56,189,248,0.4)]'
                      } mb-6 group-hover:scale-110 transition-all`}
                    >
                      <Icon className={`w-full h-full ${isRose ? 'fill-rose-500/20' : ''}`} />
                    </div>
                    <h3 className={`font-['Cinzel',serif] font-bold text-lg text-slate-100 mb-3 ${isRose ? 'group-hover:text-rose-300' : 'group-hover:text-cyan-300'} transition-colors`}>
                      {pillar.number}
                    </h3>
                    <p className="font-sans text-sm text-slate-400 leading-relaxed">
                      {pillar.text}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </ScrollReveal>

      {/* Call to Action Buttons */}
      <ScrollReveal delay={200}>
        <section id="cta" className="p-8 sm:p-10 rounded-3xl bg-gradient-to-b from-slate-900/90 to-cyan-950/40 surface light:from-white/[0.95] light:to-cyan-50/60 border border-cyan-500/30 backdrop-blur-2xl text-center space-y-6 mb-12">
          <h3 className="font-['Cinzel',serif] text-2xl sm:text-3xl font-bold text-slate-100">
            {data.cta.title}
          </h3>
          <p className="font-serif text-slate-300 text-sm sm:text-base max-w-xl mx-auto">
            {data.cta.description}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <a
              href={data.cta.gofundmeUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => playGlassClick()}
              className="px-7 py-4 rounded-2xl bg-gradient-to-r from-rose-500 via-amber-500 to-rose-500 text-white font-mono text-xs font-bold uppercase tracking-wider hover:brightness-110 shadow-[0_0_30px_rgba(244,63,94,0.4)] flex items-center gap-2.5 transition-all active:scale-95 cursor-pointer"
            >
              <Heart className="w-4 h-4 fill-white animate-pulse" />
              <span>{data.cta.gofundmeLabel}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>

            <a
              href={data.cta.manifestoUrl}
              onClick={() => playGlassClick()}
              className="px-6 py-4 rounded-2xl bg-slate-800/90 text-slate-200 font-mono text-xs font-bold uppercase tracking-wider hover:bg-slate-700 border border-slate-700/80 flex items-center gap-2 transition-all active:scale-95 cursor-pointer"
            >
              <span>{data.cta.manifestoLabel}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>

            <a
              href={data.cta.architectureUrl}
              onClick={() => playGlassClick()}
              className="px-6 py-4 rounded-2xl bg-cyan-950/80 surface light:bg-cyan-50/90 border border-cyan-500/40 text-cyan-300 font-mono text-xs font-bold uppercase tracking-wider hover:bg-cyan-900/60 flex items-center gap-2 transition-all active:scale-95 cursor-pointer"
            >
              <span>{data.cta.architectureLabel}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </section>
      </ScrollReveal>
    </div>
  );
};

export default AboutView;
