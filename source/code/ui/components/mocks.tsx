import React, { useEffect, useState } from 'react';
import {
  Activity,
  Brain,
  CheckCircle2,
  Circle,
  Cpu,
  HeartPulse,
  Landmark,
  Leaf,
  Network,
  Scale,
  ShieldCheck,
  TrendingUp,
  Vote,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { confSurface } from '@/configs/surface';
import { resolveItems } from '@/libs/conf';

const rawHeroWidgets = resolveItems<HeroWidgetData>(confSurface.getIR('mocks'));

export interface HeroWidgetTask {
  done: boolean;
  text: string;
}

export interface HeroWidgetVoteOption {
  label: string;
  pct: number;
  color: string;
}

export interface HeroWidgetDagNode {
  id: string;
  x: number;
  y: number;
  color: string;
}

export interface HeroWidgetMetric {
  label: string;
  value: string;
}

export interface HeroWidgetData {
  id: string;
  domain: string;
  title: string;
  subtitle: string;
  badge: string;
  badgeTone: 'emerald' | 'pink' | 'cyan' | 'amber' | 'purple' | 'rose';
  pos: string;
  float: 'animate-cosmic-float-1' | 'animate-cosmic-float-2' | 'animate-cosmic-float-3';
  delay: string;
  rx: number;
  ry: number;
  large?: boolean;
  widthClass?: string;
  graphType: 'vote-bars' | 'sparkline' | 'dual-spark' | 'dag' | 'bars' | 'radial' | 'progress';
  voteOptions?: HeroWidgetVoteOption[];
  sparkPoints?: number[];
  secondaryPoints?: number[];
  sparkStroke?: string;
  secondaryStroke?: string;
  sparkFill?: string;
  dagNodes?: HeroWidgetDagNode[];
  barValues?: number[];
  barLabels?: string[];
  radialPct?: number;
  metrics?: HeroWidgetMetric[];
  tasks: HeroWidgetTask[];
  footer?: string;
}

export interface HeroFloatingWidgetsProps {
  isAudioActive: boolean;
  onAudioToggle: () => void;
  widgets?: HeroWidgetData[];
}

const GLASS =
  'rounded-2xl surface border border-cyan-500/30 backdrop-blur-xl shadow-[0_16px_42px_rgba(0,0,0,0.65)] text-slate-200 font-mono';

const BADGE_TONES: Record<HeroWidgetData['badgeTone'], string> = {
  emerald: 'bg-emerald-950/90 border-emerald-500/40 text-emerald-300',
  pink: 'bg-pink-950/90 border-pink-500/40 text-pink-300',
  cyan: 'bg-cyan-950/90 border-cyan-500/40 text-cyan-300',
  amber: 'bg-amber-950/90 border-amber-500/40 text-amber-300',
  purple: 'bg-purple-950/90 border-purple-500/40 text-purple-300',
  rose: 'bg-rose-950/90 border-rose-500/40 text-rose-300',
};

const DOMAIN_ICONS: Record<string, React.ReactNode> = {
  'voting-governance': <Vote className="w-3.5 h-3.5 text-emerald-400 shrink-0" />,
  'mental-health-sanctuary': <HeartPulse className="w-3.5 h-3.5 text-pink-400 shrink-0" />,
  'economic-commons-ledger': <TrendingUp className="w-3.5 h-3.5 text-cyan-400 shrink-0" />,
  'epistemic-provenance-dag': <Scale className="w-3.5 h-3.5 text-amber-400 shrink-0" />,
  'civic-crisis-dispatch': <Network className="w-3.5 h-3.5 text-purple-400 shrink-0" />,
  'participatory-budget-ring': <Landmark className="w-3.5 h-3.5 text-emerald-400 shrink-0" />,
  'clinical-solidarity-covenant': <Activity className="w-3.5 h-3.5 text-rose-400 shrink-0" />,
  'bioregional-ecology-sensor': <Leaf className="w-3.5 h-3.5 text-emerald-400 shrink-0" />,
  'teleomata-personal-goals': <Brain className="w-3.5 h-3.5 text-cyan-400 shrink-0" />,
  'federated-swarm-node': <Cpu className="w-3.5 h-3.5 text-amber-400 shrink-0" />,
};

export const AudioBars: React.FC<{ active: boolean }> = ({ active }) => {
  const [bars, setBars] = useState([35, 65, 42, 78, 50]);
  useEffect(() => {
    if (!active) return;
    const t = setInterval(() => {
      setBars([0, 1, 2, 3, 4].map(() => Math.floor(25 + Math.random() * 70)));
    }, 180);
    return () => clearInterval(t);
  }, [active]);
  return (
    <div className="flex items-end gap-0.5 h-4 px-1">
      {bars.map((h, i) => (
        <span
          key={i}
          className="w-1 rounded-full bg-amber-400 transition-[height] duration-150"
          style={{ height: `${active ? h : 24}%` }}
        />
      ))}
    </div>
  );
};

export const SparkGraph: React.FC<{
  points: number[];
  secondaryPoints?: number[];
  stroke?: string;
  secondaryStroke?: string;
  fill?: string;
}> = ({ points, secondaryPoints, stroke = '#38bdf8', secondaryStroke = '#fbbf24', fill }) => {
  const max = Math.max(...points, ...(secondaryPoints || [1]));
  const min = Math.min(...points, ...(secondaryPoints || [0]));
  const range = Math.max(1, max - min);
  const toCoords = (pts: number[]) =>
    pts.map((p, i) => ({
      x: (i / Math.max(1, pts.length - 1)) * 100,
      y: 92 - ((p - min) / range) * 78,
    }));

  const primaryCoords = toCoords(points);
  const d = primaryCoords.map((pt, i) => `${i === 0 ? 'M' : 'L'}${pt.x.toFixed(1)},${pt.y.toFixed(1)}`).join(' ');
  const areaD = `${d} L100,98 L0,98 Z`;

  const secD = secondaryPoints
    ? toCoords(secondaryPoints)
        .map((pt, i) => `${i === 0 ? 'M' : 'L'}${pt.x.toFixed(1)},${pt.y.toFixed(1)}`)
        .join(' ')
    : null;

  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="w-full h-11 rounded-lg bg-slate-900/70 p-1" aria-hidden="true">
      {fill && <path d={areaD} fill={fill} />}
      {secD && (
        <path
          d={secD}
          fill="none"
          stroke={secondaryStroke}
          strokeWidth="2"
          strokeDasharray="3 2"
          vectorEffect="non-scaling-stroke"
        />
      )}
      <path d={d} fill="none" stroke={stroke} strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
    </svg>
  );
};

