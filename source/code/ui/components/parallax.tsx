import React, { useEffect, useRef } from 'react';
import { useScrollStore } from '@/stores/scroll';
import { asset } from '@/utils/assets';

/**
 * Full-viewport celestial backdrop.
 *
 * PERFORMANCE
 * -----------
 * This used to `useScrollStore((s) => s.scrollY)`, which re-rendered the whole
 * component (four full-screen layers + two <img> decodes) on EVERY scroll
 * frame. That was the single largest source of scroll jank on the site.
 *
 * It now reads scroll position imperatively inside one rAF loop and writes a
 * single CSS custom property on the container. React never re-renders while
 * scrolling, and the browser does the compositing work on the GPU.
 *
 * The parallax is also depth-correct: the image is inset by `--parallax-bleed`
 * on both axes so translating it never exposes an edge.
 */
export const UltimateSpaceParallaxBackdrop: React.FC = () => {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    let raf = 0;
    let running = true;

    const update = () => {
      if (!running) return;
      const { scrollProgress } = useScrollStore.getState();
      const parallaxPx = (scrollProgress - 0.5) * -70;
      root.style.setProperty('--parallax-y', `${parallaxPx.toFixed(1)}px`);
      raf = requestAnimationFrame(update);
    };

    const suspend = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    raf = requestAnimationFrame(update);
    document.addEventListener('visibilitychange', suspend);
    return () => {
      running = false;
      cancelAnimationFrame(raf);
      document.removeEventListener('visibilitychange', suspend);
    };
  }, []);

  return (
    <aside
      ref={rootRef}
      aria-label="Cosmic Parallax Space Canvas"
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden select-none bg-black"
    >
      {/* Single cover-fit Milky Way plate, driven by --parallax-y only */}
      <div
        className="absolute inset-[-8%] will-change-transform"
        style={{
          transform: 'translate3d(0, var(--parallax-y, 0px), 0)',
        }}
      >
        <img
          src={asset('milky-way')}
          alt=""
          aria-hidden="true"
          loading="lazy"
          fetchPriority="low"
          decoding="async"
          className="w-full h-full object-cover object-center opacity-60"
        />
      </div>

      {/* Depth grading + edge falloff. Pure CSS, no repaint cost per frame. */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_25%,rgba(56,189,248,0.14),rgba(2,6,23,0.55)_45%,#020617_85%)]" />
      <div className="absolute inset-x-0 top-0 h-1/3 bg-gradient-to-b from-[#020617]/85 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[#020617] via-[#020617]/60 to-transparent" />

      {/* Ambient colour bloom.
          Rendered as radial-gradients rather than `blur-[160px]` orbs: a large
          `filter: blur()` box is one of the most expensive paints in the app,
          and a gradient is visually indistinguishable for a soft glow. */}
      <div className="absolute top-0 right-1/4 w-[900px] h-[900px] bg-[radial-gradient(circle,rgba(14,165,233,0.10),transparent_65%)]" />
      <div className="absolute bottom-1/4 left-1/4 w-[800px] h-[800px] bg-[radial-gradient(circle,rgba(245,158,11,0.08),transparent_65%)]" />
    </aside>
  );
};

export default UltimateSpaceParallaxBackdrop;
