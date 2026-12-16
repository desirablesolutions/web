import React, { useEffect, useRef } from 'react';
import { useScrollStore } from '@/stores/scroll';
import { asset, assetsByTag } from '@/utils/assets';
import { confSurface } from '@/configs/surface';
import { resolveItems } from '@/libs/conf';

/**
 * Floating Space Celestial Vector Field
 *
 * LAYOUT INVARIANT
 * ----------------
 * Spans the entire landing page height behind interactive content.
 * Features assets supplied in the job specification:
 *  - orb-wireframe: Glowing astrolabe / navigational celestial wireframe
 *  - nebula rows of the manifest: high-resolution celestial nebulae, void cores, stellar formations
 *
 * DEPTH PARALLAX & COSMIC BOUNCE
 * ------------------------------
 *  - 3 Differential Parallax Planes (Far: 0.10x, Mid: 0.22x, Near: 0.36x) driven by
 *    a single rAF loop writing CSS custom properties to the container. React never re-renders
 *    during scroll, guaranteeing locked 60/120fps hardware compositing.
 *  - Staggered zero-gravity sinusoidal floating bob, sway, and gentle bounce animations
 *    (`animate-cosmic-float-1`, `2`, `3`) giving the perception of floating weightlessly in deep cosmos.
 *  - Same black canvas in both themes; only tint/opacity utilities shift.
 */

/**
 * Tag-based lookup over the canonical asset manifest: every `nebula-*` row
 * declares the `nebula` tag, so the whole vector field can be listed with
 * `assetsByTag('nebula')` and addressed by name.
 */
const nebulaList = assetsByTag('nebula').filter((e) => e.name.startsWith('nebula-'));
const nebula = (n: number): string => {
  const hit = nebulaList.find((e) => e.name === `nebula-${n}`);
  if (!hit) throw new Error(`[vectorfield] No nebula-${n} in the manifest`);
  return hit.src;
};

const WIREFRAME = asset('orb-wireframe');

interface VectorItem {
  id: string;
  name: string;
  src: string;
  topPct: number;
  horizontal: { side: 'left' | 'right'; offset: string };
  width: number;
  height: number;
  tier: 'far' | 'mid' | 'near';
  floatClass: 'animate-cosmic-float-1' | 'animate-cosmic-float-2' | 'animate-cosmic-float-3';
  delay: string;
  opacity: number;
  rotation?: number;
  isWireframe?: boolean;
}

interface RawVectorItem {
  id: string;
  name: string;
  asset?: string;
  nebulaNum?: number;
  topPct: number;
  horizontal: { side: 'left' | 'right'; offset: string };
  width: number;
  height: number;
  tier: 'far' | 'mid' | 'near';
  floatClass: 'animate-cosmic-float-1' | 'animate-cosmic-float-2' | 'animate-cosmic-float-3';
  delay: string;
  opacity: number;
  rotation?: number;
  isWireframe?: boolean;
}

const rawVectors = resolveItems<RawVectorItem>(confSurface.getIR('vectorfield'));

const CELESTIAL_VECTORS: VectorItem[] = rawVectors.map((item) => ({
  id: item.id,
  name: item.name,
  src: item.asset === 'wireframe' ? WIREFRAME : nebula(item.nebulaNum ?? 4),
  topPct: item.topPct,
  horizontal: item.horizontal,
  width: item.width,
  height: item.height,
  tier: item.tier,
  floatClass: item.floatClass,
  delay: item.delay,
  opacity: item.opacity,
  rotation: item.rotation,
  isWireframe: item.isWireframe,
}));