export const DagGraph: React.FC<{ nodes: HeroWidgetDagNode[] }> = ({ nodes }) => {
  if (nodes.length < 4) return null;
  const [n0, n1, n2, n3] = nodes;
  return (
    <svg viewBox="0 0 100 54" className="w-full h-12 rounded-lg bg-slate-900/70 px-1" aria-hidden="true">
      <line x1={n0.x} y1={n0.y * 0.54} x2={n1.x} y2={n1.y * 0.54} stroke="#38bdf8" strokeWidth="1.2" strokeOpacity="0.6" />
      <line x1={n0.x} y1={n0.y * 0.54} x2={n2.x} y2={n2.y * 0.54} stroke="#fbbf24" strokeWidth="1.2" strokeOpacity="0.6" />
      <line x1={n1.x} y1={n1.y * 0.54} x2={n3.x} y2={n3.y * 0.54} stroke="#34d399" strokeWidth="1.4" strokeOpacity="0.8" />
      <line x1={n2.x} y1={n2.y * 0.54} x2={n3.x} y2={n3.y * 0.54} stroke="#34d399" strokeWidth="1.4" strokeOpacity="0.8" />
      {nodes.map((n) => (
        <g key={n.id} transform={`translate(${n.x},${n.y * 0.54})`}>
          <circle r="4.2" fill={n.color} />
          <text
            y="-6"
            textAnchor="middle"
            fill="#cbd5e1"
            fontSize="6.5"
            fontFamily="monospace"
          >
            {n.id}
          </text>
        </g>
      ))}
    </svg>
  );
};

export const BarGraph: React.FC<{ values: number[]; labels?: string[] }> = ({ values, labels = [] }) => (
  <div className="flex items-end justify-between gap-1.5 h-12 px-2 py-1.5 rounded-lg bg-slate-900/70">
    {values.map((v, idx) => (
      <div key={idx} className="flex flex-col items-center flex-1 h-full justify-end gap-0.5">
        <div className="w-full bg-slate-800 rounded-xs h-7 flex items-end overflow-hidden">
          <div
            className="w-full bg-gradient-to-t from-cyan-500 to-purple-400 rounded-xs"
            style={{ height: `${v}%` }}
          />
        </div>
        {labels[idx] && <span className="text-[7px] text-slate-400 leading-none">{labels[idx]}</span>}
      </div>
    ))}
  </div>
);

