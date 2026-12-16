import React, { useEffect, useState } from 'react';
import { Heart, ArrowRight, X } from 'lucide-react';
import { usePayment } from '@/hooks/usePayment';
import { useBannerStore } from '@/stores/banner';
import { useConf } from '@/hooks/useConf';

export const Banner: React.FC = () => {
  const content = useConf('banner');
  const { handleDonation } = usePayment();
  const { isBannerVisible, isBannerClosing, dismissBanner, initBanner } = useBannerStore();
  const [isVisible, setIsVisible] = useState(true);
  const [isClosing, setIsClosing] = useState(false);
  const [quoteIndex, setQuoteIndex] = useState(0);

  useEffect(() => {
    initBanner();
  }, [initBanner]);

  // Rotate through short philosophical questions beside the message
  useEffect(() => {
    const timer = setInterval(() => {
      setQuoteIndex((prev) => (prev + 1) % content.questions.length);
    }, 3200);
    return () => clearInterval(timer);
  }, [content.questions.length]);

  const handleDismiss = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsClosing(true);
    dismissBanner();
    setTimeout(() => {
      setIsVisible(false);
    }, 280);
  };

  if (!isVisible || !isBannerVisible) return null;

  const closing = isBannerClosing || isClosing;

  return (
    <aside
      id="top-announcement-banner"
      aria-label={content.ariaLabel}
      className={`sticky top-1.5 sm:top-2.5 inset-x-0 z-banner flex justify-center px-2 sm:px-4 pointer-events-none transition-all duration-300 ease-out ${
        closing ? 'opacity-0 -translate-y-4 pointer-events-none max-h-0 mb-0 overflow-hidden' : 'opacity-100 translate-y-0 max-h-14 mb-1.5 sm:mb-2.5 min-h-[2.5rem]'
      }`}
    >
      {/* Distinctly longer than Header: max-w-7xl vs Header max-w-6xl */}
      <div className="pointer-events-auto w-full max-w-7xl rounded-full surface backdrop-blur-2xl border border-rose-500/50 shadow-[0_12px_40px_rgba(0,0,0,0.6),inset_0_1px_1px_rgba(255,255,255,0.2)] pl-3 pr-2 sm:pl-6 sm:pr-4 h-10 sm:h-11 flex items-center justify-between gap-2 sm:gap-4 transition-all duration-300">
        {/* Left: Indicator & Message with Philosophical Carousel directly beside message (no container/outline) */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1 overflow-hidden">
          <div className="flex items-center justify-center w-6 h-6 rounded-full bg-rose-500/20 border border-rose-500/40 text-rose-400 shrink-0">
            <Heart className="w-3.5 h-3.5 fill-rose-400 animate-pulse" />
          </div>
          <span className="truncate text-[11px] sm:text-xs font-mono">
            <span className="font-['Cinzel',serif] font-bold text-rose-300 mr-2 uppercase tracking-wider hidden sm:inline">
              {content.desktopPrefix}
            </span>
            <span className="text-slate-300 dark:text-slate-300 hidden md:inline">
              {content.desktopMessage}
            </span>
            <span className="text-slate-100 dark:text-slate-100 md:hidden font-semibold">
              {content.mobileMessage}
            </span>

            {/* Seamless text carousel beside message without container or outline */}
            <span className="hidden xl:inline text-cyan-300/90 font-['Cinzel',serif] text-[11px] italic tracking-wider select-none">
              <span className="mx-2 text-slate-500 font-normal">|</span>
              <span key={quoteIndex} className="animate-[fadeIn_0.4s_ease-out]">
                "{content.questions[quoteIndex]}"
              </span>
            </span>
          </span>
        </div>

        {/* Right: Actions & Dismiss Button */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={handleDonation}
            className="px-3 py-1 sm:px-4 sm:py-1.5 rounded-full bg-gradient-to-r from-rose-600 via-amber-600 to-rose-600 hover:from-rose-500 hover:to-amber-500 text-white font-bold text-[10px] sm:text-xs font-mono uppercase tracking-wider shadow-[0_0_15px_rgba(244,63,94,0.35)] transition-all flex items-center gap-1.5 cursor-pointer hover:scale-105 active:scale-95"
          >
            <span className="sm:hidden">{content.ctaMobileLabel}</span>
            <span className="hidden sm:inline">{content.ctaDesktopLabel}</span>
            <ArrowRight className="w-3 h-3" />
          </button>
          <button
            id="dismiss-announcement-banner"
            type="button"
            onClick={handleDismiss}
            aria-label={content.dismissLabel}
            title={content.dismissLabel}
            className="relative z-10 p-1.5 sm:p-2 -mr-0.5 rounded-full text-slate-300 hover:text-white hover:bg-slate-800/80 transition-all cursor-pointer flex items-center justify-center min-w-[32px] min-h-[32px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 active:scale-90"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
};

export default Banner;
