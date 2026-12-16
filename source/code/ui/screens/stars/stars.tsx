import React, { useEffect, useState } from 'react';
import { useTelemetryStore } from '@/stores/telemetry';
import { Confetti } from '@/services/Confetti';
import { Audio } from '@/services/Audio';
import type { SectionsConf } from '@/configs/confs';
import { useConf } from '@/hooks/useConf';
import { Star, Share2, Sparkles, CheckCircle2, Search, Copy, Check } from 'lucide-react';
import { ScrollReveal } from '@/ui/components/reveal';
import { asset } from '@/utils/assets';
import { site } from '@/configs/confs';

export interface StarNamingSectionProps {
  content?: SectionsConf['starNaming'];
}

export const StarNamingSection: React.FC<StarNamingSectionProps> = ({
  content: contentProp,
}) => {
  const sectionsConf = useConf('sections');
  const content = contentProp ?? sectionsConf.starNaming;
  const [donorName, setDonorName] = useState('');
  const [donorMessage, setDonorMessage] = useState('');
  const [donorAmount, setDonorAmount] = useState('50');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const [copied, setCopied] = useState(false);
  const { addDonorStar, stars, formatAmount, selectedStarId, setSelectedStarId } = useTelemetryStore();

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const donor = params.get('donor') || params.get('name');
      if (donor) {
        setDonorName(donor);
      }
    }
  }, []);

  const handleSubmit = (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!donorName.trim()) return;

    const amountNum = parseFloat(donorAmount) || 25;
    addDonorStar(donorName, donorMessage, amountNum);
    Confetti.fireCelestialBurst();
    Audio.getInstance().playCelebrationChime();
    setIsSuccess(true);
  };

  const shareText = encodeURIComponent(
    `I just ignited a star in the Arquilian Galaxy to save the founder of LOGOS-OS. The Universe is watching. Join us: ${site.social.donation}`
  );

  const handleCopyLink = () => {
    navigator.clipboard.writeText(site.social.donation);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const filteredStars = stars.filter(
    (s) =>
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (s.message && s.message.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <section id="stars" className="relative py-24 px-4 sm:px-6 max-w-5xl mx-auto z-20">
      <div id="registry" className="absolute top-0" />
      <ScrollReveal>
        <div className="relative p-8 sm:p-14 rounded-[2.5rem] bg-linear-to-b from-slate-900/90 to-slate-950/90 surface light:from-white/[0.95] light:to-slate-200/85 border border-amber-500/30 backdrop-blur-2xl shadow-[0_0_60px_rgba(245,158,11,0.15)] overflow-hidden">

        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-80 h-32 bg-[radial-gradient(ellipse_at_center,rgba(245,158,11,0.10),transparent_70%)] pointer-events-none" />

        <div className="relative z-10 text-center max-w-xl mx-auto mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-950/80 border border-amber-500/40 text-amber-300 font-mono text-xs uppercase tracking-widest mb-3 shadow-[0_0_15px_rgba(245,158,11,0.2)]">
            <img src={asset('logo')} alt="" className="w-3.5 h-3.5 object-contain filter drop-shadow-[0_0_4px_rgba(251,191,36,0.9)]" />
            <span>{content.badge}</span>
          </div>

          <h3 className="font-['Cinzel',serif] text-2xl sm:text-4xl font-bold text-slate-100 uppercase">
            {content.titleLead} <span className="text-amber-400">{content.titleAccent}</span>
          </h3>

          <p className="mt-2 text-xs sm:text-sm font-mono text-slate-300">
            {content.subtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Form / Success (7 cols) */}
          <div className="lg:col-span-7">
            {isSuccess ? (
              <div className="p-6 rounded-2xl bg-amber-950/40 border border-amber-500/50 text-center flex flex-col items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-amber-500/20 border border-amber-400 flex items-center justify-center text-amber-300">
                  <CheckCircle2 className="w-6 h-6 animate-pulse" />
                </div>
                <div>
                  <h4 className="font-['Cinzel',serif] text-xl font-bold text-slate-100">
                    Your Star Has Been Ignited!
                  </h4>
                  <p className="text-xs font-mono text-slate-300 mt-1 max-w-md">
                    Your beacon coordinate is now spinning inside the 3D galaxy marble. Thank you for helping keep the architect alive.
                  </p>
                </div>
                <div className="flex flex-wrap justify-center gap-3 mt-2">
                  <a
                    href={`https://twitter.com/intent/tweet?text=${shareText}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-5 py-2.5 rounded-full bg-slate-900 border border-cyan-400/60 text-cyan-300 font-mono text-xs font-bold hover:bg-slate-800 transition-colors flex items-center gap-2"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>SHARE ON X / TWITTER</span>
                  </a>
                  <button
                    onClick={handleCopyLink}
                    className="px-5 py-2.5 rounded-full bg-slate-900 border border-slate-700 text-slate-300 font-mono text-xs hover:bg-slate-800 transition-colors flex items-center gap-2"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? 'COPIED!' : 'COPY BEACON LINK'}</span>
                  </button>
                  <button
                    onClick={() => setIsSuccess(false)}
                    className="px-5 py-2.5 rounded-full bg-slate-800 text-slate-300 font-mono text-xs hover:bg-slate-700 transition-colors"
                  >
                    IGNITE ANOTHER STAR
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-[11px] font-mono text-slate-400 uppercase tracking-widest mb-1">
                    Your Name / Call-Sign
                  </label>
                  <input
                    type="text"
                    required
                    value={donorName}
                    onChange={(e) => setDonorName(e.target.value)}
                    placeholder="e.g. Commander Ripley"
                    className="w-full px-4 py-2.5 rounded-xl surface border border-slate-700 focus:border-amber-400 focus:outline-hidden text-slate-100 font-mono text-sm"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono text-slate-400 uppercase tracking-widest mb-1">
                    Message of Courage (Optional)
                  </label>
                  <input
                    type="text"
                    value={donorMessage}
                    onChange={(e) => setDonorMessage(e.target.value)}
                    placeholder="e.g. You are not alone. Keep building."
                    className="w-full px-4 py-2.5 rounded-xl surface border border-slate-700 focus:border-amber-400 focus:outline-hidden text-slate-100 font-mono text-sm"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono text-slate-400 uppercase tracking-widest mb-1">
                    Pledge / Donation Value ($)
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    {['25', '50', '100', '250'].map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => setDonorAmount(amt)}
                        className={`py-2 rounded-xl text-xs font-mono font-bold transition-all ${
                          donorAmount === amt
                            ? 'bg-amber-500 text-slate-950 shadow-xs'
                            : 'bg-slate-950 border border-slate-800 text-slate-300 hover:border-slate-700'
                        }`}
                      >
                        {formatAmount(Number(amt))}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full mt-4 py-3.5 px-6 rounded-full font-mono text-xs font-bold tracking-wider bg-linear-to-r from-amber-500 via-rose-500 to-amber-500 hover:from-amber-400 hover:to-rose-400 text-slate-950 shadow-[0_0_25px_rgba(245,158,11,0.35)] transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 fill-slate-950" />
                  <span>IGNITE MY STAR IN THE ARQUILIAN ORB</span>
                </button>
              </form>
            )}
          </div>

          {/* Right Column: Searchable Star Registry (5 cols) */}
          <div className="lg:col-span-5 p-4 rounded-2xl surface border border-slate-800 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono text-slate-400 uppercase tracking-wider flex items-center gap-1">
                <Star className="w-3.5 h-3.5 text-amber-400" />
                ACTIVE BEACONS ({stars.length})
              </span>
            </div>

            {/* Live Search Input */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search beacons..."
                className="w-full pl-8 pr-3 py-1.5 rounded-lg surface border border-slate-800 text-xs font-mono text-slate-200 placeholder:text-slate-600 focus:outline-hidden focus:border-cyan-500"
              />
            </div>

            {/* List */}
            <div
              tabIndex={0}
              role="region"
              aria-label="Recent donor star beacons"
              className="space-y-2 max-h-64 overflow-y-auto pr-1 focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-cyan-400 rounded-lg"
            >
              {filteredStars.map((star) => {
                const isSelected = selectedStarId === star.id;
                return (
                  <div
                    key={star.id}
                    onClick={() => setSelectedStarId(star.id)}
                    className={`p-2.5 rounded-xl border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-amber-950/40 border-amber-400 shadow-[0_0_12px_rgba(245,158,11,0.25)]'
                        : 'surface border border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="font-bold text-slate-200">{star.name}</span>
                      <span className="text-amber-400 font-bold">{formatAmount(star.amount)}</span>
                    </div>
                    {star.message && (
                      <p className="text-[11px] text-slate-400 mt-1 italic line-clamp-2">
                        "{star.message}"
                      </p>
                    )}
                    <span className="text-[9px] font-mono text-slate-600 block mt-1">
                      {star.timestamp}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
      </ScrollReveal>
    </section>
  );
};

export default StarNamingSection;
