import React, { useState } from 'react';
import { confSurface, resolveContentSource } from '@/configs/surface';
import { composeViewStyles, globalStyles } from '@/configs/styles';
import { asset } from '@/utils/assets';
import { BrandIcon } from '@/ui/components/icons';
import { Check, Copy, ExternalLink, Shield } from 'lucide-react';

interface MediaDataset {
  verifiedChannels: Array<{ platform: string; handle: string; url: string; status: string }>;
  copyrightShield: Array<{ title: string; body: string }>;
  pressAttribution: string;
}

interface MediaConf {
  badge: string;
  titleLead: string;
  titleAccent: string;
  subtitle: string;
}

const viewConf = confSurface.resolveView<MediaConf>('media');
const data = resolveContentSource<MediaDataset>('media');

export const MediaProvenanceView: React.FC = () => {
  const content = viewConf.props;
  const vStyle = composeViewStyles('media', { outer: 'relative w-full', inner: 'mx-auto' });
  const [copied, setCopied] = useState(false);

  const copyCredit = () => {
    navigator.clipboard?.writeText(data.pressAttribution).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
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
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-amber-300 to-rose-400">
              {content.titleAccent}
            </span>
          </h1>
          <p className={`mt-4 ${globalStyles.proseLead} max-w-3xl mx-auto`}>{content.subtitle}</p>
        </header>

        {/* Verified Official Handles */}
        <section className="mb-10 space-y-4">
          <h2 className="font-['Cinzel',serif] text-2xl font-bold text-slate-100">
            Verified Official Channels &amp; Recognition
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {data.verifiedChannels.map((ch) => (
              <a
                key={ch.url}
                href={ch.url}
                target="_blank"
                rel="noopener noreferrer"
                className="p-4 rounded-2xl surface border border-slate-800 hover:border-cyan-400/60 transition-all flex items-center justify-between gap-3 group"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <BrandIcon name={ch.platform} size={20} />
                  <div className="min-w-0">
                    <div className="font-mono text-[9px] text-emerald-300 uppercase tracking-widest">{ch.status}</div>
                    <div className="font-['Cinzel',serif] text-sm font-bold text-slate-100 group-hover:text-cyan-300 truncate">
                      {ch.platform}
                    </div>
                    <div className="font-mono text-[11px] text-slate-400 truncate">{ch.handle}</div>
                  </div>
                </div>
                <ExternalLink className="w-4 h-4 text-slate-500 group-hover:text-cyan-300 shrink-0" />
              </a>
            ))}
          </div>
        </section>

        {/* Copyright & Anti-Plagiarism Defense */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-10">
          {data.copyrightShield.map((item) => (
            <article key={item.title} className="p-6 rounded-3xl surface border border-cyan-500/30 space-y-2.5">
              <div className="flex items-center gap-2 font-mono text-xs text-cyan-300 uppercase tracking-wider">
                <Shield className="w-4 h-4 shrink-0" />
                <span>{item.title}</span>
              </div>
              <p className="text-sm text-slate-300 leading-relaxed">{item.body}</p>
            </article>
          ))}
        </section>

        {/* Press Attribution Box */}
        <div className="p-6 rounded-3xl surface border border-amber-400/35 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <p className="font-mono text-xs text-slate-200 leading-relaxed">{data.pressAttribution}</p>
          <button
            type="button"
            onClick={copyCredit}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-amber-400 text-slate-950 font-mono text-xs font-bold uppercase tracking-wider cursor-pointer shrink-0"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy Credit'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default MediaProvenanceView;
