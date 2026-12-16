import React, { useEffect, useRef } from 'react';
import { useScrollStore } from '@/stores/scroll';
import { useTelemetryStore } from '@/stores/telemetry';

interface LiquidGlassProviderProps {
  children?: React.ReactNode;
}

export const LiquidGlassProvider: React.FC<LiquidGlassProviderProps> = ({ children }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let animFrame: number;

    const onPointerMove = (e: MouseEvent) => {
      const root = document.documentElement;
      root.style.setProperty('--mouse-x', `${e.clientX}px`);
      root.style.setProperty('--mouse-y', `${e.clientY}px`);
    };
    window.addEventListener('mousemove', onPointerMove);

    let lastAbsVel = -1;
    let lastWarmth = -1;

    const updateThemeVariables = () => {
      const { scrollVelocity } = useScrollStore.getState();
      const { telemetry } = useTelemetryStore.getState();

      const absVel = Math.min(Math.abs(scrollVelocity), 80);
      const warmth = Math.min(telemetry.amountRaised / telemetry.goalAmount, 1.0);

      const velDiff = Math.abs(absVel - lastAbsVel);
      const warmthDiff = Math.abs(warmth - lastWarmth);

      // Only write to DOM CSS variables when changes exceed threshold or settling to 0
      if (velDiff > 0.2 || warmthDiff > 0.005 || (lastAbsVel > 0 && absVel === 0)) {
        lastAbsVel = absVel;
        lastWarmth = warmth;

        const refractionStr = (1.0 + absVel * 0.025).toFixed(3);
        const blurPx = (18 + absVel * 0.25).toFixed(1);

        const root = document.documentElement;
        root.style.setProperty('--refraction-str', refractionStr);
        root.style.setProperty('--glass-blur', `${blurPx}px`);
        root.style.setProperty('--donation-warmth', warmth.toFixed(3));
        
        const r = Math.round(15 + warmth * 35);
        const g = Math.round(23 + warmth * 15);
        const b = Math.round(42 - warmth * 18);
        root.style.setProperty('--glass-tint', `rgba(${r}, ${g}, ${b}, 0.75)`);
        root.style.setProperty('--glass-highlight', `rgba(255, 255, 255, ${(0.15 + absVel * 0.005).toFixed(3)})`);
        // NOTE: the old `#fe-turb` baseFrequency write was removed. That filter
        // is not referenced by any `filter: url(#glass-distortion)` rule, so
        // mutating it each frame forced an SVG re-render for zero visual effect.
      }

      animFrame = requestAnimationFrame(updateThemeVariables);
    };

    const suspend = () => { cancelAnimationFrame(animFrame); };

    animFrame = requestAnimationFrame(updateThemeVariables);
    document.addEventListener('visibilitychange', suspend);
    return () => {
      cancelAnimationFrame(animFrame);
      window.removeEventListener('mousemove', onPointerMove);
      document.removeEventListener('visibilitychange', suspend);
    };
  }, []);

  if (!children) {
    return (
      <div
        className="pointer-events-none fixed inset-0 z-[1] opacity-35 mix-blend-overlay transition-opacity duration-300"
        aria-hidden="true"
        style={{
          background:
            'radial-gradient(circle at 50% 25%, rgba(56, 189, 248, 0.28) 0%, rgba(129, 140, 248, 0.12) 40%, transparent 75%)',
        }}
      />
    );
  }

  return (
    <div
      ref={containerRef}
      className="relative min-h-screen text-slate-900 dark:text-slate-100 selection:bg-cyan-500/30 selection:text-cyan-200 overflow-x-clip"
    >
      {/* Universal specular highlight / chromatic lens flare layer */}
      <div 
        className="pointer-events-none fixed inset-0 z-[1] opacity-35 mix-blend-overlay transition-opacity duration-300"
        style={{
          background: 'radial-gradient(circle at 50% 25%, rgba(56, 189, 248, 0.28) 0%, rgba(129, 140, 248, 0.12) 40%, transparent 75%)',
        }}
      />
      {children}
    </div>
  );
};

export default LiquidGlassProvider;
