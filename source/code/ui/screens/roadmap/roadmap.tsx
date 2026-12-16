import React, { useEffect, useRef, useState } from 'react';
import { confSurface, resolveContentSource } from '@/configs/surface';
import { composeViewStyles, globalStyles } from '@/configs/styles';
import { asset } from '@/utils/assets';
import { ShareDropdown } from '@/ui/components/share-dropdown';
import { Pause, Play, RotateCcw, Sliders } from 'lucide-react';

interface RoadmapMilestone {
  id: string;
  phase: string;
  status: string;
  agent: string;
  title: string;
  target: string;
  progress: number;
  summary: string;
}

interface RoadmapDataset {
  simulationDefaults: {
    fiberCount: number;
    twistP: number;
    twistQ: number;
    speed: number;
    convergence: number;
    loomRadius: number;
  };
  milestones: RoadmapMilestone[];
}

interface RoadmapConf {
  badge: string;
  titleLead: string;
  titleAccent: string;
  subtitle: string;
}

const viewConf = confSurface.resolveView<RoadmapConf>('roadmap');
const data = resolveContentSource<RoadmapDataset>('roadmap');

const MEME_SIGNALS = ['MEME', 'SIGNAL', 'IDEA', 'PROTOCOL', 'COMMONS', 'FUTURE'];

/**
 * Advanced 3D Wireframe Hopf Fibration & Triquetra Loom Canvas Simulation.
 * Projects a 3D geodesic manifold cage, stereographic S³→S² Hopf fibers with
 * travelling meme-to-future signal packets, a dual-rib 3D Triquetra weaving
 * shuttle, and subtle CAD telemetry overlays with interactive pointer tilt.
 */
