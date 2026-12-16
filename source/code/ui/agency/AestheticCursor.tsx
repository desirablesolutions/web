'use client';

import React, { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';

/**
 * SOTA Framer Motion GPU spring cursor (zero React state re-renders on mousemove,
 * sleeps completely when pointer is idle).
 */
export const AestheticCursor: React.FC = () => {
  const [enabled, setEnabled] = useState(false);
  const rawX = useMotionValue(-100);
  const rawY = useMotionValue(-100);
  const ringX = useSpring(rawX, { stiffness: 480, damping: 36, mass: 0.35 });
  const ringY = useSpring(rawY, { stiffness: 480, damping: 36, mass: 0.35 });
  const scale = useSpring(1, { stiffness: 420, damping: 28 });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!fine || reduced) return;

    setEnabled(true);
    document.documentElement.classList.add('ds-custom-cursor');

    const onMove = (e: MouseEvent) => {
      rawX.set(e.clientX);
      rawY.set(e.clientY);
    };
    const onOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      scale.set(target?.closest('a, button, [role="button"], input, select') ? 1.55 : 1);
    };
    const onDown = () => scale.set(0.82);
    const onUp = () => scale.set(1);

    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('mouseover', onOver, { passive: true });
    window.addEventListener('mousedown', onDown, { passive: true });
    window.addEventListener('mouseup', onUp, { passive: true });

    return () => {
      document.documentElement.classList.remove('ds-custom-cursor');
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseover', onOver);
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('mouseup', onUp);
    };
  }, [rawX, rawY, scale]);

  if (!enabled) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[9999] hidden md:block" aria-hidden="true">
      <motion.div
        style={{ x: rawX, y: rawY, translateX: '-50%', translateY: '-50%' }}
        className="fixed top-0 left-0 w-1.5 h-1.5 rounded-full bg-[#2563eb] will-change-transform"
      />
      <motion.div
        style={{ x: ringX, y: ringY, scale, translateX: '-50%', translateY: '-50%' }}
        className="fixed top-0 left-0 w-8 h-8 rounded-full border border-white/65 light:border-zinc-900/65 will-change-transform"
      />
    </div>
  );
};
