import React, { useEffect, useRef, useState } from 'react';
import { useHolidayStore } from '@/stores/holiday';
import { Audio } from '@/services/Audio';
import { Bell, Snowflake } from 'lucide-react';

interface Flake {
  x: number;
  y: number;
  r: number;
  vy: number;
  vx: number;
  drift: number;
  gold: boolean;
  alpha: number;
}

/**
 * HolidayOrnaments — 14 site-wide festive winter/Christmas enhancements rendered
 * ONLY when `useHolidayStore().holiday === true`. All visual layers are
 * `pointer-events-none` and respect `prefers-reduced-motion`, keeping both
 * light and dark themes completely intact.
 */
export const HolidayOrnaments: React.FC = () => {
  const holiday = useHolidayStore((s) => s.holiday);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const flurryBoostRef = useRef(1);
  const [flurryActive, setFlurryActive] = useState(false);

  useEffect(() => {
    if (!holiday) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const count = reducedMotion ? 18 : 58;
    let w = window.innerWidth;
    let h = window.innerHeight;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const flakes: Flake[] = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 1.1 + Math.random() * 2.4,
      vy: 0.35 + Math.random() * 0.85,
      vx: (Math.random() - 0.5) * 0.35,
      drift: Math.random() * Math.PI * 2,
      gold: i % 7 === 0,
      alpha: 0.35 + Math.random() * 0.5,
    }));

    let rafId = 0;
    const tick = () => {
      ctx.clearRect(0, 0, w, h);
      const boost = flurryBoostRef.current;
      if (boost > 1) {
        flurryBoostRef.current = Math.max(1, boost - 0.025);
      }

      for (const f of flakes) {
        if (!reducedMotion) {
          f.drift += 0.015;
          f.y += f.vy * boost;
          f.x += (f.vx + Math.sin(f.drift) * 0.35) * boost;
          if (f.y > h + 8) {
            f.y = -8;
            f.x = Math.random() * w;
          }
          if (f.x > w + 8) f.x = -8;
          if (f.x < -8) f.x = w + 8;
        }
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = f.gold
          ? `rgba(251, 191, 36, ${f.alpha})`
          : `rgba(241, 245, 249, ${f.alpha})`;
        ctx.fill();
      }

      rafId = requestAnimationFrame(tick);
    };

    tick();
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [holiday]);

  if (!holiday) return null;

  const triggerFlurry = () => {
    flurryBoostRef.current = 3.6;
    setFlurryActive(true);
    Audio.getInstance().playHolidayBell();
    window.setTimeout(() => setFlurryActive(false), 1400);
  };

  const bulbs = Array.from({ length: 18 }, (_, i) => i);
  const bulbColors = ['#ef4444', '#22c55e', '#fbbf24', '#38bdf8'];

  return (
    <>
      {/* 1 & 14. Gentle Drifting Snowfall + Golden Stardust Canvas */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[45] w-full h-full"
      />

      {/* 2. Top Viewport Twinkling Fairy-Light String Garland */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-0 inset-x-0 z-[46] h-7 overflow-hidden flex items-start justify-around px-2"
      >
        <svg viewBox="0 0 1200 28" preserveAspectRatio="none" className="absolute inset-0 w-full h-full">
          <path
            d="M0 4 Q 150 22 300 6 T 600 6 T 900 6 T 1200 4"
            fill="none"
            stroke="rgba(22, 163, 74, 0.55)"
            strokeWidth="1.5"
          />
        </svg>
        {bulbs.map((i) => {
          const color = bulbColors[i % bulbColors.length]!;
          return (
            <span
              key={i}
              className="relative mt-1.5 w-2 h-2.5 rounded-full animate-pulse"
              style={{
                backgroundColor: color,
                boxShadow: `0 0 10px ${color}, 0 0 18px ${color}`,
                animationDelay: `${(i % 5) * 280}ms`,
                animationDuration: '2.2s',
              }}
            />
          );
        })}
      </div>

      {/* 3. Top-Left & Top-Right Pine Bough Corner Swags */}
      <svg
        aria-hidden="true"
        viewBox="0 0 120 80"
        className="pointer-events-none fixed top-0 left-0 z-[46] w-24 sm:w-32 h-auto opacity-85"
      >
        <path d="M0 0 C35 8, 72 18, 108 8 C84 22, 52 28, 12 24 Z" fill="#15803d" />
        <path d="M0 0 C18 28, 34 52, 20 74 C10 54, 4 30, 0 0 Z" fill="#166534" />
        <circle cx="24" cy="18" r="4.5" fill="#dc2626" />
        <circle cx="33" cy="22" r="4" fill="#ef4444" />
        <circle cx="27" cy="27" r="3.8" fill="#b91c1c" />
        <circle cx="62" cy="17" r="3.5" fill="#fbbf24" />
      </svg>

      <svg
        aria-hidden="true"
        viewBox="0 0 120 80"
        className="pointer-events-none fixed top-0 right-0 z-[46] w-24 sm:w-32 h-auto opacity-85 -scale-x-100"
      >
        <path d="M0 0 C35 8, 72 18, 108 8 C84 22, 52 28, 12 24 Z" fill="#15803d" />
        <path d="M0 0 C18 28, 34 52, 20 74 C10 54, 4 30, 0 0 Z" fill="#166534" />
        <circle cx="24" cy="18" r="4.5" fill="#dc2626" />
        <circle cx="33" cy="22" r="4" fill="#ef4444" />
        <circle cx="27" cy="27" r="3.8" fill="#b91c1c" />
        <circle cx="62" cy="17" r="3.5" fill="#fbbf24" />
      </svg>

      {/* 4. Dangling Swaying Glass Bauble Ornaments (Desktop Edges) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-6 right-8 z-[45] hidden lg:flex items-start gap-4"
      >
        <div className="holiday-sway flex flex-col items-center">
          <span className="w-px h-10 bg-amber-300/60" />
          <span className="w-2.5 h-1.5 rounded-t bg-amber-400" />
          <span className="w-5 h-5 rounded-full bg-gradient-to-br from-rose-400 via-red-600 to-rose-950 border border-rose-300/50 shadow-[0_0_16px_rgba(239,68,68,0.55)]" />
        </div>
        <div className="holiday-sway-delayed flex flex-col items-center">
          <span className="w-px h-16 bg-emerald-300/60" />
          <span className="w-2.5 h-1.5 rounded-t bg-amber-400" />
          <span className="w-4 h-4 rounded-full bg-gradient-to-br from-amber-200 via-amber-400 to-amber-700 border border-amber-200/70 shadow-[0_0_16px_rgba(251,191,36,0.55)]" />
        </div>
      </div>

      {/* 5. Interactive "Jingle & Snow Flurry" Floating Pill */}
      <div className="fixed bottom-4 left-4 z-[8990] pb-[env(safe-area-inset-bottom)]">
        <button
          type="button"
          data-no-click-sfx="true"
          onClick={triggerFlurry}
          title="Ring sleigh bells & boost snow flurry"
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-950/90 border border-amber-400/60 text-amber-200 font-mono text-[10px] uppercase tracking-wider shadow-[0_8px_24px_rgba(0,0,0,0.55)] hover:border-amber-300 active:scale-95 transition-all cursor-pointer ${
            flurryActive ? 'scale-105 ring-2 ring-amber-300/60' : ''
          }`}
        >
          <Bell className={`w-3.5 h-3.5 text-amber-300 ${flurryActive ? 'animate-bounce' : ''}`} />
          <span className="hidden sm:inline">Jingle</span>
          <Snowflake className="w-3 h-3 text-cyan-200" />
        </button>
      </div>
    </>
  );
};

export default HolidayOrnaments;
