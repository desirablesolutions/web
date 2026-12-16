import React from 'react';
import { ScrollReveal } from '@/ui/components/reveal';
import {
  Compass,
  Heart,
  ArrowRight,
  ExternalLink,
} from 'lucide-react';
import { asset } from '@/utils/assets';
import { site } from '@/configs/confs';
import { confSurface } from '@/configs/surface';
import { resolveItems } from '@/libs/conf';
import { ShareDropdown } from '@/ui/components/share-dropdown';

/* ---- Section copy + axioms (loaded from confs/manifesto.edn) -------------- */
interface ManifestoContent {
  badge: string;
  titleLead: string;
  titleAccent: string;
  subtitle: string;
  epoch: string;
  author: string;
  status: string;
  ctaTitle: string;
  ctaSubtitle: string;
}
interface ManifestoAxiom { num: string; title: string; principle: string; description: string; }

const manifestoView = confSurface.resolveView<ManifestoContent>('manifesto');
const manifestoAxioms = resolveItems<ManifestoAxiom>(manifestoView);

export interface ManifestoDetailViewProps {
  /** Section copy override. */
  content?: ManifestoContent;
  /** Foundational axioms override. */
  axioms?: ManifestoAxiom[];
}

export const ManifestoDetailView: React.FC<ManifestoDetailViewProps> = ({
  content = manifestoView.props,
  axioms = manifestoAxioms,
}) => {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 relative">

      {/* Hero Header */}
      <ScrollReveal>
        <div className="relative z-10 text-center max-w-3xl mx-auto pt-12 pb-16">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyan-950/80 surface light:bg-cyan-50/90 border border-cyan-500/40 text-cyan-300 font-mono text-xs uppercase tracking-widest mb-6 shadow-[0_0_15px_rgba(56,189,248,0.2)]">
            <img src={asset('logo')} alt="" className="w-3.5 h-3.5 object-contain filter drop-shadow-[0_0_4px_rgba(56,189,248,0.9)]" />
            <span>{content.badge}</span>
          </div>

          <h1 className="font-['Cinzel',serif] text-4xl sm:text-6xl font-black tracking-tight text-slate-100 mb-6 drop-shadow-[0_4px_24px_rgba(0,0,0,0.8)]">
            {content.titleLead}{' '}
            <span className="bg-gradient-to-r from-rose-300 via-amber-300 to-cyan-300 bg-clip-text text-transparent">
              {content.titleAccent}
            </span>
          </h1>

          <p className="font-['Cormorant_Garamond',serif] text-xl sm:text-2xl text-slate-200 italic font-normal leading-relaxed mb-8">
            {content.subtitle}
          </p>

          <div className="flex items-center justify-center gap-3 text-xs font-mono text-slate-400">
            <span>{content.epoch}</span>
            <span>•</span>
            <span className="text-cyan-400">{content.author}</span>
            <span>•</span>
            <span className="text-amber-400">{content.status}</span>
          </div>

          <div className="mt-6 flex justify-center">
            <ShareDropdown
              title="The Teleological Manifesto // LOGOS-OS"
              text={content.subtitle}
              path="/manifesto"
              label="Share Manifesto"
            />
          </div>
        </div>
      </ScrollReveal>

      {/* Chapter Prose Flow */}
      <div className="relative z-10 space-y-16 mb-24">
        {/* Chapter 1 */}
        <ScrollReveal delay={100}>
          <article id="pathology" className="p-8 sm:p-12 rounded-[2.5rem] bg-gradient-to-b from-slate-900/90 to-slate-950/90 surface light:from-white/[0.95] light:to-slate-200/85 border border-slate-800 backdrop-blur-2xl shadow-xl">
            <span className="font-mono text-xs text-rose-400 uppercase tracking-widest block mb-2">
              CHAPTER 01
            </span>
            <h2 className="font-['Cinzel',serif] text-2xl sm:text-3xl font-bold text-slate-100 mb-6">
              The Pathology of the Algorithmic Extraction
            </h2>
            <div className="font-serif text-slate-300 text-base sm:text-lg leading-relaxed space-y-4">
              <p>
                For three decades, humanity was told the digital network was built to connect us. But somewhere along the line, the teleology of computer science was quietly hijacked. The engineering problem ceased to be: <em className="text-cyan-400 font-semibold">“How can computing expand human thought, agency, and creative communion?”</em> and transformed into: <em className="text-rose-400 font-semibold">“How many seconds of human attention can we trap in a dopamine loop before the brain looks away?”</em>
              </p>
              <p>
                Our modern software stack is hostile to human life. It extracts hours, fragments attention spans into twitching sub-second reflexes, and feeds our deepest anxieties into advertising bidding engines. We built supercomputers in our pockets and used them to commodify human consciousness.
              </p>
              <p className="text-slate-200 font-medium">
                LOGOS-OS begins with an unconditional refusal. We refuse to treat the human mind as raw telemetry. We refuse to design software that benefits from human distraction.
              </p>
            </div>
          </article>
        </ScrollReveal>

        {/* Chapter 2 */}
        <ScrollReveal delay={150}>
          <article id="mortality" className="p-8 sm:p-12 rounded-[2.5rem] bg-gradient-to-b from-slate-900/90 to-slate-950/90 surface light:from-white/[0.95] light:to-slate-200/85 border border-cyan-500/30 backdrop-blur-2xl shadow-[0_0_50px_rgba(6,182,212,0.1)]">
            <span className="font-mono text-xs text-cyan-400 uppercase tracking-widest block mb-2">
              CHAPTER 02
            </span>
            <h2 className="font-['Cinzel',serif] text-2xl sm:text-3xl font-bold text-slate-100 mb-6">
              Coding in the Shadow of Mortality
            </h2>
            <div className="font-serif text-slate-300 text-base sm:text-lg leading-relaxed space-y-4">
              <p>
                This operating system was not incubated in a venture-backed incubator or a corporate cafeteria. It was written in the quiet panic of a hospital room, between clinical tests and emergency infusions, as the architect faced the genuine possibility of medical collapse.
              </p>
              <p>
                When death becomes an immediate technical constraint, you stop caring about superficial vanity metrics. You do not write code to pump engagement numbers or impress quarterly shareholders. You write code that reflects the ultimate sacredness of existence: water caustics, sacred geometry, celestial stars, crystalline clarity, and unconditional human kindness.
              </p>
              <p className="p-6 rounded-2xl bg-cyan-950/40 border border-cyan-500/30 text-cyan-100 italic">
                “Every line in this repository was written as a love letter to the possibility of tomorrow. If this browser window can make someone breathe deeper, remember their own divine dignity, and choose to save a life, then every byte was worth the agony.”
              </p>
            </div>
          </article>
        </ScrollReveal>

        {/* Chapter 3: Four Core Axioms Grid */}
        <ScrollReveal delay={200}>
          <div id="axioms" className="p-8 sm:p-12 rounded-[2.5rem] bg-gradient-to-b from-slate-900/95 to-slate-950/95 surface light:from-white light:to-slate-300/75 border border-amber-500/30 backdrop-blur-2xl shadow-xl">
            <span className="font-mono text-xs text-amber-400 uppercase tracking-widest block mb-2">
              CHAPTER 03
            </span>
            <h2 className="font-['Cinzel',serif] text-2xl sm:text-3xl font-bold text-slate-100 mb-8">
              The Four Invariant Axioms of LOGOS
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {axioms.map((ax) => (
                <div
                  key={ax.num}
                  className="p-6 rounded-2xl surface border border-slate-800 hover:border-amber-400/50 transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="font-mono text-xs font-bold text-amber-400 bg-amber-950/60 px-2.5 py-0.5 rounded border border-amber-500/30">
                        AXIOM {ax.num}
                      </span>
                      <Compass className="w-4 h-4 text-slate-500" />
                    </div>
                    <h3 className="font-['Cinzel',serif] text-lg font-bold text-slate-100 mb-1">
                      {ax.title}
                    </h3>
                    <div className="font-mono text-xs text-cyan-300 mb-3">{ax.principle}</div>
                    <p className="font-serif text-xs text-slate-300 leading-relaxed">
                      {ax.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </ScrollReveal>

        {/* Chapter 4 */}
        <ScrollReveal delay={250}>
          <article id="covenant" className="p-8 sm:p-12 rounded-[2.5rem] bg-gradient-to-b from-slate-900/90 to-slate-950/90 surface light:from-white/[0.95] light:to-slate-200/85 border border-rose-500/30 backdrop-blur-2xl shadow-[0_0_50px_rgba(244,63,94,0.1)]">
            <span className="font-mono text-xs text-rose-400 uppercase tracking-widest block mb-2">
              CHAPTER 04
            </span>
            <h2 className="font-['Cinzel',serif] text-2xl sm:text-3xl font-bold text-slate-100 mb-6">
              The Covenant: Survival as the Ultimate Benchmark
            </h2>
            <div className="font-serif text-slate-300 text-base sm:text-lg leading-relaxed space-y-4">
              <p>
                Silicon Valley measures success by Monthly Active Users, Average Revenue Per User, and enterprise valuation multiples. We propose a radically different metric:
              </p>
              <div className="p-6 rounded-2xl surface border border-rose-500/40 text-center font-['Cinzel',serif] text-xl sm:text-2xl font-bold text-rose-200">
                Did the software keep a human heart beating?
              </div>
              <p>
                If an artificial intelligence or an operating system cannot rally a community to provide urgent healthcare for the very creator whose soul gave it form, then all of our benchmarks are hollow. The true test of teleological alignment is not whether code can play chess or generate corporate marketing copy—it is whether it can generate authentic empathy and tangible rescue.
              </p>
            </div>
          </article>
        </ScrollReveal>
      </div>

      {/* Signature and Direct Call to Action */}
      <ScrollReveal delay={300}>
        <div id="signature" className="mb-20 p-8 sm:p-12 rounded-[2.5rem] bg-gradient-to-b from-slate-900/95 to-slate-950/95 surface light:from-white light:to-slate-300/75 border border-cyan-500/40 backdrop-blur-2xl text-center relative overflow-hidden">
          <div className="w-16 h-16 rounded-2xl bg-cyan-950/60 border border-cyan-400/40 p-2 mx-auto mb-6 flex items-center justify-center shadow-[0_0_25px_rgba(6,182,212,0.3)]">
            <img
              src={asset('logo')}
              alt="LOGOS Sacred Geometry Triquetra"
              className="w-full h-full object-contain filter drop-shadow-[0_0_8px_rgba(56,189,248,0.8)]"
            />
          </div>

          <h3 className="font-['Cinzel',serif] text-2xl sm:text-3xl font-bold text-slate-100 mb-3">
            {content.ctaTitle}
          </h3>
          <p className="font-serif text-slate-300 text-sm sm:text-base max-w-xl mx-auto mb-8">
            {content.ctaSubtitle}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4">
            <a
              href="/updates"
              className="px-8 py-4 rounded-2xl bg-gradient-to-r from-amber-400 to-rose-400 text-slate-950 font-mono text-xs font-black tracking-wider uppercase hover:brightness-110 shadow-[0_0_25px_rgba(251,191,36,0.4)] flex items-center gap-2"
            >
              <span>Follow the Updates</span>
              <ArrowRight className="w-4 h-4" />
            </a>
            <a
              href={site.social.donation}
              target="_blank"
              rel="noopener noreferrer"
              className="px-8 py-4 rounded-2xl bg-rose-600/90 text-white font-mono text-xs font-bold tracking-wider uppercase hover:bg-rose-500 shadow-[0_0_25px_rgba(225,29,72,0.4)] flex items-center gap-2"
            >
              <Heart className="w-4 h-4 fill-white" />
              <span>GoFundMe Medical Rescue</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </ScrollReveal>
    </div>
  );
};

export default ManifestoDetailView;
