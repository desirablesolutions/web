import React, { useEffect, useRef } from 'react';
import { watermark } from '@/configs/confs';

/**
 * Monumental sacred-geometry watermark.
 *
 * PERFORMANCE NOTE
 * ----------------
 * This component animates on every frame, so it is written to be as cheap as
 * possible:
 *  - It NEVER subscribes to the scroll store, so scrolling does not re-render
 *    React. Only two cheap `style.transform` writes happen per frame, on
 *    elements that are `position: fixed` and therefore their own layer.
 *  - The loop is suspended entirely while the tab is hidden.
 *
 * CENTERING NOTE
 * --------------
 * The container is centered purely in CSS (`left-1/2 top-1/2` combined with
 * Tailwind's `-translate-x-1/2 -translate-y-1/2`, which emit the independent
 * `translate` property). This component must NOT write `style.transform` on
 * that container: `translate` and `transform` COMPOSE, so doing so would apply
 * the -50% offset twice and push the mark off-centre. Only the inner ring and
 * mark are animated here.
 */
export const ParallaxTriquetraWatermark: React.FC = () => {
  const ringRef = useRef<HTMLDivElement>(null);
  const markRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let animFrame = 0;
    let currentRotation = 0;
    let time = 0;
    let running = true;

    const updateCosmicMotion = () => {
      if (!running) return;
      time += 1;
      currentRotation += watermark.animation.rotationSpeed;

      // Gentle cosmic breathing pulse (subtle expand/contract)
      const pulseScale =
        1 +
        Math.sin(time * watermark.animation.pulseSpeed) *
          watermark.animation.pulseAmplitude;

      if (ringRef.current) {
        ringRef.current.style.transform = `rotate(${(currentRotation * 0.5).toFixed(2)}deg)`;
      }

      if (markRef.current) {
        markRef.current.style.transform = `scale(${pulseScale.toFixed(4)})`;
      }

      animFrame = requestAnimationFrame(updateCosmicMotion);
    };

    const suspend = () => {
      running = false;
      cancelAnimationFrame(animFrame);
    };

    animFrame = requestAnimationFrame(updateCosmicMotion);
    document.addEventListener('visibilitychange', suspend);
    return () => {
      running = false;
      cancelAnimationFrame(animFrame);
      document.removeEventListener('visibilitychange', suspend);
    };
  }, []);

  return (
    <div className={watermark.styles.container} aria-hidden="true">
      {/* Outer Volumetric Halo & Lens Glow */}
      <div className={`${watermark.sizes.halo} ${watermark.styles.halo}`} />

      {/* Rotating Concentric Sacred Geometry Celestial Ring */}
      <div ref={ringRef} className={`${watermark.sizes.ring} ${watermark.styles.ring}`}>
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-cyan-400/40 shadow-[0_0_12px_#38bdf8]" />
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-amber-400/40 shadow-[0_0_12px_#fbbf24]" />
        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-indigo-400/40 shadow-[0_0_12px_#818cf8]" />
        <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-rose-400/40 shadow-[0_0_12px_#f43f5e]" />
      </div>

      {/* Monumental Illuminated Sacred Geometry Triquetra Mark with Cosmic Pulse */}
      <div
        ref={markRef}
        className={`${watermark.sizes.mark} ${watermark.styles.mark} will-change-transform`}
      >
        <img
          src={watermark.assetSrc}
          alt={watermark.altText}
          className={watermark.styles.markFilter}
          decoding="async"
        />
      </div>
    </div>
  );
};

export default ParallaxTriquetraWatermark;
