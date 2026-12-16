'use client';

import React from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useHolidayStore } from '@/stores/holiday';
import { PerlinBackground } from '@/ui/agency/PerlinBackground';

/**
 * Full-bleed Earth-contour parallax background + Perlin noise soft-light backdrop
 * + theme-compliant SVG sprite sticky parallax ribbons powered by Framer Motion
 * (zero React re-renders on scroll).
 */
export const ParallaxMediaLayer: React.FC = () => {
  const holiday = useHolidayStore((s) => s.holiday);
  const { scrollY, scrollYProgress } = useScroll();

  const bgY = useTransform(scrollY, [0, 2400], [0, -140]);
  const spriteTopX = useTransform(scrollYProgress, [0, 1], ['0%', '-8%']);
  const spriteBottomX = useTransform(scrollYProgress, [0, 1], ['-8%', '0%']);
  const progressScaleX = scrollYProgress;

  return (
    <>
      {/* SVG Sprite Definitions — kept in layout (not display:none) so <use href> always renders */}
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
          <symbol id="ds-diamond-ornament" viewBox="0 0 24 24">
            <path
              d="M12 1 L15 9 L23 12 L15 15 L12 23 L9 15 L1 12 L9 9 Z"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.3"
            />
            <circle cx="12" cy="12" r="2.4" fill="currentColor" />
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
      </div>

      {/* Top Sticky Theme-Compliant SVG Sprite Parallax Ribbon */}
      <div
        aria-hidden="true"
        className="fixed top-0 inset-x-0 z-30 pointer-events-none h-9 overflow-hidden text-[#2563eb]/70 light:text-[#2563eb]/55"
      >
        <motion.svg style={{ x: spriteTopX }} className="w-[115%] h-full will-change-transform">
          <use href="#ds-contour-rule" />
        </motion.svg>
      </div>

      {/* Bottom Sticky Theme-Compliant SVG Sprite Parallax Ribbon + Reading Progress */}
      <div
        aria-hidden="true"
        className="fixed bottom-0 inset-x-0 z-30 pointer-events-none h-9 overflow-hidden text-[#2563eb]/65 light:text-[#2563eb]/50"
      >
        <motion.svg style={{ x: spriteBottomX }} className="w-[115%] h-full rotate-180 will-change-transform">
          <use href="#ds-contour-rule" />
        </motion.svg>
        <motion.div
          className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#2563eb] origin-left"
          style={{ scaleX: progressScaleX }}
        />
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
