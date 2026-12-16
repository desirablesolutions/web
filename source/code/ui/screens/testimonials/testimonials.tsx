import React, { useEffect, useState, useCallback } from 'react';
import { TESTIMONIALS_DATA } from '@/utils/data';
import type { SectionsConf } from '@/configs/confs';
import { useConf } from '@/hooks/useConf';
import type { Testimonial } from '@/types/navigation';
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, Quote } from 'lucide-react';
import { ScrollReveal } from '@/ui/components/reveal';
import { asset } from '@/utils/assets';
import { getPortraitForSlug, personSlugFromQuoteId } from '@/utils/people';

export interface TestimonialsSectionProps {
  content?: SectionsConf['testimonials'];
  testimonials?: Testimonial[];
}

export const TestimonialsSection: React.FC<TestimonialsSectionProps> = ({
  content: contentProp,
  testimonials = TESTIMONIALS_DATA,
}) => {
  const sectionsConf = useConf('sections');
  const content = contentProp ?? sectionsConf.testimonials;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const count = testimonials.length;
  const prev = useCallback(() => setIndex((i) => (i - 1 + count) % count), [count]);
  const next = useCallback(() => setIndex((i) => (i + 1) % count), [count]);

  useEffect(() => {
    if (paused || count <= 1) return;
    const id = setInterval(next, 7000);
    return () => clearInterval(id);
  }, [paused, count, next]);

  const active = testimonials[index] ?? testimonials[0];
  if (!active) return null;
  const activePersonSlug = personSlugFromQuoteId(active.id);
  const activeBioHref = `/theory/${activePersonSlug}`;
  const activePortrait = getPortraitForSlug(activePersonSlug);

  return (
    <section
      id="testimonials"
      aria-label="Foundations of Peace and Freedom Quotations"
      className="relative py-28 px-4 sm:px-6 max-w-6xl mx-auto z-20"
    >
      {/* Background Sacred Geometry Watermark */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none opacity-15 select-none">
        <img
          src={asset('logo')}
          alt=""
          className="w-[420px] h-[420px] object-contain filter drop-shadow-[0_0_30px_rgba(56,189,248,0.8)]"
        />
      </div>

      <ScrollReveal>
        {/* Section Header */}
        <div className="relative z-10 max-w-3xl mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-950/80 surface light:bg-cyan-50/90 border border-cyan-500/40 text-cyan-300 font-mono text-xs uppercase tracking-widest mb-4 shadow-[0_0_15px_rgba(56,189,248,0.2)]">
            <img
              src={asset('logo')}
              alt=""
              className="w-3.5 h-3.5 object-contain filter drop-shadow-[0_0_4px_rgba(56,189,248,0.9)]"
            />
            <span>{content.badge}</span>
          </div>

          <h2 className="font-['Cinzel',serif] text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-slate-100 uppercase">
            {content.titleLead} <span className="text-cyan-400">{content.titleAccent}</span>
          </h2>

          <p className="mt-4 font-mono text-xs sm:text-sm text-slate-400 uppercase tracking-wider max-w-2xl">
            {content.subtitle}
          </p>

          <a
            href={content.ctaHref}
            className="mt-6 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-cyan-950/70 border border-cyan-500/40 text-xs font-mono text-cyan-300 hover:text-white hover:border-cyan-300 hover:scale-105 active:scale-95 transition-all shadow-xs min-h-[36px]"
          >
            <span>{content.ctaLabel}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>

        {/* Inspirational Quotation Carousel */}
        <div
          role="region"
          aria-roledescription="carousel"
          aria-label="Cybernetics, Conflict Theory, and Human Rights Quotations"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}
          className="relative z-10 rounded-3xl surface border border-cyan-500/30 backdrop-blur-2xl p-8 sm:p-12 shadow-[0_16px_48px_rgba(0,0,0,0.45)] transition-all duration-300"
        >
          <div className="flex items-center justify-between mb-6">
            <Quote className="w-8 h-8 text-cyan-400/60" />
            <span className="font-mono text-xs tracking-widest text-slate-400">
              {String(index + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
            </span>
          </div>

          <div key={active.id} className="min-h-[160px] sm:min-h-[140px] flex flex-col justify-center animate-[fadeIn_0.35s_ease-out]">
            <blockquote className="font-['Cormorant_Garamond',serif] italic text-2xl sm:text-3xl lg:text-4xl font-semibold text-slate-100 leading-snug">
              "{active.quote}"
            </blockquote>
          </div>

          <div className="mt-8 pt-6 border-t border-slate-800/70 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <a
              href={activeBioHref}
              className="group inline-flex items-center gap-3.5 text-left"
            >
              <img
                src={activePortrait}
                alt={active.name}
                loading="lazy"
                className="w-12 h-12 rounded-2xl object-cover object-top border border-cyan-500/35 group-hover:border-cyan-400 transition-colors shrink-0"
              />
              <div>
                <div className="font-['Cinzel',serif] font-bold text-base sm:text-lg text-slate-100 group-hover:text-cyan-300 transition-colors inline-flex items-center gap-1.5">
                  <span>{active.name}</span>
                  <ArrowUpRight className="w-4 h-4 text-cyan-400 opacity-75 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0" />
                </div>
                <div className="text-xs font-mono text-cyan-400/90 mt-0.5">
                  {active.role}
                </div>
                <div className="text-[11px] font-mono text-slate-400 mt-0.5">
                  {active.organization}
                </div>
              </div>
            </a>

            <div className="flex items-center gap-3">
              <span className="text-[10px] font-mono uppercase tracking-wider px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-semibold">
                {active.metricImpact}
              </span>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={prev}
                  aria-label="Previous quotation"
                  className="p-2 rounded-full border border-slate-700/80 hover:border-cyan-400 text-slate-300 hover:text-cyan-300 transition-all cursor-pointer active:scale-95"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={next}
                  aria-label="Next quotation"
                  className="p-2 rounded-full border border-slate-700/80 hover:border-cyan-400 text-slate-300 hover:text-cyan-300 transition-all cursor-pointer active:scale-95"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Pagination Dots */}
          <div className="mt-6 flex items-center justify-center gap-2">
            {testimonials.map((item, i) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Show quote by ${item.name}`}
                aria-current={i === index ? 'true' : undefined}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  i === index ? 'w-7 bg-cyan-400 shadow-[0_0_10px_#38bdf8]' : 'w-2 bg-slate-600 hover:bg-slate-400'
                }`}
              />
            ))}
          </div>
        </div>
      </ScrollReveal>
    </section>
  );
};

export default TestimonialsSection;
