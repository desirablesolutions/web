'use client';

import React, { useEffect, useState } from 'react';

/**
 * Full-bleed Earth-contour parallax background + theme-compliant SVG sprite
 * sticky parallax ornaments across top and bottom of the site layout.
 */
export const ParallaxMediaLayer: React.FC = () => {
  const [scrollY, setScrollY] = useState(0);
  const [scrollPct, setScrollPct] = useState(0);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    let raf = 0;
    const update = () => {
      const y = window.scrollY || 0;
      const docH = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      setScrollY(y);
      setScrollPct(Math.min(1, Math.max(0, y / docH)));
      raf = 0;
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  const bgShift = Math.min(180, scrollY * 0.14);
  const spriteTopShift = -(scrollPct * 64);
  const spriteBottomShift = scrollPct * 64;

  return (
    <>
      {/* Theme-compliant SVG Sprite Definitions (currentColor) */}
      <svg
        aria-hidden="true"
        className="hidden"
        width="0"
        height="0"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <symbol id="ds-contour-rule" viewBox="0 0 1200 44" preserveAspectRatio="none">
            <path
              d="M0 22 C 150 6, 300 38, 450 22 C 600 6, 750 38, 900 22 C 1050 6, 1125 30, 1200 22"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.2"
              strokeOpacity="0.45"
            />
            <path
              d="M0 30 C 180 14, 340 42, 520 26 C 700 10, 860 40, 1040 24 C 1120 17, 1160 28, 1200 26"
              fill="none"
              stroke="currentColor"
              strokeWidth="0.7"
              strokeOpacity="0.25"
            />
            <line x1="0" y1="4" x2="1200" y2="4" stroke="currentColor" strokeWidth="0.8" strokeOpacity="0.35" />
            <line x1="0" y1="8" x2="1200" y2="8" stroke="currentColor" strokeWidth="0.4" strokeOpacity="0.2" />
          </symbol>
          <symbol id="ds-diamond-ornament" viewBox="0 0 24 24">
            <path
              d="M12 1 L15 9 L23 12 L15 15 L12 23 L9 15 L1 12 L9 9 Z"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.2"
            />
            <circle cx="12" cy="12" r="2.2" fill="currentColor" />
          </symbol>
        </defs>
      </svg>

      {/* Full-bleed Earth & Topographic Contours Parallax Background */}
      <div
        className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-[#050714]"
        aria-hidden="true"
      >
        <picture>
          <source srcSet="/assets/earth-contours-bg.webp" type="image/webp" />
          <img
            src="/assets/earth-contours-bg.jpg"
            alt=""
            loading="eager"
            decoding="async"
            className="w-full h-[122vh] object-cover object-center opacity-55 will-change-transform"
            style={{
              transform: `translate3d(0, ${-bgShift}px, 0) scale(1.06)`,
            }}
          />
        </picture>
        {/* Editorial obsidian vignette for high-contrast broadsheet legibility */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 80% 60% at 50% 25%, rgba(7, 10, 38, 0.35) 0%, rgba(5, 7, 20, 0.84) 72%, rgba(5, 7, 20, 0.96) 100%)',
          }}
        />
      </div>

      {/* Top Sticky Theme-Compliant SVG Sprite Parallax Ribbon */}
      <div
        aria-hidden="true"
        className="fixed top-0 inset-x-0 z-30 pointer-events-none h-9 overflow-hidden text-[#ffc21a]/75 light:text-[#804fb7]/75"
      >
        <svg
          className="w-[115%] h-full -ml-[7.5%] will-change-transform"
          style={{ transform: `translate3d(${spriteTopShift}px, 0, 0)` }}
        >
          <use href="#ds-contour-rule" />
        </svg>
      </div>

      {/* Bottom Sticky Theme-Compliant SVG Sprite Parallax Ribbon + Reading Progress */}
      <div
        aria-hidden="true"
        className="fixed bottom-0 inset-x-0 z-30 pointer-events-none h-9 overflow-hidden text-[#ffc21a]/70 light:text-[#804fb7]/70"
      >
        <svg
          className="w-[115%] h-full -ml-[7.5%] rotate-180 will-change-transform"
          style={{ transform: `translate3d(${spriteBottomShift}px, 0, 0) rotate(180deg)` }}
        >
          <use href="#ds-contour-rule" />
        </svg>
        <div
          className="absolute bottom-0 left-0 h-[2px] bg-gradient-to-r from-[#ffc21a] via-[#f1ead9] to-[#16c7a8] transition-[width] duration-100"
          style={{ width: `${Math.round(scrollPct * 100)}%` }}
        />
      </div>
    </>
  );
};
