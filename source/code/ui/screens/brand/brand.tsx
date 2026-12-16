import React, { useState } from 'react';
import { confSurface, resolveContentSource } from '@/configs/surface';
import { composeViewStyles, globalStyles } from '@/configs/styles';
import { asset } from '@/utils/assets';
import { Check, Copy, Palette, ShieldCheck, XCircle } from 'lucide-react';

interface BrandDataset {
  geometry: {
    markName: string;
    meaning: string;
    minSizePx: string;
    clearSpace: string;
    aspectRatio: string;
  };
  palette: Array<{ name: string; hex: string; role: string }>;
  typography: Array<{ family: string; role: string; weights: string }>;
  rules: { permitted: string[]; prohibited: string[] };
  legalNotice: string;
}

interface BrandConf {
  badge: string;
  titleLead: string;
  titleAccent: string;
  subtitle: string;
}

const viewConf = confSurface.resolveView<BrandConf>('brand');
const data = resolveContentSource<BrandDataset>('brand');

export const BrandSpecView: React.FC = () => {
  const content = viewConf.props;
  const vStyle = composeViewStyles('brand', { outer: 'relative w-full', inner: 'mx-auto' });
  const [copiedHex, setCopiedHex] = useState<string | null>(null);

  const copyHex = (hex: string) => {
    navigator.clipboard?.writeText(hex).catch(() => {});
    setCopiedHex(hex);
    window.setTimeout(() => setCopiedHex(null), 1400);
  };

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
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-purple-300 to-amber-300">
              {content.titleAccent}
            </span>
          </h1>
          <p className={`mt-4 ${globalStyles.proseLead} max-w-3xl mx-auto`}>{content.subtitle}</p>
        </header>

        {/* Triquetra Geometry & Dimensions */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-10">
          <div className="lg:col-span-5 p-8 rounded-3xl surface border border-cyan-500/35 flex flex-col items-center justify-center text-center gap-4">
            <div className="relative p-8 rounded-3xl border border-dashed border-cyan-400/40 bg-slate-950/60">
              <img src={asset('logo')} alt="LOGOS Triquetra" className="w-28 h-28 object-contain" />
              <span className="absolute top-2 left-3 font-mono text-[9px] text-cyan-300/80">0.5× CLEAR SPACE</span>
              <span className="absolute bottom-2 right-3 font-mono text-[9px] text-amber-300/80">1:1 RATIO</span>
            </div>
            <div className="font-['Cinzel',serif] text-xl font-bold text-slate-100">{data.geometry.markName}</div>
          </div>

          <div className="lg:col-span-7 p-6 sm:p-8 rounded-3xl surface border border-slate-800 space-y-4">
            <h2 className="font-['Cinzel',serif] text-2xl font-bold text-slate-100">Geometry &amp; Dimensions</h2>
            <p className="text-sm text-slate-300 leading-relaxed">{data.geometry.meaning}</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono text-xs pt-2">
              <div className="p-3.5 rounded-2xl bg-slate-950/70 border border-slate-800">
                <div className="text-[10px] text-slate-500 uppercase">Min Size</div>
                <div className="mt-1 text-cyan-300 font-bold">{data.geometry.minSizePx}</div>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-950/70 border border-slate-800">
                <div className="text-[10px] text-slate-500 uppercase">Clear Space</div>
                <div className="mt-1 text-amber-300 font-bold">{data.geometry.clearSpace}</div>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-950/70 border border-slate-800">
                <div className="text-[10px] text-slate-500 uppercase">Aspect</div>
                <div className="mt-1 text-emerald-300 font-bold">{data.geometry.aspectRatio}</div>
              </div>
            </div>
          </div>
        </section>

        {/* Color Palette */}
        <section className="mb-10 space-y-4">
          <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-cyan-400">
            <Palette className="w-4 h-4" />
            <span>Canonical Color Tokens</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
            {data.palette.map((c) => (
              <button
                key={c.hex}
                type="button"
                onClick={() => copyHex(c.hex)}
                className="p-3 rounded-2xl surface border border-slate-800 hover:border-cyan-400 text-left cursor-pointer transition-all"
              >
                <div className="h-12 rounded-xl border border-white/10 mb-2.5" style={{ backgroundColor: c.hex }} />
                <div className="font-mono text-xs font-bold text-slate-100 flex items-center justify-between">
                  <span>{c.hex}</span>
                  {copiedHex === c.hex ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3 text-slate-500" />}
                </div>
                <div className="text-[11px] font-semibold text-slate-200 mt-0.5 truncate">{c.name}</div>
                <div className="text-[10px] text-slate-400 truncate">{c.role}</div>
              </button>
            ))}
          </div>
        </section>

        {/* Typography */}
        <section className="mb-10 grid grid-cols-1 md:grid-cols-2 gap-4">
          {data.typography.map((t) => (
            <div key={t.family} className="p-5 rounded-2xl surface border border-slate-800">
              <div className="font-['Cinzel',serif] text-lg font-bold text-slate-100">{t.family}</div>
              <div className="font-mono text-[11px] text-cyan-300 mt-0.5">Weights: {t.weights}</div>
              <p className="text-xs text-slate-400 mt-2">{t.role}</p>
            </div>
          ))}
        </section>

        {/* Permitted vs Prohibited */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="p-6 rounded-3xl surface border border-emerald-500/35 space-y-3">
            <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-emerald-300">
              <ShieldCheck className="w-4 h-4" />
              <span>Permitted Uses</span>
            </div>
            <ul className="space-y-2 text-sm text-slate-300 list-disc pl-5">
              {data.rules.permitted.map((r) => <li key={r}>{r}</li>)}
            </ul>
          </div>
          <div className="p-6 rounded-3xl surface border border-rose-500/35 space-y-3">
            <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-rose-300">
              <XCircle className="w-4 h-4" />
              <span>Prohibited Uses</span>
            </div>
            <ul className="space-y-2 text-sm text-slate-300 list-disc pl-5">
              {data.rules.prohibited.map((r) => <li key={r}>{r}</li>)}
            </ul>
          </div>
        </section>

        <div className="p-5 rounded-2xl surface border border-amber-400/30 font-mono text-xs text-amber-200/90">
          {data.legalNotice}
        </div>
      </div>
    </div>
  );
};

export default BrandSpecView;
