import React, { useEffect, useState } from 'react';
import { ArrowUp, WifiOff } from 'lucide-react';
import { Audio } from '@/services/Audio';
import { useHolidayStore } from '@/stores/holiday';
import { HolidayOrnaments } from '@/ui/components/holiday-ornaments';

/**
 * LivingUx — lightweight, non-blocking UX enhancements hydrated on `client:idle`:
 * - Mobile Back-to-Top thumb pill (appears after 420px scroll)
 * - Offline / Online sovereign-cache resilience toast
 * - Save-Data / low-bandwidth DOM adaptation (`data-save-data`)
 * - Global subtle tactile click SFX (deadened sci-fi boops in normal mode, 1s sleigh bells in holiday mode)
 */
export const LivingUx: React.FC = () => {
  const [showTop, setShowTop] = useState(false);
  const [isOffline, setIsOffline] = useState(false);

  useEffect(() => {
    useHolidayStore.getState().hydrateHoliday();

    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (conn?.saveData) {
      document.documentElement.setAttribute('data-save-data', 'true');
    }

    const syncOnline = () => setIsOffline(!navigator.onLine);
    syncOnline();
    window.addEventListener('online', syncOnline);
    window.addEventListener('offline', syncOnline);

    const onScroll = () => setShowTop(window.scrollY > 420);
    window.addEventListener('scroll', onScroll, { passive: true });

    const onGlobalClick = (ev: MouseEvent) => {
      const target = ev.target as HTMLElement | null;
      if (!target) return;
      const interactive = target.closest(
        'button, a, [role="button"], summary, input[type="range"], input[type="checkbox"], select',
      );
      if (!interactive) return;
      // Avoid double-chime on explicit audio mute button
      if (interactive.getAttribute('data-no-click-sfx') === 'true') return;
      Audio.getInstance().playUiClick(useHolidayStore.getState().holiday);
    };
    document.addEventListener('click', onGlobalClick, { capture: true });

    return () => {
      window.removeEventListener('online', syncOnline);
      window.removeEventListener('offline', syncOnline);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('click', onGlobalClick, { capture: true });
    };
  }, []);

  const scrollToTop = () => {
    const lenis = (window as unknown as { __lenis?: { scrollTo: (y: number, o?: object) => void } }).__lenis;
    if (lenis) lenis.scrollTo(0, { duration: 1.1 });
    else window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <HolidayOrnaments />

      {isOffline && (
        <div
          role="status"
          className="fixed bottom-4 left-4 z-[9990] px-3.5 py-2 rounded-full bg-amber-950/95 border border-amber-400/50 text-amber-200 font-mono text-[11px] flex items-center gap-2 shadow-xl"
        >
          <WifiOff className="w-3.5 h-3.5 text-amber-400" />
          <span>Offline Mode · Sovereign Cache Active</span>
        </div>
      )}

      {showTop && (
        <div className="fixed bottom-4 right-4 z-[9000] md:hidden pb-[env(safe-area-inset-bottom)]">
          <button
            type="button"
            onClick={scrollToTop}
            aria-label="Back to top"
            className="p-2.5 rounded-full bg-slate-950/90 border border-cyan-500/40 text-cyan-300 shadow-[0_8px_24px_rgba(0,0,0,0.5)] active:scale-95 transition-transform cursor-pointer"
          >
            <ArrowUp className="w-4 h-4" />
          </button>
        </div>
      )}
    </>
  );
};

export default LivingUx;