export const FloatingSpaceVectorField: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let rafId = 0;
    let isRunning = true;

    // Direct imperative rAF loop reading scroll state and writing CSS variables.
    // React never re-renders, preventing any main-thread scroll overhead.
    const onFrame = () => {
      if (!isRunning) return;

      const { scrollY } = useScrollStore.getState();

      // Differential parallax translation offsets
      // Positive offset moves element slower than natural document scroll (apparent depth in distance)
      const farPx = scrollY * 0.12;
      const midPx = scrollY * 0.24;
      const nearPx = scrollY * 0.38;

      container.style.setProperty('--parallax-far', `${farPx.toFixed(1)}px`);
      container.style.setProperty('--parallax-mid', `${midPx.toFixed(1)}px`);
      container.style.setProperty('--parallax-near', `${nearPx.toFixed(1)}px`);

      rafId = requestAnimationFrame(onFrame);
    };

    // Hover: vectors are pointer-events-none (they sit behind page content), so
    // hit-test pointer coordinates against their rects in one rAF-throttled pass
    // and write only compositor-friendly CSS variables (rotateX/rotateY/scale).
    const tiltEls = Array.from(container.querySelectorAll<HTMLElement>('[data-vector-tilt]'));
    let px = -1, py = -1, tiltRaf = 0;
    const applyTilt = () => {
      tiltRaf = 0;
      for (const el of tiltEls) {
        const r = el.parentElement!.getBoundingClientRect();
        const inside = px >= r.left && px <= r.right && py >= r.top && py <= r.bottom;
        if (inside) {
          const nx = (px - r.left) / r.width - 0.5;
          const ny = (py - r.top) / r.height - 0.5;
          el.style.setProperty('--tilt-x', `${(-ny * 24).toFixed(1)}deg`);
          el.style.setProperty('--tilt-y', `${(nx * 24).toFixed(1)}deg`);
          el.style.setProperty('--tilt-s', '1.12');
        } else {
          el.style.setProperty('--tilt-x', '0deg');
          el.style.setProperty('--tilt-y', '0deg');
          el.style.setProperty('--tilt-s', '1');
        }
      }
    };
    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      px = e.clientX;
      py = e.clientY;
      if (!tiltRaf) tiltRaf = requestAnimationFrame(applyTilt);
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const onVisibilityChange = () => {
      if (document.hidden) {
        isRunning = false;
        cancelAnimationFrame(rafId);
      } else {
        if (!isRunning) {
          isRunning = true;
          rafId = requestAnimationFrame(onFrame);
        }
      }
    };

    rafId = requestAnimationFrame(onFrame);
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      isRunning = false;
      cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('pointermove', onPointerMove);
      cancelAnimationFrame(tiltRaf);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="absolute inset-0 w-full pointer-events-none overflow-hidden select-none z-[2]"
      style={{
        // Define default CSS custom properties for SSR and first paint
        // @ts-ignore
        '--parallax-far': '0px',
        '--parallax-mid': '0px',
        '--parallax-near': '0px',
      }}
    >
      {CELESTIAL_VECTORS.map((item) => {
        // Map depth tier to corresponding GPU-composited CSS variable
        const parallaxVar =
          item.tier === 'far'
            ? 'var(--parallax-far, 0px)'
            : item.tier === 'mid'
              ? 'var(--parallax-mid, 0px)'
              : 'var(--parallax-near, 0px)';

        const horizontalStyle =
          item.horizontal.side === 'left'
            ? { left: item.horizontal.offset }
            : { right: item.horizontal.offset };

        return (
          <div
            key={item.id}
            className="absolute will-change-transform pointer-events-none"
            style={{
              top: `${item.topPct}%`,
              ...horizontalStyle,
              width: `${item.width}px`,
              maxWidth: '38vw',
              height: `${item.height}px`,
              transform: `translate3d(0, ${parallaxVar}, 0)`,
            }}
          >
            {/* Tilt wrapper: 3D hover transform driven by CSS variables */}
            <div
              data-vector-tilt
              className="w-full h-full pointer-events-none"
              style={{
                transform:
                  'perspective(700px) rotateX(var(--tilt-x, 0deg)) rotateY(var(--tilt-y, 0deg)) scale(var(--tilt-s, 1))',
                transition: 'transform 0.35s cubic-bezier(0.22, 1, 0.36, 1)',
                willChange: 'transform',
              }}
            >
            {/* Inner container performs the organic microgravity bounce/float animation */}
            <div
              className={`w-full h-full pointer-events-none ${item.floatClass}`}
              style={{
                animationDelay: item.delay,
                transform: item.rotation ? `rotate(${item.rotation}deg)` : undefined,
              }}
            >
              <img
                src={item.src}
                alt=""
                loading="lazy"
                decoding="async"
                className={`w-full h-full object-contain pointer-events-none transition-opacity duration-500 ${
                  item.isWireframe ? 'floating-space-vector-wireframe' : 'floating-space-vector'
                }`}
                style={{
                  opacity: item.opacity,
                }}
              />
            </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default FloatingSpaceVectorField;