export const RadialGraph: React.FC<{ pct: number; metrics?: HeroWidgetMetric[] }> = ({ pct, metrics }) => {
  const radius = 16;
  const circ = 2 * Math.PI * radius;
  const offset = circ - (pct / 100) * circ;
  return (
    <div className="flex items-center gap-2.5 p-1.5 rounded-lg bg-slate-900/70">
      <div className="relative w-11 h-11 shrink-0 flex items-center justify-center">
        <svg viewBox="0 0 40 40" className="w-full h-full -rotate-90">
          <circle cx="20" cy="20" r={radius} stroke="#1e293b" strokeWidth="4" fill="none" />
          <circle
            cx="20"
            cy="20"
            r={radius}
            stroke="#34d399"
            strokeWidth="4"
            strokeDasharray={circ}
            strokeDashoffset={offset}
            strokeLinecap="round"
            fill="none"
          />
        </svg>
        <span className="absolute text-[9px] font-bold text-emerald-300">{pct}%</span>
      </div>
      {metrics && metrics.length > 0 ? (
        <div className="grid grid-cols-2 gap-x-2 gap-y-1 flex-1 text-[8.5px]">
          {metrics.map((m) => (
            <div key={m.label} className="flex items-center justify-between gap-1">
              <span className="text-slate-400 truncate">{m.label}</span>
              <span className="text-slate-100 font-bold">{m.value}</span>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-[9px] text-slate-300 leading-tight">
          Autonomous Teleological Loop Verified
        </div>
      )}
    </div>
  );
};

export const HeroFloatingWidgets: React.FC<HeroFloatingWidgetsProps> = ({
  isAudioActive,
  onAudioToggle,
  widgets = rawHeroWidgets as HeroWidgetData[],
}) => {
  return (
    <div
      className="pointer-events-none absolute inset-0 z-10 hidden xl:block overflow-hidden max-w-[114rem] mx-auto"
      aria-hidden="false"
    >
      {/* Interactive Ambient Audio / Synth Pill */}
      <div className="hero-widget pointer-events-auto absolute top-[2%] left-[22%]">
        <div className="animate-cosmic-float-1" style={{ animationDelay: '-0.8s' }}>
          <div
            className="hero-widget-card"
            style={{ ['--rx' as string]: '-12deg', ['--ry' as string]: '20deg' }}
          >
            <button
              type="button"
              onClick={onAudioToggle}
              title="Toggle Ambient Audio / MIDI Synth"
              className={`${GLASS} px-3 py-1.5 flex items-center gap-2 cursor-pointer text-[10px] hover:border-amber-400/60`}
            >
              <AudioBars active={isAudioActive} />
              <span className="text-amber-200 font-bold tracking-wider">432Hz SYNTH</span>
              {isAudioActive ? (
                <Volume2 className="w-3.5 h-3.5 text-amber-400" />
              ) : (
                <VolumeX className="w-3.5 h-3.5 text-slate-400" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Cryptographic Sator Identity Pill */}
      <div className="hero-widget pointer-events-auto absolute top-[2%] right-[22%]">
        <div className="animate-cosmic-float-2" style={{ animationDelay: '-3.8s' }}>
          <div
            className="hero-widget-card"
            style={{ ['--rx' as string]: '12deg', ['--ry' as string]: '-20deg' }}
          >
            <div className={`${GLASS} px-3 py-1.5 flex items-center gap-2 text-[10px]`}>
              <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
              <span className="text-cyan-200 font-bold">POST-WEB SOVEREIGNTY</span>
              <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[8px]">
                ZK-READY
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Domain-Specific Graph & Task Widgets */}
      {widgets.map((w) => (
        <div
          key={w.id}
          className={`hero-widget pointer-events-auto absolute ${w.pos} ${
            w.large ? 'hidden 2xl:block' : ''
          }`}
        >
          <div className={w.float} style={{ animationDelay: w.delay }}>
            <div
              className="hero-widget-card"
              style={{ ['--rx' as string]: `${w.rx}deg`, ['--ry' as string]: `${w.ry}deg` }}
            >
              <div className={`${GLASS} ${w.widthClass || 'w-64'} p-3 text-left space-y-2`}>
                {/* Domain Header + Live Badge */}
                <div className="flex items-center justify-between gap-1.5 border-b border-slate-800/90 pb-1.5">
                  <div className="flex items-center gap-1.5 min-w-0">
                    {DOMAIN_ICONS[w.id] || <Activity className="w-3.5 h-3.5 text-cyan-400 shrink-0" />}
                    <span className="text-[8.5px] font-bold tracking-widest uppercase text-slate-400 truncate">
                      {w.domain}
                    </span>
                  </div>
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[8px] font-bold tracking-wider border shrink-0 ${
                      BADGE_TONES[w.badgeTone]
                    }`}
                  >
                    {w.badge}
                  </span>
                </div>

                {/* Widget Title & Subtitle */}
                <div>
                  <div className="text-[11px] font-bold text-slate-100 leading-snug truncate">
                    {w.title}
                  </div>
                  <div className="text-[9px] text-slate-400 leading-tight truncate">
                    {w.subtitle}
                  </div>
                </div>

                {/* Graph Visualization */}
                {w.graphType === 'vote-bars' && w.voteOptions && (
                  <div className="space-y-1 bg-slate-900/75 p-2 rounded-lg">
                    {w.voteOptions.map((opt) => (
                      <div key={opt.label} className="space-y-0.5">
                        <div className="flex justify-between text-[8.5px]">
                          <span className="text-slate-300">{opt.label}</span>
                          <span className="text-slate-100 font-bold">{opt.pct}%</span>
                        </div>
                        <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                          <div className={`h-full rounded-full ${opt.color}`} style={{ width: `${opt.pct}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {(w.graphType === 'sparkline' || w.graphType === 'dual-spark') && w.sparkPoints && (
                  <div className="space-y-1">
                    <SparkGraph
                      points={w.sparkPoints}
                      secondaryPoints={w.secondaryPoints}
                      stroke={w.sparkStroke}
                      secondaryStroke={w.secondaryStroke}
                      fill={w.sparkFill}
                    />
                    {w.metrics && (
                      <div className="flex items-center justify-between gap-2 px-1 text-[8.5px]">
                        {w.metrics.map((m) => (
                          <div key={m.label} className="flex items-center gap-1">
                            <span className="text-slate-400">{m.label}:</span>
                            <span className="text-cyan-300 font-bold">{m.value}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {w.graphType === 'dag' && w.dagNodes && <DagGraph nodes={w.dagNodes} />}

                {w.graphType === 'bars' && w.barValues && (
                  <BarGraph values={w.barValues} labels={w.barLabels} />
                )}

                {w.graphType === 'radial' && typeof w.radialPct === 'number' && (
                  <RadialGraph pct={w.radialPct} metrics={w.metrics} />
                )}

                {w.graphType === 'progress' && typeof w.radialPct === 'number' && (
                  <div className="bg-slate-900/75 p-2 rounded-lg space-y-1">
                    <div className="flex justify-between text-[8.5px]">
                      <span className="text-rose-300">Milestone Verified</span>
                      <span className="text-slate-100 font-bold">{w.radialPct}%</span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-rose-500 via-pink-400 to-amber-300"
                        style={{ width: `${w.radialPct}%` }}
                      />
                    </div>
                  </div>
                )}

                {/* Task-Based Action Queue */}
                <div className="space-y-1 pt-1 border-t border-slate-800/80">
                  {w.tasks.map((task, idx) => (
                    <div key={idx} className="flex items-center gap-1.5 text-[9px] leading-tight">
                      {task.done ? (
                        <CheckCircle2 className="w-3 h-3 text-emerald-400 shrink-0" />
                      ) : (
                        <Circle className="w-3 h-3 text-amber-400 shrink-0" />
                      )}
                      <span className={`truncate ${task.done ? 'text-slate-300' : 'text-amber-200 font-semibold'}`}>
                        {task.text}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Footer Telemetry */}
                {w.footer && (
                  <div className="text-[8px] text-slate-400 pt-1 border-t border-slate-800/60 flex items-center justify-between">
                    <span className="truncate">{w.footer}</span>
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default HeroFloatingWidgets;
