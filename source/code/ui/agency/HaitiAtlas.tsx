import React, { useState } from 'react';
import type { AgencyCase, AgencyPlace } from './types';

interface HaitiAtlasProps {
  places: AgencyPlace[];
  cases: AgencyCase[];
  title: string;
}

export const HaitiAtlas: React.FC<HaitiAtlasProps> = ({ places, cases, title }) => {
  const [selectedId, setSelectedId] = useState<string>(places[0]?.id || 'pap');
  const activePlace = places.find((p) => p.id === selectedId) || places[0];
  const placeCases = cases.filter((c) => c.placeId === activePlace?.id);

  return (
    <section id="atlas" className="relative py-20 px-4 sm:px-8 max-w-6xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
        <div>
          <span className="ds-mono text-xs uppercase tracking-[0.2em] text-[#ffc21a]">
            Case Atlas · Haiti & Diaspora
          </span>
          <h2 className="ds-display text-3xl sm:text-5xl font-semibold text-white mt-2">
            {title}
          </h2>
        </div>
        <div className="flex flex-wrap gap-2">
          {places.map((p) => {
            const active = p.id === activePlace?.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedId(p.id)}
                className={`px-3 py-1.5 rounded-full text-xs ds-mono transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#ffc21a] text-[#070a26] font-semibold'
                    : 'bg-[#131a56]/80 text-slate-300 hover:bg-[#2a45ff]/40 border border-white/10'
                }`}
              >
                {p.name}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-7 rounded-2xl border border-white/15 bg-[#0d1340]/90 p-5 relative overflow-hidden">
          <svg
            viewBox="0 0 420 260"
            className="w-full h-auto"
            role="img"
            aria-label="Interactive map of Desirable Solutions case deployments across Haiti and the Diaspora"
          >
            <defs>
              <pattern id="atlasGrid" width="20" height="20" patternUnits="userSpaceOnUse">
                <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
              </pattern>
            </defs>
            <rect width="420" height="260" fill="url(#atlasGrid)" rx="12" />
            {/* Stylized Haiti silhouette */}
            <path
              d="M 76,172 L 108,162 L 154,168 L 198,158 L 228,128 L 222,92 L 246,62 L 296,56 L 324,84 L 316,134 L 336,162 L 326,204 L 278,220 L 234,206 L 178,224 L 116,222 L 82,202 Z"
              fill="#131a56"
              stroke="#2a45ff"
              strokeWidth="2"
            />
            {/* Connection arcs */}
            {places.map((p) => (
              <line
                key={`line-${p.id}`}
                x1={285}
                y1={172}
                x2={p.x}
                y2={p.y}
                stroke={p.id === activePlace?.id ? '#ffc21a' : 'rgba(22,199,168,0.28)'}
                strokeWidth={p.id === activePlace?.id ? 1.8 : 1}
                strokeDasharray="3 4"
              />
            ))}
            {/* Place pins */}
            {places.map((p) => {
              const active = p.id === activePlace?.id;
              return (
                <g
                  key={p.id}
                  className="cursor-pointer"
                  onClick={() => setSelectedId(p.id)}
                >
                  {active && (
                    <circle cx={p.x} cy={p.y} r={16} fill="rgba(255,194,26,0.2)" />
                  )}
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r={active ? 7 : 5}
                    fill={active ? '#ffc21a' : '#16c7a8'}
                    stroke="#070a26"
                    strokeWidth="2"
                  />
                  <text
                    x={p.x + 10}
                    y={p.y + 4}
                    fill={active ? '#ffc21a' : '#cbd5e1'}
                    fontSize="10"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {p.name}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-white/15 bg-[#0d1340]/90 p-6 flex flex-col justify-between">
          {activePlace && (
            <div>
              <div className="flex items-center justify-between">
                <span className="ds-mono text-xs uppercase tracking-widest text-[#16c7a8]">
                  {activePlace.region}
                </span>
                <span className="ds-mono text-xs px-2.5 py-0.5 rounded-full bg-[#2a45ff]/30 text-[#ffc21a] border border-[#2a45ff]/50">
                  {activePlace.activeCases} active
                </span>
              </div>
              <h3 className="ds-display text-2xl sm:text-3xl font-semibold text-white mt-2">
                {activePlace.name}
              </h3>
              <p className="text-slate-300 text-sm mt-2 leading-relaxed">
                {activePlace.summary}
              </p>

              <div className="mt-6 space-y-3">
                <div className="ds-mono text-[11px] uppercase tracking-wider text-slate-400">
                  Tracked Cases in {activePlace.name}
                </div>
                {placeCases.length > 0 ? (
                  placeCases.map((c) => (
                    <a
                      key={c.id}
                      href={`/cases/${c.id}`}
                      className="block rounded-xl border border-white/10 bg-[#070a26]/70 p-3.5 hover:border-[#ffc21a]/60 transition-colors"
                    >
                      <div className="flex items-center justify-between text-xs ds-mono text-[#ffc21a]">
                        <span>{c.caseNum}</span>
                        <span>{c.metrics.status}</span>
                      </div>
                      <div className="font-semibold text-white mt-1">{c.title}</div>
                      <div className="text-xs text-slate-400 mt-1">{c.outcome}</div>
                    </a>
                  ))
                ) : (
                  <div className="rounded-xl border border-dashed border-white/15 p-4 text-xs text-slate-400">
                    Field readiness active — open a case in {activePlace.name} via the intake form below.
                  </div>
                )}
              </div>
            </div>
          )}

          <div className="grid grid-cols-3 gap-3 pt-6 mt-6 border-t border-white/10 ds-mono text-center">
            <div>
              <div className="text-xl font-bold text-[#ffc21a]">{cases.length}</div>
              <div className="text-[10px] text-slate-400 uppercase">Cases</div>
            </div>
            <div>
              <div className="text-xl font-bold text-[#16c7a8]">{places.length}</div>
              <div className="text-[10px] text-slate-400 uppercase">Hubs</div>
            </div>
            <div>
              <div className="text-xl font-bold text-[#ec1c40]">3</div>
              <div className="text-[10px] text-slate-400 uppercase">Locales</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
