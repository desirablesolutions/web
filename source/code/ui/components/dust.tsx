import React, { useEffect, useRef } from 'react';
import { Application, Container, Sprite, Texture } from 'pixi.js';
import { useScrollStore } from '@/stores/scroll';

interface Particle {
  sprite: Sprite;
  vy: number;
  vx: number;
  depth: number;
  baseAlpha: number;
  phase: number;
}

/** Generate one soft radial dot; every particle shares it and tints per sprite. */
const makeDotTexture = (): Texture => {
  const size = 32;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.35, 'rgba(255,255,255,0.85)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }
  return Texture.from(canvas);
};

/**
 * Ambient space dust + shooting stars.
 *
 * PERFORMANCE
 * -----------
 * The previous implementation called `Graphics.circle()` + `Graphics.fill()` for
 * all 2200 particles on EVERY frame, forcing Pixi to re-tessellate 2200 circles
 * per frame and issue thousands of draw commands. That alone pinned the main
 * thread and destroyed frame rate.
 *
 * Now every particle is a Sprite sharing a single texture inside a flat
 * Container, so Pixi batches them into a handful of draw calls and moves them
 * on the GPU. Count scales with viewport area and is hard-capped, and the
 * whole overlay suspends when the tab is hidden.
 */
export const PixiDustOverlay: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = containerRef.current;
    if (!host) return;

    const conn = (navigator as any).connection;
    if (conn?.saveData || conn?.effectiveType === 'slow-2g' || conn?.effectiveType === '2g') {
      return;
    }

    let disposed = false;
    let app: Application | null = null;
    // Held in a mutable cell so the effect cleanup can detach the listener that
    // is registered asynchronously once Pixi has finished initialising.
    const onVisibilityRef: { current: (() => void) | null } = { current: null };

    const init = async () => {
      const instance = new Application();
      try {
        await instance.init({
          resizeTo: window,
          backgroundAlpha: 0,
          antialias: false,
          preference: 'webgl',
          resolution: Math.min(window.devicePixelRatio || 1, 1.5),
          autoDensity: true,
        });
      } catch {
        // No GPU / context creation failed: skip dust rather than throw.
        return;
      }

      if (disposed) {
        instance.destroy(true, { children: true });
        return;
      }

      app = instance;
      host.appendChild(instance.canvas);

      const dust = new Container();
      const meteors = new Container();
      instance.stage.addChild(dust, meteors);

      const texture = makeDotTexture();
      const colors = [0x38bdf8, 0x818cf8, 0xf59e0b, 0xffffff, 0xc084fc, 0x34d399];

      // Density scales with viewport area, hard-capped for large displays.
      const area = window.innerWidth * window.innerHeight;
      const count = Math.min(520, Math.max(180, Math.round(area / 3600)));

      const particles: Particle[] = new Array(count);
      for (let i = 0; i < count; i++) {
        const depth = Math.random() * 0.85 + 0.15;
        const sprite = new Sprite(texture);
        sprite.anchor.set(0.5);
        const size = (2 + Math.random() * 5) * depth;
        sprite.width = size;
        sprite.height = size;
        sprite.x = Math.random() * window.innerWidth;
        sprite.y = Math.random() * window.innerHeight;
        sprite.tint = colors[(Math.random() * colors.length) | 0];
        dust.addChild(sprite);
        particles[i] = {
          sprite,
          vy: (Math.random() * 0.25 + 0.05) * depth,
          vx: (Math.random() - 0.5) * 0.1 * depth,
          depth,
          baseAlpha: Math.random() * 0.5 + 0.28,
          phase: Math.random() * Math.PI * 2,
        };
      }

      let lastScrollY = 0;
      let meteorCooldown = 0;

      instance.ticker.add((ticker) => {
        const w = window.innerWidth;
        const h = window.innerHeight;
        const t = ticker.lastTime * 0.001;

        const { scrollY } = useScrollStore.getState();
        const scrollDelta = (scrollY - lastScrollY) * 0.35;
        lastScrollY = scrollY;

        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          const s = p.sprite;
          s.y -= p.vy + scrollDelta * p.depth;
          s.x += p.vx;

          if (s.y < 0) s.y = h;
          else if (s.y > h) s.y = 0;
          if (s.x < 0) s.x = w;
          else if (s.x > w) s.x = 0;

          s.alpha = p.baseAlpha + Math.sin(t * 1.6 + p.phase) * 0.16;
        }

        if (--meteorCooldown <= 0) {
          meteorCooldown = 260 + Math.random() * 300;
          if (Math.random() < 0.5) {
            const m = new Sprite(texture);
            m.anchor.set(0.5);
            m.width = 120;
            m.height = 2.5;
            m.tint = 0xffffff;
            m.rotation = Math.PI / 4 + (Math.random() - 0.5) * 0.2;
            m.x = Math.random() * w * 0.8;
            m.y = Math.random() * h * 0.35;
            m.alpha = 0.9;
            meteors.addChild(m);
          }
        }

        for (let i = meteors.children.length - 1; i >= 0; i--) {
          const m = meteors.children[i] as Sprite;
          m.x += Math.cos(m.rotation) * 14;
          m.y += Math.sin(m.rotation) * 14;
          m.alpha -= 0.02;
          if (m.alpha <= 0 || m.x > w || m.y > h) {
            meteors.removeChild(m);
            m.destroy();
          }
        }
      });

      const onVisibility = () => {
        if (document.hidden) instance.ticker.stop();
        else instance.ticker.start();
      };
      onVisibilityRef.current = onVisibility;
      document.addEventListener('visibilitychange', onVisibility);
    };

    init();

    return () => {
      disposed = true;
      if (onVisibilityRef.current) {
        document.removeEventListener('visibilitychange', onVisibilityRef.current);
      }
      if (app) {
        try {
          app.destroy(true, { children: true });
        } catch {}
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden opacity-85"
      aria-hidden="true"
    />
  );
};

export default PixiDustOverlay;