const HopfTriquetraLoom: React.FC<{
  fiberCount: number;
  twistP: number;
  twistQ: number;
  speed: number;
  convergence: number;
  loomRadius: number;
  playing: boolean;
}> = ({ fiberCount, twistP, twistQ, speed, convergence, loomRadius, playing }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const tiltRef = useRef({ rx: 0.42, ry: 0.0, targetRx: 0.42, targetRy: 0.0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let phase = 0;

    const project3D = (x: number, y: number, z: number, cx: number, cy: number, fov: number) => {
      const { rx, ry } = tiltRef.current;
      // Rotate Y
      const cosY = Math.cos(ry);
      const sinY = Math.sin(ry);
      const x1 = x * cosY - z * sinY;
      const z1 = x * sinY + z * cosY;
      // Rotate X
      const cosX = Math.cos(rx);
      const sinX = Math.sin(rx);
      const y2 = y * cosX - z1 * sinX;
      const z2 = y * sinX + z1 * cosX;

      const scale = fov / Math.max(120, fov - z2);
      return {
        sx: cx + x1 * scale,
        sy: cy + y2 * scale,
        z: z2,
        scale,
      };
    };

    const render = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth || 720;
      const h = canvas.clientHeight || 440;
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }

      // Smooth pointer tilt interpolation
      tiltRef.current.rx += (tiltRef.current.targetRx - tiltRef.current.rx) * 0.08;
      tiltRef.current.ry += (tiltRef.current.targetRy - tiltRef.current.ry) * 0.08;

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      const cx = w / 2;
      const cy = h / 2;
      const R = Math.min(w, h) * 0.34 * (loomRadius / 132);
      const rMinor = R * (0.46 - convergence * 0.2);
      const fov = Math.max(420, R * 3.8);

      // 1. Subtle blueprint CAD coordinate grid
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.06)';
      ctx.lineWidth = 1;
      const gridStep = 36;
      for (let gx = cx % gridStep; gx < w; gx += gridStep) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, h);
        ctx.stroke();
      }
      for (let gy = cy % gridStep; gy < h; gy += gridStep) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(w, gy);
        ctx.stroke();
      }

      // 2. 3D Wireframe Torus Manifold Cage (meridians + parallels)
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
      ctx.lineWidth = 0.75;
      const cageRings = 16;
      const cageSegs = 40;
      for (let i = 0; i < cageRings; i++) {
        const u = (i / cageRings) * Math.PI * 2 + phase * 0.25;
        ctx.beginPath();
        for (let j = 0; j <= cageSegs; j++) {
          const v = (j / cageSegs) * Math.PI * 2;
          const x = (R + rMinor * Math.cos(v)) * Math.cos(u);
          const y = (R + rMinor * Math.cos(v)) * Math.sin(u);
          const z = rMinor * Math.sin(v);
          const p = project3D(x, y, z, cx, cy, fov);
          if (j === 0) ctx.moveTo(p.sx, p.sy);
          else ctx.lineTo(p.sx, p.sy);
        }
        ctx.stroke();
      }

      // 3. Hopf Fibration Wireframe Threads + Travelling Meme→Future Signal Packets
      for (let f = 0; f < fiberCount; f++) {
        const u = (f / fiberCount) * Math.PI * 2;
        const isAccent = f % 4 === 0;
        const steps = 64;

        ctx.beginPath();
        for (let s = 0; s <= steps; s++) {
          const t = (s / steps) * Math.PI * 2;
          const theta = t * twistP + u + phase * 0.65;
          const phi = t * twistQ - phase * 0.9;
          const x = (R + rMinor * Math.cos(phi)) * Math.cos(theta);
          const y = (R + rMinor * Math.cos(phi)) * Math.sin(theta);
          const z = rMinor * Math.sin(phi);
          const p = project3D(x, y, z, cx, cy, fov);
          if (s === 0) ctx.moveTo(p.sx, p.sy);
          else ctx.lineTo(p.sx, p.sy);
        }
        ctx.strokeStyle = isAccent
          ? `rgba(56, 189, 248, ${0.32 + convergence * 0.35})`
          : `rgba(167, 139, 250, ${0.14 + convergence * 0.22})`;
        ctx.lineWidth = isAccent ? 1.2 : 0.75;
        ctx.stroke();

        // Travelling luminous meme-signal packet racing along every 2nd fiber
        if (f % 2 === 0) {
          const ptT = ((phase * 0.85 + f * 0.37) % (Math.PI * 2));
          const theta = ptT * twistP + u + phase * 0.65;
          const phi = ptT * twistQ - phase * 0.9;
          const x = (R + rMinor * Math.cos(phi)) * Math.cos(theta);
          const y = (R + rMinor * Math.cos(phi)) * Math.sin(theta);
          const z = rMinor * Math.sin(phi);
          const pt = project3D(x, y, z, cx, cy, fov);

          ctx.beginPath();
          ctx.arc(pt.sx, pt.sy, Math.max(1.5, 2.4 * pt.scale), 0, Math.PI * 2);
          ctx.fillStyle = f % 6 === 0 ? '#fbbf24' : '#38bdf8';
          ctx.fill();
        }
      }

      // 4. Dual-Rib 3D Triquetra Wireframe Loom Core (Weaving Memes -> Futures)
      const triSteps = 180;
      const triScale = R * 0.36 * (0.85 + convergence * 0.3);
      for (const rib of [-1, 1]) {
        ctx.beginPath();
        for (let i = 0; i <= triSteps; i++) {
          const t = (i / triSteps) * Math.PI * 2;
          const kx = (Math.sin(t) + 2 * Math.sin(2 * t)) * triScale;
          const ky = (Math.cos(t) - 2 * Math.cos(2 * t)) * triScale;
          const kz = -Math.sin(3 * t) * triScale * 0.65 + rib * 4.5;
          const rot = phase * 0.45;
          const rx = kx * Math.cos(rot) - ky * Math.sin(rot);
          const ry = kx * Math.sin(rot) + ky * Math.cos(rot);
          const p = project3D(rx, ry, kz, cx, cy, fov);
          if (i === 0) ctx.moveTo(p.sx, p.sy);
          else ctx.lineTo(p.sx, p.sy);
        }
        ctx.strokeStyle = rib === 1 ? '#38bdf8' : 'rgba(251, 191, 36, 0.72)';
        ctx.lineWidth = rib === 1 ? 2.1 : 1.1;
        ctx.shadowColor = rib === 1 ? '#38bdf8' : '#fbbf24';
        ctx.shadowBlur = rib === 1 ? 12 : 6;
        ctx.stroke();
      }
      ctx.shadowBlur = 0;

      // 5. Orbiting Semantic Meme-to-Future Wireframe Nodes
      ctx.font = '600 9px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      MEME_SIGNALS.forEach((label, idx) => {
        const ang = (idx / MEME_SIGNALS.length) * Math.PI * 2 + phase * 0.22;
        const ox = Math.cos(ang) * (R + rMinor * 1.18);
        const oy = Math.sin(ang) * (R + rMinor * 1.18);
        const oz = Math.sin(ang * 2 + phase) * 24;
        const p = project3D(ox, oy, oz, cx, cy, fov);

        ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(p.sx, p.sy);
        ctx.stroke();

        ctx.fillStyle = idx % 2 === 0 ? '#38bdf8' : '#fbbf24';
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, 3, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = 'rgba(226, 232, 240, 0.85)';
        ctx.fillText(label, p.sx, p.sy - 8);
      });

      // 6. Central Convergence Singularity Crosshair
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.75)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, 8 + convergence * 5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(cx, cy, 3.2, 0, Math.PI * 2);
      ctx.fill();

      // 7. CAD Telemetry Corner HUD
      ctx.fillStyle = 'rgba(56, 189, 248, 0.75)';
      ctx.textAlign = 'left';
      ctx.fillText(`S3->S2 WIREFRAME LOOM // FIBERS:${fiberCount} // LINK:${twistP}:${twistQ}`, 14, 22);
      ctx.fillStyle = 'rgba(251, 191, 36, 0.8)';
      ctx.textAlign = 'right';
      ctx.fillText(`MEME->FUTURE CONVERGENCE: ${Math.round(convergence * 100)}%`, w - 14, h - 14);

      ctx.restore();

      if (playing) {
        phase += 0.014 * speed;
        rafId = requestAnimationFrame(render);
      }
    };

    render();
    return () => cancelAnimationFrame(rafId);
  }, [fiberCount, twistP, twistQ, speed, convergence, loomRadius, playing]);

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
    const ny = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
    tiltRef.current.targetRy = nx * 1.1;
    tiltRef.current.targetRx = 0.42 + ny * 0.9;
  };

  return (
    <canvas
      ref={canvasRef}
      onPointerMove={handlePointerMove}
      className="w-full h-[360px] sm:h-[440px] rounded-2xl bg-black border border-cyan-500/35 cursor-crosshair"
      aria-label="Interactive 3D Wireframe Hopf Fibration and Triquetra Loom weaving memes into futures"
    />
  );
};

