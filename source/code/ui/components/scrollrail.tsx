import React, { useEffect, useState, useRef, useCallback } from 'react';
import { useScrollStore } from '@/stores/scroll';
import { Audio } from '@/services/Audio';
import { ChevronUp } from 'lucide-react';
import { asset } from '@/utils/assets';
import { waypointsFor } from '@/routes';
import type { RouteWaypoint } from '@/types/confs';

type Waypoint = RouteWaypoint;

export interface SleekScrollIndicatorProps {
  route?: string;
}

export const SleekScrollIndicator: React.FC<SleekScrollIndicatorProps> = ({ route }) => {
  const routeKey = route ?? (typeof window !== 'undefined' ? window.location.pathname : '/');
  const routeWaypoints = waypointsFor(routeKey);
  const percentInt = useScrollStore((s) => Math.min(100, Math.max(0, Math.round(s.scrollProgress * 100))));
  const [activeId, setActiveId] = useState<string>(routeWaypoints[0]?.id ?? 'main-content');
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [waypoints, setWaypoints] = useState<Waypoint[]>(routeWaypoints);
  const [isMounted, setIsMounted] = useState(false);
  const topBeamRef = useRef<HTMLDivElement>(null);

  // Direct native scroll listener to guarantee 100% responsiveness
  useEffect(() => {
    setIsMounted(true);

    const handleScroll = () => {
      const scrollY = window.scrollY;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const scrollProgress = Math.min(1, Math.max(0, scrollY / maxScroll));

      useScrollStore.getState().setScrollState({
        scrollY,
        scrollProgress,
        isScrolling: true,
      });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Calibrate waypoints from routes.edn; when a route only defines top/footer
  // (or none, e.g. dynamic blog/update/role detail pages), enrich dynamically
  // from rendered <section id> and <h2> headings so every page is navigable.
  useEffect(() => {
    const calibrateWaypoints = () => {
      const configured = waypointsFor(route ?? window.location.pathname);
      if (configured.length > 2) {
        setWaypoints(configured);
        return;
      }
      const headingElements = Array.from(document.querySelectorAll('main section[id], main h2')).filter(
        (el) => (el.textContent || '').trim().length > 0,
      );
      if (headingElements.length >= 2) {
        const seenIds = new Set<string>(['main-content', 'footer']);
        const dynamicMiddle: Waypoint[] = [];
        for (const el of headingElements) {
          if (dynamicMiddle.length >= 6) break;
          let id = el.id;
          if (!id) {
            id = `section-waypoint-${dynamicMiddle.length + 1}`;
            el.id = id;
          }
          if (seenIds.has(id)) continue;
          seenIds.add(id);
          const headingText = (el.querySelector('h2, h3')?.textContent || el.textContent || '').trim();
          const clean = headingText.replace(/\s+/g, ' ').slice(0, 34);
          const short = clean.replace(/[^A-Za-z0-9]/g, '').slice(0, 4).toUpperCase() || `S${dynamicMiddle.length + 1}`;
          dynamicMiddle.push({
            id,
            label: clean || `Section ${dynamicMiddle.length + 1}`,
            shortLabel: short,
            order: String(dynamicMiddle.length + 2).padStart(2, '0'),
          });
        }
        if (dynamicMiddle.length > 0) {
          const topWp = configured[0] ?? { id: 'main-content', label: 'Top of Page', shortLabel: 'TOP', order: '01' };
          const footerWp = configured[configured.length - 1]?.id === 'footer'
            ? { ...configured[configured.length - 1], order: String(dynamicMiddle.length + 2).padStart(2, '0') }
            : { id: 'footer', label: 'Operating Synthome & Terminal', shortLabel: 'TERM', order: String(dynamicMiddle.length + 2).padStart(2, '0') };
          setWaypoints([
            { ...topWp, order: '01' },
            ...dynamicMiddle.map((w, i) => ({ ...w, order: String(i + 2).padStart(2, '0') })),
            { ...footerWp, order: String(dynamicMiddle.length + 2).padStart(2, '0') },
          ]);
          return;
        }
      }
      if (configured.length > 0) {
        setWaypoints(configured);
      }
    };

    calibrateWaypoints();
    const timer = window.setTimeout(calibrateWaypoints, 300);
    window.addEventListener('resize', calibrateWaypoints);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('resize', calibrateWaypoints);
    };
  }, [route]);

  // Update active waypoint based on scroll position
  useEffect(() => {
    if (!waypoints.length) return;

    const findActiveWaypoint = () => {
      const scrollPivot = window.scrollY + window.innerHeight * 0.38;
      let current = waypoints[0]?.id || 'hero';

      for (const wp of waypoints) {
        const el = document.getElementById(wp.id);
        if (el) {
          const top = el.getBoundingClientRect().top + window.scrollY;
          if (scrollPivot >= top) {
            current = wp.id;
          }
        }
      }

      setActiveId(current);
    };

    findActiveWaypoint();
  }, [percentInt, waypoints]);

  const scrollToWaypoint = useCallback((wp: Waypoint) => {
    Audio.getInstance().playGlassClick();
    const lenis = (window as any).__lenis;

    if (wp.id === 'hero' || wp.id === 'main-content') {
      if (lenis) lenis.scrollTo(0, { duration: 1.2 });
      else window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const targetEl = document.getElementById(wp.id);
    if (targetEl) {
      if (lenis) {
        lenis.scrollTo(targetEl, { offset: -96, duration: 1.2 });
      } else {
        targetEl.scrollIntoView({ behavior: 'smooth' });
      }
    }
  }, []);

  const scrollToApex = useCallback(() => {
    Audio.getInstance().playGlassClick();
    const lenis = (window as any).__lenis;
    if (lenis) {
      lenis.scrollTo(0, { duration: 1.4 });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  if (!isMounted) return null;

  return (
    <>
      {/* 1. TOP LUMINESCENT PROGRESS BEAM (Full Viewport Fluid Frutiger Aero) */}
      <div
        ref={topBeamRef}
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 z-hud h-[3.5px] bg-slate-900/40 backdrop-blur-md pointer-events-none select-none"
      >
        <div
          className="relative h-full transition-[width] duration-75 ease-out"
          style={{
            width: `${percentInt}%`,
            background: 'linear-gradient(90deg, #804FB7 0%, #38bdf8 35%, #3E7F60 70%, #FFACEC 100%)',
            boxShadow: '0 0 14px rgba(56, 189, 248, 0.95), 0 0 28px rgba(128, 79, 183, 0.6)',
          }}
        >
          {/* Luminous comet spark head */}
          <div
            className={`absolute right-0 top-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full bg-white shadow-[0_0_12px_#38bdf8,0_0_24px_#ffffff] transition-opacity duration-200 ${
              percentInt > 0 ? 'opacity-100 scale-100' : 'opacity-0 scale-50'
            }`}
          >
            <div className="absolute inset-0 rounded-full bg-cyan-400 animate-ping opacity-60" />
          </div>
        </div>
      </div>

      {/* 2. FLOATING COSMIC WAYPOINT RAIL & TELEMETRY HUD (Desktop & Tablet) */}
      <aside
        aria-label="Celestial Scroll Telemetry Rail"
        className="fixed right-3 sm:right-5 top-1/2 -translate-y-1/2 z-rail hidden md:flex flex-col items-center gap-2.5 select-none pointer-events-auto"
      >
        {/* Monospace Scroll Depth Readout Pill */}
        <button 
          type="button"
          className="group relative px-2.5 py-1.5 min-h-[28px] rounded-full surface border border-cyan-500/30 backdrop-blur-xl shadow-[0_4px_20px_rgba(0,0,0,0.5)] flex items-center gap-1.5 cursor-pointer hover:border-cyan-400 hover:shadow-[0_0_15px_rgba(56,189,248,0.35)] transition-all duration-200"
          onClick={scrollToApex}
          aria-label={`Telemetry Scroll Depth ${percentInt} percent, return to apex`}
          title="Telemetry Scroll Depth // Click to Return to Apex"
        >
          <img
            src={asset('logo')}
            alt=""
            className="w-3 h-3 object-contain filter drop-shadow-[0_0_3px_rgba(56,189,248,0.8)] group-hover:rotate-45 transition-transform duration-300"
          />
          <span className="font-mono text-[10px] tracking-wider text-cyan-300 font-bold">
            {percentInt}%
          </span>
        </button>

        {/* Active Section Short-Label Pill */}
        {(() => {
          const activeWp = waypoints.find((w) => w.id === activeId);
          return activeWp ? (
            <div
              aria-live="polite"
              className="px-2 py-0.5 rounded-full surface border border-cyan-500/25 font-mono text-[9px] uppercase tracking-widest text-amber-300/95 shadow-sm"
              title={activeWp.label}
            >
              {activeWp.shortLabel}
            </div>
          ) : null;
        })()}

        {/* Vertical Waypoints Rail Capsule */}
        <div className="relative py-3 px-2 rounded-2xl surface border border-cyan-500/20 backdrop-blur-2xl shadow-[0_8px_32px_rgba(0,0,0,0.55)] flex flex-col items-center gap-2">
          {/* Internal background track groove */}
          <div className="absolute top-4 bottom-4 left-1/2 -translate-x-1/2 w-[2px] bg-slate-800/80 rounded-full overflow-hidden">
            <div
              className="w-full bg-gradient-to-b from-purple-500 via-cyan-400 to-amber-400 transition-all duration-100 ease-out"
              style={{ height: `${percentInt}%` }}
            />
          </div>

          {/* Waypoint Nodes */}
          {waypoints.map((wp) => {
            const isActive = activeId === wp.id;
            const isHovered = hoveredId === wp.id;

            return (
              <div
                key={wp.id}
                className="relative flex items-center justify-center group"
                onMouseEnter={() => {
                  setHoveredId(wp.id);
                  Audio.getInstance().playGlassClick();
                }}
                onMouseLeave={() => setHoveredId(null)}
              >
                {/* Interactive Node Button (Tap target 28x28px) */}
                <button
                  type="button"
                  onClick={() => scrollToWaypoint(wp)}
                  aria-label={`Scroll to ${wp.label}`}
                  className={`relative z-10 w-7 h-7 -my-0.5 rounded-full flex items-center justify-center transition-all duration-200 cursor-pointer ${
                    isActive
                      ? 'scale-110'
                      : 'hover:scale-110 opacity-70 hover:opacity-100'
                  }`}
                >
                  {/* Outer pulse aura for active waypoint */}
                  {isActive && (
                    <span className="absolute inset-1 rounded-full bg-cyan-400/40 animate-ping" />
                  )}

                  {/* Core jewel dot */}
                  <span
                    className={`rounded-full transition-all duration-200 ${
                      isActive
                        ? 'w-3 h-3 bg-gradient-to-r from-cyan-400 to-amber-300 shadow-[0_0_10px_#38bdf8]'
                        : 'w-2 h-2 bg-slate-600 group-hover:bg-cyan-300'
                    }`}
                  />
                </button>

                {/* Hover Popover Tooltip */}
                {isHovered && (
                  <div
                    role="tooltip"
                    className="absolute right-full mr-3 px-3 py-1.5 rounded-xl surface border border-cyan-500/40 backdrop-blur-xl shadow-2xl flex items-center gap-2 whitespace-nowrap z-50 pointer-events-none animate-[fadeIn_0.15s_ease-out]"
                  >
                    <span className="font-mono text-[9px] text-amber-400 font-bold tracking-wider">
                      {wp.order}
                    </span>
                    <span className="font-['Cinzel',serif] text-xs font-bold text-slate-100">
                      {wp.label}
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Apex Quick-Return Icon Button */}
        {percentInt > 15 && (
          <button
            type="button"
            onClick={scrollToApex}
            className="p-1.5 rounded-full surface border border-slate-700/80 hover:border-cyan-400 text-slate-400 hover:text-cyan-300 transition-all cursor-pointer shadow-md hover:scale-110 active:scale-95"
            aria-label="Return to Apex"
            title="Return to Apex"
          >
            <ChevronUp className="w-3.5 h-3.5" />
          </button>
        )}
      </aside>
    </>
  );
};

export default SleekScrollIndicator;
