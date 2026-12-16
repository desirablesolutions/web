'use client';

import React, { useState } from 'react';
import { soundFX } from '@/ui/agency/SoundEffects';
import type { WorldNode } from '@/ui/agency/types';

interface WorldMapProps {
  nodes: WorldNode[];
}

/**
 * Compact, mobile-first Equirectangular World Map displaying real-coordinate
 * location dots for Creators, Clients, and Edge Resources from EDN.
 */
export const WorldMap: React.FC<WorldMapProps> = ({ nodes }) => {
  const [filter, setFilter] = useState<'All' | 'Creator' | 'Client' | 'Resource'>('All');
  const [active, setActive] = useState<WorldNode>(nodes[0]);

  const visible = filter === 'All' ? nodes : nodes.filter((n) => n.kind === filter);

  const project = (lat: number, lon: number) => ({
    x: ((lon + 180) / 360) * 800,
    y: ((90 - lat) / 180) * 380,
  });

  return (
    <div className="rounded-3xl border border-zinc-800 light:border-zinc-200 bg-zinc-950/90 light:bg-white p-5 sm:p-8 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="ds-mono text-[11px] uppercase tracking-[0.2em] text-[#2563eb]">
            Global Topology · Creators, Clients &amp; Resources
          </span>
          <h3 className="ds-display text-2xl sm:text-3xl text-zinc-50 light:text-zinc-950 mt-1">
            Worldwide Studio &amp; Edge Network
          </h3>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(['All', 'Creator', 'Client', 'Resource'] as const).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => {
                setFilter(k);
                soundFX.click();
              }}
              className={`px-3 py-1 rounded-full text-[11px] ds-mono transition-colors cursor-pointer ${
                filter === k
                  ? 'bg-[#2563eb] text-white font-semibold'
                  : 'border border-zinc-700 light:border-zinc-300 text-zinc-300 light:text-zinc-700 hover:border-[#2563eb]'
              }`}
            >
              {k}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
        <div className="lg:col-span-8 rounded-2xl border border-zinc-800 light:border-zinc-200 bg-zinc-900/60 light:bg-zinc-50 p-3 overflow-hidden">
          <svg viewBox="0 0 800 380" className="w-full h-auto" role="img" aria-label="World network map">
            {/* Subtle equirectangular graticule */}
            {[95, 190, 285].map((y) => (
              <line key={`lat-${y}`} x1="0" y1={y} x2="800" y2={y} stroke="currentColor" strokeOpacity="0.08" strokeDasharray="3 5" />
            ))}
            {[160, 320, 480, 640].map((x) => (
              <line key={`lon-${x}`} x1={x} y1="0" x2={x} y2="380" stroke="currentColor" strokeOpacity="0.08" strokeDasharray="3 5" />
            ))}

            {/* Simplified continental silhouettes */}
            <path
              d="M110,75 L220,68 L260,125 L215,175 L155,165 Z M215,195 L275,205 L295,280 L250,340 L225,295 Z M360,72 L455,65 L475,130 L385,142 Z M375,155 L465,155 L490,265 L430,315 L385,240 Z M485,68 L675,72 L710,165 L595,205 L505,155 Z M625,245 L715,250 L725,315 L645,320 Z"
              fill="currentColor"
              fillOpacity="0.08"
              stroke="currentColor"
              strokeOpacity="0.18"
              strokeWidth="1"
            />

            {visible.map((node) => {
              const { x, y } = project(node.lat, node.lon);
              const isSelected = active?.id === node.id;
              const fill =
                node.kind === 'Creator' ? '#2563eb' : node.kind === 'Client' ? '#10b981' : '#f59e0b';
              return (
                <g
                  key={node.id}
                  onClick={() => {
                    setActive(node);
                    soundFX.pop(580);
                  }}
                  className="cursor-pointer"
                >
                  {isSelected && (
                    <circle cx={x} cy={y} r="14" fill={fill} fillOpacity="0.22" />
                  )}
                  <circle cx={x} cy={y} r={isSelected ? 6.5 : 4.5} fill={fill} />
                  <text
                    x={x + 8}
                    y={y + 3}
                    fontSize="10"
                    fill="currentColor"
                    className="ds-mono opacity-80"
                  >
                    {node.name}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Active Node Readout + Compact Mobile List */}
        <div className="lg:col-span-4 space-y-3">
          {active && (
            <div className="rounded-2xl border border-[#2563eb]/40 bg-[#2563eb]/10 p-4 space-y-1.5">
              <div className="ds-mono text-[10px] uppercase tracking-wider text-[#2563eb]">
                {active.kind} · {active.lat.toFixed(2)}°, {active.lon.toFixed(2)}°
              </div>
              <div className="ds-display text-2xl text-zinc-50 light:text-zinc-950">{active.name}</div>
              <p className="text-xs text-zinc-300 light:text-zinc-700">{active.role}</p>
            </div>
          )}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-1 gap-1.5 max-h-44 overflow-y-auto">
            {visible.map((n) => (
              <button
                key={n.id}
                type="button"
                onClick={() => {
                  setActive(n);
                  soundFX.click();
                }}
                className={`text-left px-3 py-2 rounded-xl text-xs ds-mono border transition-colors cursor-pointer ${
                  active?.id === n.id
                    ? 'border-[#2563eb] bg-[#2563eb]/15 text-zinc-50 light:text-zinc-950'
                    : 'border-zinc-800 light:border-zinc-200 text-zinc-300 light:text-zinc-700 hover:border-[#2563eb]/50'
                }`}
              >
                {n.name} · <span className="opacity-70">{n.kind}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
