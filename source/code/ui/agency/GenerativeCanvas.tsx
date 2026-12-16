import React, { useEffect, useRef } from 'react';

interface GenerativeCanvasProps {
  shader: string;
  palette?: string[];
  className?: string;
}

export const GenerativeCanvas: React.FC<GenerativeCanvasProps> = ({
  shader,
  palette = ['#2a45ff', '#ffc21a', '#16c7a8'],
  className = 'w-full h-48',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let raf = 0;
    let t = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const draw = () => {
      const w = canvas.clientWidth || 320;
      const h = canvas.clientHeight || 192;
      const [c0, c1, c2] = [
        palette[0] || '#2a45ff',
        palette[1] || '#ffc21a',
        palette[2] || '#16c7a8',
      ];

      ctx.fillStyle = '#0a0f33';
      ctx.fillRect(0, 0, w, h);

      if (shader === 'orbs') {
        for (let i = 0; i < 4; i++) {
          const x = w * (0.2 + 0.22 * i) + Math.sin(t * 0.8 + i * 1.4) * 24;
          const y = h * 0.5 + Math.cos(t * 0.7 + i * 1.7) * 22;
          const r = 48 + i * 14;
          const g = ctx.createRadialGradient(x, y, 4, x, y, r);
          g.addColorStop(0, i % 2 === 0 ? c0 : c1);
          g.addColorStop(1, 'transparent');
          ctx.globalAlpha = 0.7;
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      } else if (shader === 'dots') {
        const cols = 8;
        const rows = 5;
        const gx = w / (cols + 1);
        const gy = h / (rows + 1);
        for (let r = 1; r <= rows; r++) {
          for (let c = 1; c <= cols; c++) {
            const pulse = 0.5 + 0.5 * Math.sin(t * 2 + r * 0.7 + c * 0.5);
            ctx.fillStyle = (r + c) % 3 === 0 ? c0 : (r + c) % 2 === 0 ? c1 : c2;
            ctx.globalAlpha = 0.35 + pulse * 0.65;
            ctx.beginPath();
            ctx.arc(c * gx, r * gy, 4 + pulse * 7, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.globalAlpha = 1;
      } else if (shader === 'waves') {
        const colors = [c0, c1, c2];
        for (let l = 0; l < 5; l++) {
          ctx.strokeStyle = colors[l % 3];
          ctx.lineWidth = 2.5;
          ctx.globalAlpha = 0.75;
          ctx.beginPath();
          for (let x = 0; x <= w; x += 6) {
            const y = h * (0.28 + l * 0.12) + Math.sin(x * 0.025 + t * 1.4 + l) * 14;
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      } else if (shader === 'pixel') {
        const size = 22;
        const cols = Math.ceil(w / size);
        const rows = Math.ceil(h / size);
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const v = Math.sin(t * 1.6 + r * 0.9 + c * 0.7);
            ctx.fillStyle = v > 0.3 ? c0 : v < -0.3 ? c1 : c2;
            ctx.globalAlpha = 0.18 + Math.abs(v) * 0.55;
            ctx.fillRect(c * size + 2, r * size + 2, size - 4, size - 4);
          }
        }
        ctx.globalAlpha = 1;
      } else if (shader === 'grid') {
        ctx.strokeStyle = c0;
        ctx.lineWidth = 1;
        for (let x = 0; x < w; x += 28) {
          ctx.globalAlpha = 0.25;
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, h);
          ctx.stroke();
        }
        for (let y = 0; y < h; y += 28) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(w, y);
          ctx.stroke();
        }
        ctx.globalAlpha = 0.9;
        ctx.fillStyle = c1;
        ctx.beginPath();
        ctx.arc(w * 0.5 + Math.cos(t) * 44, h * 0.5 + Math.sin(t * 1.3) * 24, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      } else {
        // rings
        for (let i = 1; i <= 5; i++) {
          ctx.strokeStyle = i % 2 === 0 ? c1 : c2;
          ctx.lineWidth = 2;
          ctx.globalAlpha = 0.7;
          ctx.beginPath();
          ctx.arc(w * 0.5, h * 0.5, i * 18 + Math.sin(t * 1.5 + i) * 5, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }

      if (!prefersReduced) {
        t += 0.02;
        raf = requestAnimationFrame(draw);
      }
    };

    draw();
    return () => {
      window.removeEventListener('resize', resize);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [shader, palette]);

  return <canvas ref={canvasRef} className={className} aria-hidden="true" />;
};
