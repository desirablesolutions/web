import React, { useState } from 'react';
import { confSurface, resolveContentSource } from '@/configs/surface';
import { globalStyles } from '@/configs/styles';
import { asset } from '@/utils/assets';
import { Check, Copy, Download, Megaphone, ShieldCheck } from 'lucide-react';

interface VisualCard {
  id: string;
  kicker: string;
  headline: string;
  body: string;
  footer: string;
}

interface SocialPost {
  id: string;
  platform: string;
  title: string;
  text: string;
}

interface ActionDataset {
  pledge: string;
  visualCards: VisualCard[];
  posts: SocialPost[];
}

interface ActionConf {
  badge: string;
  titleLead: string;
  titleAccent: string;
  subtitle: string;
}

const actionView = confSurface.resolveView<ActionConf>('action');
const actionData = resolveContentSource<ActionDataset>('action');

function downloadCardSvg(card: VisualCard) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#020617"/>
        <stop offset="50%" stop-color="#0f172a"/>
        <stop offset="100%" stop-color="#1e1b4b"/>
      </linearGradient>
    </defs>
    <rect width="1200" height="630" fill="url(#bg)"/>
    <rect x="36" y="36" width="1128" height="558" rx="32" fill="none" stroke="#38bdf8" stroke-opacity="0.45" stroke-width="2"/>
    <text x="84" y="128" fill="#38bdf8" font-family="monospace" font-size="22" letter-spacing="4">${card.kicker}</text>
    <text x="84" y="240" fill="#f8fafc" font-family="serif" font-weight="bold" font-size="48">${card.headline}</text>
    <text x="84" y="340" fill="#cbd5e1" font-family="sans-serif" font-size="24">${card.body.slice(0, 92)}</text>
    <text x="84" y="382" fill="#cbd5e1" font-family="sans-serif" font-size="24">${card.body.slice(92)}</text>
    <text x="84" y="540" fill="#fbbf24" font-family="monospace" font-size="20">${card.footer}</text>
  </svg>`;
  const blob = new Blob([svg], { type: 'image/svg+xml' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `logos-${card.id}.svg`;
  a.click();
  URL.revokeObjectURL(url);
}

export const ActionView: React.FC = () => {
  const content = actionView.props;
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const copyText = (id: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedId(id);
    window.setTimeout(() => setCopiedId((p) => (p === id ? null : p)), 1600);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-4 sm:pt-6 pb-24 space-y-12">
      <header className="pt-5 sm:pt-8 pb-8 border-b border-slate-800/80 text-center">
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

        {/* Declaration of Non-Consent Pledge */}
        <div className="mt-6 max-w-3xl mx-auto p-5 rounded-3xl surface border border-rose-500/35 text-left flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-rose-300">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>PUBLIC NON-CONSENT PLEDGE</span>
            </div>
            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">{actionData.pledge}</p>
          </div>
          <button
            type="button"
            onClick={() => copyText('pledge', actionData.pledge)}
            className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-cyan-400 text-slate-950 font-mono text-xs font-bold uppercase cursor-pointer"
          >
            {copiedId === 'pledge' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedId === 'pledge' ? 'Copied' : 'Copy Pledge'}</span>
          </button>
        </div>
      </header>

      {/* Shareable Visual Statement Cards */}
      <section id="graphics" className="space-y-4">
        <h2 className="font-['Cinzel',serif] text-2xl sm:text-3xl font-black text-slate-100">
          Shareable Statement Graphics
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {actionData.visualCards.map((card) => (
            <div key={card.id} className="p-6 rounded-3xl bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 border border-cyan-500/35 flex flex-col justify-between space-y-5">
              <div className="space-y-2.5">
                <div className="font-mono text-[10px] uppercase tracking-widest text-cyan-300">{card.kicker}</div>
                <h3 className="font-['Cinzel',serif] text-xl font-black text-slate-100 leading-tight">{card.headline}</h3>
                <p className="text-xs text-slate-300 leading-relaxed">{card.body}</p>
              </div>
              <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between gap-2">
                <span className="font-mono text-[9px] text-amber-300 truncate">{card.footer}</span>
                <button
                  type="button"
                  onClick={() => downloadCardSvg(card)}
                  className="shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-cyan-400/15 hover:bg-cyan-400 text-cyan-200 hover:text-slate-950 border border-cyan-400/45 font-mono text-[10px] font-bold cursor-pointer transition-colors"
                >
                  <Download className="w-3 h-3" />
                  <span>SVG</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Copy-Paste Social Posts */}
      <section id="posts" className="space-y-4">
        <div className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-emerald-300">
          <Megaphone className="w-4 h-4" />
          <span>COPY-PASTE SOCIAL DISPATCHES</span>
        </div>
        <div className="space-y-4">
          {actionData.posts.map((post) => {
            const copied = copiedId === post.id;
            return (
              <article key={post.id} className="p-6 rounded-3xl surface border border-cyan-500/25 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-mono text-[10px] uppercase tracking-widest text-amber-300">{post.platform}</span>
                    <h3 className="font-['Cinzel',serif] text-xl font-bold text-slate-100">{post.title}</h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyText(post.id, post.text)}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full font-mono text-xs font-bold uppercase cursor-pointer transition-colors ${
                      copied
                        ? 'bg-emerald-400 text-slate-950'
                        : 'bg-cyan-400/15 hover:bg-cyan-400 text-cyan-200 hover:text-slate-950 border border-cyan-400/45'
                    }`}
                  >
                    {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? 'Copied' : 'Copy Post'}</span>
                  </button>
                </div>
                <pre data-selectable className="p-4 rounded-2xl bg-slate-950/85 border border-slate-800 font-sans text-xs sm:text-sm text-slate-200 whitespace-pre-wrap leading-relaxed">
                  {post.text}
                </pre>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
};

export default ActionView;