export const RoadmapView: React.FC = () => {
  const content = viewConf.props;
  const vStyle = composeViewStyles('roadmap', { outer: 'relative w-full', inner: 'mx-auto' });
  const defs = data.simulationDefaults;

  const [fiberCount, setFiberCount] = useState(defs.fiberCount);
  const [twistP, setTwistP] = useState(defs.twistP);
  const [twistQ, setTwistQ] = useState(defs.twistQ);
  const [speed, setSpeed] = useState(defs.speed);
  const [convergence, setConvergence] = useState(defs.convergence);
  const [loomRadius, setLoomRadius] = useState(defs.loomRadius);
  const [playing, setPlaying] = useState(true);

  const reset = () => {
    setFiberCount(defs.fiberCount);
    setTwistP(defs.twistP);
    setTwistQ(defs.twistQ);
    setSpeed(defs.speed);
    setConvergence(defs.convergence);
    setLoomRadius(defs.loomRadius);
    setPlaying(true);
  };

  return (
    <div className={vStyle.outer}>
      <div className={vStyle.inner}>
        <header className="pt-5 sm:pt-8 pb-8 border-b border-slate-800/80 mb-8 text-center">
          <div className={`${globalStyles.badgePill} mb-5`}>
            <img src={asset('logo')} alt="" className="w-3.5 h-3.5 object-contain" />
            <span>{content.badge}</span>
          </div>
          <h1 className={globalStyles.displayH1}>
            {content.titleLead}{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-purple-300 to-amber-300">
              {content.titleAccent}
            </span>
          </h1>
          <p className={`mt-4 ${globalStyles.proseLead} max-w-3xl mx-auto`}>{content.subtitle}</p>
          <div className="mt-5 flex justify-center">
            <ShareDropdown title="LOGOS-OS Sovereign Roadmap // Hopf Fibration Loom" text={content.subtitle} path="/roadmap" label="Share Roadmap" />
          </div>
        </header>

        {/* Interactive Hopf Fibration + Triquetra Loom Simulation */}
        <section className="p-5 sm:p-7 rounded-3xl surface border border-cyan-500/35 mb-10 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-cyan-300">
              <Sliders className="w-4 h-4" />
              <span>Hopf Fibration · Triquetra Convergence Loom</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPlaying((p) => !p)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-cyan-400 text-slate-950 font-mono text-xs font-bold cursor-pointer"
              >
                {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{playing ? 'Pause' : 'Play'}</span>
              </button>
              <button
                type="button"
                onClick={reset}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-slate-700 hover:border-cyan-400 text-slate-300 font-mono text-xs cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>
          </div>

          <HopfTriquetraLoom
            fiberCount={fiberCount}
            twistP={twistP}
            twistQ={twistQ}
            speed={speed}
            convergence={convergence}
            loomRadius={loomRadius}
            playing={playing}
          />

          {/* Configurable Dials */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 font-mono text-xs">
            <label className="p-3.5 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-1.5">
              <div className="flex justify-between">
                <span className="text-slate-400">Agent Fibers</span>
                <span className="text-cyan-300 font-bold">{fiberCount}</span>
              </div>
              <input type="range" min={6} max={48} value={fiberCount} onChange={(e) => setFiberCount(Number(e.target.value))} className="w-full accent-cyan-400" />
            </label>
            <label className="p-3.5 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-1.5">
              <div className="flex justify-between">
                <span className="text-slate-400">Convergence Tension</span>
                <span className="text-amber-300 font-bold">{Math.round(convergence * 100)}%</span>
              </div>
              <input type="range" min={0.1} max={1} step={0.02} value={convergence} onChange={(e) => setConvergence(Number(e.target.value))} className="w-full accent-amber-400" />
            </label>
            <label className="p-3.5 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-1.5">
              <div className="flex justify-between">
                <span className="text-slate-400">Orbital Speed</span>
                <span className="text-emerald-300 font-bold">{speed.toFixed(2)}×</span>
              </div>
              <input type="range" min={0.1} max={2.5} step={0.05} value={speed} onChange={(e) => setSpeed(Number(e.target.value))} className="w-full accent-emerald-400" />
            </label>
            <label className="p-3.5 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-1.5">
              <div className="flex justify-between">
                <span className="text-slate-400">Hopf Twist (p)</span>
                <span className="text-purple-300 font-bold">{twistP}</span>
              </div>
              <input type="range" min={1} max={7} value={twistP} onChange={(e) => setTwistP(Number(e.target.value))} className="w-full accent-purple-400" />
            </label>
            <label className="p-3.5 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-1.5">
              <div className="flex justify-between">
                <span className="text-slate-400">Linking Number (q)</span>
                <span className="text-rose-300 font-bold">{twistQ}</span>
              </div>
              <input type="range" min={1} max={7} value={twistQ} onChange={(e) => setTwistQ(Number(e.target.value))} className="w-full accent-rose-400" />
            </label>
            <label className="p-3.5 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-1.5">
              <div className="flex justify-between">
                <span className="text-slate-400">Loom Radius</span>
                <span className="text-cyan-300 font-bold">{loomRadius}px</span>
              </div>
              <input type="range" min={80} max={180} value={loomRadius} onChange={(e) => setLoomRadius(Number(e.target.value))} className="w-full accent-cyan-400" />
            </label>
          </div>
        </section>

        {/* Multi-Agent Convergence Milestones */}
        <section className="space-y-4">
          <h2 className="font-['Cinzel',serif] text-2xl font-bold text-slate-100">
            Multi-Agent Convergence Phases
          </h2>
          <div className="space-y-4">
            {data.milestones.map((m) => (
              <article key={m.id} className="p-6 rounded-3xl surface border border-slate-800 hover:border-cyan-400/50 transition-all">
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-widest mb-2">
                  <span className="text-cyan-300 font-bold">{m.phase} · {m.agent}</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-slate-900 border border-slate-700 text-amber-300">
                    {m.status} · {m.target}
                  </span>
                </div>
                <h3 className="font-['Cinzel',serif] text-xl font-bold text-slate-100">{m.title}</h3>
                <p className="mt-2 text-sm text-slate-300 leading-relaxed">{m.summary}</p>
                <div className="mt-4 flex items-center gap-3">
                  <div className="flex-1 h-2 rounded-full bg-slate-900 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-emerald-400 to-amber-300"
                      style={{ width: `${m.progress}%` }}
                    />
                  </div>
                  <span className="font-mono text-xs font-bold text-cyan-300">{m.progress}%</span>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

export default RoadmapView;
