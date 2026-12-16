'use client';

import React from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useHolidayStore } from '@/stores/holiday';
import { PerlinBackground } from '@/ui/agency/PerlinBackground';

/**
 * Layout-level Parallax Media Layer for all routes:
 * - Horizontal scroll progress bar pinned to the very top edge of the viewport
 * - Full-bleed Earth-contour parallax background + Perlin noise soft-light backdrop
 * - Theme-compliant SVG sprites of Art & Logic floating in space at independent parallax speeds
 * - Top & bottom contour parallax ribbons + Holiday snowfall
 */
export const ParallaxMediaLayer: React.FC = () => {
  const holiday = useHolidayStore((s) => s.holiday);
  const { scrollY, scrollYProgress } = useScroll();

  const bgY = useTransform(scrollY, [0, 2400], [0, -140]);
  const spriteTopX = useTransform(scrollYProgress, [0, 1], ['0%', '-8%']);
  const spriteBottomX = useTransform(scrollYProgress, [0, 1], ['-8%', '0%']);
  const floatSlowY = useTransform(scrollY, [0, 2400], [0, -180]);
  const floatFastY = useTransform(scrollY, [0, 2400], [0, -320]);
  const floatRotate = useTransform(scrollYProgress, [0, 1], [0, 72]);

  return (
    <>
      {/* Top-of-Viewport Horizontal Scroll Progress Bar */}
      <motion.div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 h-[3px] z-[60] bg-[var(--ds-accent,#2563eb)] origin-left pointer-events-none"
        style={{ scaleX: scrollYProgress }}
      />

      {/* SVG Sprite Definitions (Art & Logic + Contour Rules) */}
      <svg
        aria-hidden="true"
        style={{ position: 'absolute', width: 0, height: 0, overflow: 'hidden', pointerEvents: 'none' }}
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <symbol id="ds-contour-rule" viewBox="0 0 1200 44" preserveAspectRatio="none">
            <path
              d="M0 22 C 150 6, 300 38, 450 22 C 600 6, 750 38, 900 22 C 1050 6, 1125 30, 1200 22"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeOpacity="0.65"
            />
            <path
              d="M0 30 C 180 14, 340 42, 520 26 C 700 10, 860 40, 1040 24 C 1120 17, 1160 28, 1200 26"
              fill="none"
              stroke="currentColor"
              strokeWidth="0.9"
              strokeOpacity="0.35"
            />
            <line x1="0" y1="4" x2="1200" y2="4" stroke="currentColor" strokeWidth="1" strokeOpacity="0.45" />
          </symbol>
          <symbol id="ds-art-spiral" viewBox="0 0 120 120">
            <path
              d="M60 60 C60 48, 72 48, 72 60 C72 78, 44 78, 44 60 C44 32, 88 32, 88 60 C88 94, 28 94, 28 60 C28 16, 104 16, 104 60"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.4"
            />
          </symbol>
          <symbol id="ds-logic-triquetra" viewBox="0 0 120 120">
            <polygon points="60,12 106,96 14,96" fill="none" stroke="currentColor" strokeWidth="1.3" />
            <circle cx="60" cy="64" r="24" fill="none" stroke="currentColor" strokeWidth="1.2" />
            <line x1="60" y1="12" x2="60" y2="96" stroke="currentColor" strokeWidth="0.9" strokeDasharray="3 4" />
          </symbol>
          <symbol id="ds-logic-lambda" viewBox="0 0 100 100">
            <path d="M26 84 L50 20 L74 84 M36 56 L64 56" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="50" cy="50" r="42" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="4 6" />
          </symbol>
          <symbol id="ds-art-compass" viewBox="0 0 100 100">
            <path d="M50 6 L58 42 L94 50 L58 58 L50 94 L42 58 L6 50 L42 42 Z" fill="none" stroke="currentColor" strokeWidth="1.3" />
            <circle cx="50" cy="50" r="18" fill="none" stroke="currentColor" strokeWidth="1" />
          </symbol>
        </defs>
      </svg>

      {/* Full-bleed Earth & Topographic Contours Parallax Background */}
      <div
        className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-[#09090b] light:bg-[#fafafa]"
        aria-hidden="true"
      >
        <motion.div style={{ y: bgY }} className="w-full h-[120vh] will-change-transform">
          <picture>
            <source srcSet="/assets/earth-contours-bg.webp" type="image/webp" />
            <img
              src="/assets/earth-contours-bg.jpg"
              alt=""
              loading="eager"
              decoding="async"
              className="w-full h-full object-cover object-center opacity-75 light:opacity-25 scale-105"
            />
          </picture>
        </motion.div>

        <div
          className="absolute inset-0 light:hidden"
          style={{
            background:
              'radial-gradient(ellipse 85% 65% at 50% 30%, rgba(9, 9, 11, 0.25) 0%, rgba(9, 9, 11, 0.72) 72%, rgba(9, 9, 11, 0.92) 100%)',
          }}
        />
        <div
          className="hidden light:block absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 85% 65% at 50% 30%, rgba(250, 250, 250, 0.65) 0%, rgba(250, 250, 250, 0.88) 72%, rgba(250, 250, 250, 0.96) 100%)',
          }}
        />
        <PerlinBackground />

        {/* Floating Art & Logic SVG Sprites in Space (All Routes) */}
        <motion.svg
          style={{ y: floatSlowY, rotate: floatRotate }}
          className="absolute top-[14%] left-[4%] w-28 h-28 text-[var(--ds-accent,#2563eb)] opacity-25 light:opacity-20 will-change-transform"
        >
          <use href="#ds-art-spiral" />
        </motion.svg>
        <motion.svg
          style={{ y: floatFastY, rotate: floatRotate }}
          className="absolute top-[22%] right-[6%] w-24 h-24 text-zinc-200 light:text-zinc-800 opacity-20 will-change-transform"
        >
          <use href="#ds-logic-triquetra" />
        </motion.svg>
        <motion.svg
          style={{ y: floatSlowY }}
          className="hidden md:block absolute top-[58%] left-[8%] w-20 h-20 text-[var(--ds-accent,#2563eb)] opacity-20 will-change-transform"
        >
          <use href="#ds-logic-lambda" />
        </motion.svg>
        <motion.svg
          style={{ y: floatFastY }}
          className="hidden md:block absolute top-[66%] right-[10%] w-24 h-24 text-zinc-300 light:text-zinc-700 opacity-20 will-change-transform"
        >
          <use href="#ds-art-compass" />
        </motion.svg>
      </div>

      {/* Top Sticky Theme-Compliant SVG Sprite Parallax Ribbon */}
      <div
        aria-hidden="true"
        className="fixed top-0 inset-x-0 z-30 pointer-events-none h-9 overflow-hidden text-[var(--ds-accent,#2563eb)]/70"
      >
        <motion.svg style={{ x: spriteTopX }} className="w-[115%] h-full will-change-transform">
          <use href="#ds-contour-rule" />
        </motion.svg>
      </div>

      {/* Bottom Sticky Theme-Compliant SVG Sprite Parallax Ribbon */}
      <div
        aria-hidden="true"
        className="fixed bottom-0 inset-x-0 z-30 pointer-events-none h-9 overflow-hidden text-[var(--ds-accent,#2563eb)]/60"
      >
        <motion.svg style={{ x: spriteBottomX }} className="w-[115%] h-full rotate-180 will-change-transform">
          <use href="#ds-contour-rule" />
        </motion.svg>
      </div>

      {/* Holiday Mode Snowfall Overlay */}
      {holiday && (
        <div className="fixed inset-0 z-40 pointer-events-none overflow-hidden" aria-hidden="true">
          {Array.from({ length: 18 }).map((_, i) => (
            <span
              key={i}
              className="absolute -top-6 text-sm opacity-70 animate-[ds-snow_9s_linear_infinite]"
              style={{
                left: `${(i * 5.5) % 98}%`,
                animationDelay: `${(i * 0.5) % 8}s`,
                animationDuration: `${7 + (i % 5)}s`,
              }}
            >
              ❄️
            </span>
          ))}
        </div>
      )}
    </>
  );
};
