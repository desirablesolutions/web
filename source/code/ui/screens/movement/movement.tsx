import React from 'react';
import { confSurface, resolveContentSource } from '@/configs/surface';
import { composeViewStyles, globalStyles } from '@/configs/styles';
import { asset } from '@/utils/assets';
import { ShareDropdown } from '@/ui/components/share-dropdown';
import { ArrowRight, Megaphone, ShieldAlert } from 'lucide-react';

interface MovementDataset {
  thesis: string;
  indictments: Array<{
    id: string;
    target: string;
    charge: string;
    record: string;
    remedy: string;
  }>;
  pillars: Array<{ num: string; title: string; body: string }>;
}

interface MovementConf {
  badge: string;
  titleLead: string;
  titleAccent: string;
  subtitle: string;
}

const viewConf = confSurface.resolveView<MovementConf>('movement');
const data = resolveContentSource<MovementDataset>('movement');

export const MovementView: React.FC = () => {
  const content = viewConf.props;
  const vStyle = composeViewStyles('movement', { outer: 'relative w-full', inner: 'mx-auto' });

  return (
    <div className={vStyle.outer}>
      <div className={vStyle.inner}>
        <header className="pt-5 sm:pt-8 pb-8 border-b border-slate-800/80 mb-8 text-center">
          <div className={`${globalStyles.badgePill} mb-5`}>
            <img src={asset('logo')} alt="" className="w-3.5 h-3.5 object-contain" />
            <span>{content.badge}</span>
          </div>
          <h1 className={globalStyles.displayH1}>
            {content.titleLead}{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-rose-400 via-amber-300 to-cyan-300">
              {content.titleAccent}
            </span>
          </h1>
          <p className={`mt-4 ${globalStyles.proseLead} max-w-3xl mx-auto`}>{content.subtitle}</p>
          <div className="mt-5 flex justify-center">
            <ShareDropdown title="The LOGOS-OS Movement // Public Digital Infrastructure" text={content.subtitle} path="/movement" label="Share Movement" />
          </div>
        </header>

        {/* Thesis Callout */}
        <blockquote className="mb-10 p-6 sm:p-8 rounded-3xl surface border border-rose-500/35 font-serif text-lg sm:text-xl italic text-slate-100 leading-relaxed">
          “{data.thesis}”
        </blockquote>

        {/* Documented Charges Against Monopolies & Mass Surveillance */}
        <section className="mb-12 space-y-4">
          <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-rose-300">
            <ShieldAlert className="w-4 h-4" />
            <span>Documented Public Record &amp; Charges</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {data.indictments.map((ind) => (
              <article key={ind.id} className="p-6 rounded-3xl surface border border-slate-800 hover:border-rose-400/50 transition-all space-y-3">
                <div className="font-mono text-[10px] uppercase tracking-widest text-rose-300 font-bold">
                  {ind.target}
                </div>
                <h2 className="font-['Cinzel',serif] text-xl font-bold text-slate-100">{ind.charge}</h2>
                <p className="text-sm text-slate-300 leading-relaxed">{ind.record}</p>
                <div className="pt-3 border-t border-slate-800/80 font-mono text-xs text-emerald-300">
                  LOGOS Remedy: {ind.remedy}
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Three Pillars of Peaceful Transition */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-10">
          {data.pillars.map((p) => (
            <div key={p.num} className="p-6 rounded-3xl surface border border-cyan-500/30 space-y-2">
              <div className="font-mono text-xs text-amber-300 font-bold">PILLAR {p.num}</div>
              <h3 className="font-['Cinzel',serif] text-lg font-bold text-slate-100">{p.title}</h3>
              <p className="text-sm text-slate-300 leading-relaxed">{p.body}</p>
            </div>
          ))}
        </section>

        {/* Action Strip */}
        <div className="p-6 rounded-3xl surface border border-cyan-500/35 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Megaphone className="w-6 h-6 text-amber-300 shrink-0" />
            <div className="font-['Cinzel',serif] text-lg font-bold text-slate-100">
              Join the Peaceful Transition to Public Infrastructure
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <a href="/action" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-rose-500 text-white font-mono text-xs font-bold uppercase tracking-wider hover:bg-rose-400 transition-colors">
              <span>Take Action</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
            <a href="/contributors" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-cyan-400/50 text-cyan-300 font-mono text-xs uppercase tracking-wider hover:border-cyan-300 transition-colors">
              <span>Contribute</span>
            </a>
            <a href="/funding" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-emerald-400/50 text-emerald-300 font-mono text-xs uppercase tracking-wider hover:border-emerald-300 transition-colors">
              <span>Fund the Commons</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MovementView;
