import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { transition as defaultTransitionConf, type TransitionConf } from '@/configs/confs';
import { asset } from '@/utils/assets';
import { Audio } from '@/services/Audio';

export interface PageTransitionProps {
  content?: TransitionConf;
}

/**
 * Snappy, GPU-composited Full-Page SVG Morph + Pixelation Transition (`framer-motion`).
 *
 * Techniques:
 * 1. Full-viewport SVG pixel matrix (`cols x rows` cells) using staggered radial distance
 *    from center + deterministic quantum jitter for an instant pixelated dissolve (~300ms).
 * 2. Sacred SVG `<motion.path>` wave morph (`d` attribute interpolation) sweeping across the viewport.
 * 3. Inline SVG `<filter id="logos-pixel-morph">` (`feMorphology` + `feTurbulence` + `feDisplacementMap`)
 *    briefly applied to `#main-content` during route transitions for genuine full-page pixelation.
 */
export const PageTransition: React.FC<PageTransitionProps> = ({
  content = defaultTransitionConf,
}) => {
  const [phase, setPhase] = useState<'entering' | 'idle' | 'exiting'>('idle');
  const [targetLabel, setTargetLabel] = useState<string>(content.label);

  const cols = content.cols || 14;
  const rows = content.rows || 8;

  // Precompute pixel cells with radial distance from center for snappy wave stagger
  const cells = useMemo(() => {
    const list: {
      id: string;
      x: number;
      y: number;
      w: number;
      h: number;
      delay: number;
      color: string;
    }[] = [];
    const cellW = 100 / cols;
    const cellH = 100 / rows;
    const cx = (cols - 1) / 2;
    const cy = (rows - 1) / 2;
    const maxDist = Math.hypot(cx, cy) || 1;
    const palette = content.palette.cells;
    const { cellPadding, staggerMax, jitterModulus, jitterScale } = content.grid;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const dist = Math.hypot(c - cx, r - cy) / maxDist;
        const hash = ((r * 31 + c * 17) % jitterModulus) / 100;
        list.push({
          id: `${r}-${c}`,
          x: c * cellW,
          y: r * cellH,
          w: cellW + cellPadding,
          h: cellH + cellPadding,
          delay: dist * staggerMax + hash * jitterScale,
          color: palette[(r + c) % palette.length],
        });
      }
    }
    return list;
  }, [cols, rows, content.grid, content.palette.cells]);

  // Apply brief SVG pixelation filter on #main-content while transitioning
  useEffect(() => {
    const mainEl = document.getElementById('main-content');
    if (!mainEl) return;

    if (phase === 'entering' || phase === 'exiting') {
      mainEl.style.filter = 'url(#logos-pixel-morph)';
      mainEl.style.willChange = 'filter, transform';
    } else {
      mainEl.style.filter = 'none';
      mainEl.style.willChange = 'auto';
    }

    return () => {
      mainEl.style.filter = 'none';
      mainEl.style.willChange = 'auto';
    };
  }, [phase]);

  // Entrance morph settlement — coupled strictly to page load state so content
  // finishes loading behind the pre-paint veil before releasing (zero flash).
  useEffect(() => {
    let shouldEnter = false;
    try {
      if (sessionStorage.getItem('logos_morph_active') === '1') {
        shouldEnter = true;
        sessionStorage.removeItem('logos_morph_active');
      }
    } catch {
      // sessionStorage unavailable
    }

    if (!shouldEnter) {
      document.documentElement.removeAttribute('data-morph-veil');
      setPhase('idle');
      return;
    }

    let timer: number | undefined;
    let rafId: number | undefined;
    const release = () => {
      rafId = window.requestAnimationFrame(() => {
        setPhase('entering');
        document.documentElement.removeAttribute('data-morph-veil');
        timer = window.setTimeout(() => {
          setPhase('idle');
        }, content.durationMs || 320);
      });
    };

    if (document.readyState === 'complete') {
      release();
    } else {
      window.addEventListener('load', release, { once: true });
    }

    return () => {
      window.removeEventListener('load', release);
      if (rafId) window.cancelAnimationFrame(rafId);
      if (timer) window.clearTimeout(timer);
      document.documentElement.removeAttribute('data-morph-veil');
    };
  }, [content.durationMs]);

  // Bulletproof safety: force-settle to idle and clear filters if any phase hangs
  useEffect(() => {
    if (phase !== 'idle') {
      const emergencyTimeout = window.setTimeout(() => {
        setPhase('idle');
        const mainEl = document.getElementById('main-content');
        if (mainEl) {
          mainEl.style.filter = 'none';
          mainEl.style.willChange = 'auto';
        }
      }, (content.durationMs || 333) + 200);
      return () => window.clearTimeout(emergencyTimeout);
    }
  }, [phase, content.durationMs]);

  // Ensure filter and state are clean on pageshow / popstate
  useEffect(() => {
    const reset = () => {
      setPhase('idle');
      const mainEl = document.getElementById('main-content');
      if (mainEl) {
        mainEl.style.filter = 'none';
        mainEl.style.willChange = 'auto';
      }
    };
    window.addEventListener('pageshow', reset);
    window.addEventListener('popstate', reset);
    return () => {
      window.removeEventListener('pageshow', reset);
      window.removeEventListener('popstate', reset);
    };
  }, []);

  // Intercept internal route clicks for snappy SVG pixel-morph exit transition
  useEffect(() => {
    const handleDocumentClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return;
      }
      const anchor = (e.target as HTMLElement | null)?.closest?.('a');
      if (!anchor) return;

      const href = anchor.getAttribute('href');
      const target = anchor.getAttribute('target');
      if (!href || target === '_blank' || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) {
        return;
      }

      try {
        const url = new URL(href, window.location.origin);
        if (url.origin !== window.location.origin) return;
        if (url.pathname === window.location.pathname && url.hash) return;
        if (url.pathname === window.location.pathname && !url.search) return;

        e.preventDefault();
        try {
          sessionStorage.setItem('logos_morph_active', '1');
        } catch {}
        Audio.getInstance().playWarp();
        const routeName = url.pathname === '/' ? 'HOME MANIFOLD' : url.pathname.replace(/\//g, ' ').trim().toUpperCase();
        const prefix = (content as { prefix?: string }).prefix?.trim();
        setTargetLabel(prefix ? `${prefix} ${routeName}` : routeName);
        setPhase('exiting');

        window.setTimeout(() => {
          window.location.href = url.href;
        }, content.motion.navigateDelayMs);
      } catch {
        // Ignore malformed URLs
      }
    };

    document.addEventListener('click', handleDocumentClick);
    return () => document.removeEventListener('click', handleDocumentClick);
  }, [content.motion.navigateDelayMs]);

  const isVisible = phase !== 'idle';

  return (
    <>
      {/* Zero-footprint SVG Filter for Real-Time Page Pixelation & Quantum Displacement */}
      <svg
        className="fixed w-0 h-0 pointer-events-none opacity-0"
        aria-hidden="true"
        focusable="false"
      >
        <defs>
          <filter id="logos-pixel-morph" x="0%" y="0%" width="100%" height="100%">
            <feMorphology operator="dilate" radius={content.filter.morphRadius} in="SourceGraphic" result="dilated" />
            <feTurbulence
              type={content.filter.turbulenceType}
              baseFrequency={content.filter.turbulenceFrequency}
              numOctaves={content.filter.turbulenceOctaves}
              result="noise"
            />
            <feDisplacementMap
              in="dilated"
              in2="noise"
              scale={content.filter.displacementScale}
              xChannelSelector={content.filter.xChannelSelector}
              yChannelSelector={content.filter.yChannelSelector}
            />
          </filter>
        </defs>
      </svg>

      {isVisible && (
        <div
          key={phase}
          className="fixed inset-0 z-overlay pointer-events-none overflow-hidden flex items-center justify-center transition-opacity duration-200"
          aria-hidden="true"
        >
          {/* Full-Viewport SVG Pixel Grid + Sacred Curve Morph */}
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="absolute inset-0 w-full h-full"
            style={{ willChange: 'transform, opacity' }}
          >
            <defs>
              <linearGradient id="logos-morph-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor={content.gradient.from} stopOpacity={content.gradient.fromOpacity} />
                <stop offset="50%" stopColor={content.gradient.mid} stopOpacity={content.gradient.midOpacity} />
                <stop offset="100%" stopColor={content.gradient.to} stopOpacity={content.gradient.toOpacity} />
              </linearGradient>
            </defs>

            {/* Sacred SVG Path Morphing Wave */}
            <motion.path
              fill="url(#logos-morph-grad)"
              initial={{
                d:
                  phase === 'entering'
                    ? content.morphPaths.initial
                    : content.morphPaths.final,
              }}
              animate={{
                d:
                  phase === 'entering'
                    ? [
                        content.morphPaths.initial,
                        content.morphPaths.mid,
                        content.morphPaths.final,
                      ]
                    : [
                        content.morphPaths.final,
                        content.morphPaths.mid,
                        content.morphPaths.initial,
                      ],
              }}
              transition={{
                duration: content.motion.pathDuration,
                ease: content.motion.pathEase,
              }}
            />

            {/* Quantum Pixel Matrix Overlay */}
            {cells.map((cell) => (
              <motion.rect
                key={cell.id}
                x={cell.x}
                y={cell.y}
                width={cell.w}
                height={cell.h}
                fill={cell.color}
                stroke={content.palette.stroke}
                strokeWidth={content.palette.strokeWidth}
                initial={
                  phase === 'entering'
                    ? { opacity: 0.92, scale: 1 }
                    : { opacity: 0, scale: 0.4 }
                }
                animate={
                  phase === 'entering'
                    ? { opacity: 0, scale: 0.35 }
                    : { opacity: 0.95, scale: 1 }
                }
                transition={{
                  duration: content.motion.cellDuration,
                  delay: cell.delay,
                  ease: content.motion.cellEase,
                }}
              />
            ))}
          </svg>

          {/* Center Sacred Triquetra + Telemetry Pulse */}
          <motion.div
            initial={
              phase === 'entering'
                ? { opacity: 0.95, scale: 1, filter: 'blur(0px)' }
                : { opacity: 0, scale: 0.82, filter: 'blur(4px)' }
            }
            animate={
              phase === 'entering'
                ? { opacity: 0, scale: 1.12, filter: 'blur(6px)' }
                : { opacity: 1, scale: 1, filter: 'blur(0px)' }
            }
            transition={{ duration: content.motion.badgeDuration, ease: content.motion.badgeEase }}
            className="relative z-10 flex flex-col items-center gap-2 px-5 py-3 rounded-2xl surface border border-cyan-400/40 shadow-[0_0_40px_rgba(56,189,248,0.45)] backdrop-blur-xl"
          >
            <img
              src={asset('logo')}
              alt=""
              className="w-9 h-9 object-contain filter drop-shadow-[0_0_12px_rgba(56,189,248,0.95)]"
            />
            <span className="font-mono text-[10px] font-bold tracking-[0.25em] text-cyan-300 uppercase">
              {targetLabel}
            </span>
          </motion.div>
        </div>
      )}
    </>
  );
};

export default PageTransition;
