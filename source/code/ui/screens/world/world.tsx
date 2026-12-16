import React, { useMemo, useState } from 'react';
import { confSurface, resolveContentSource } from '@/configs/surface';
import { globalStyles, viewStyles } from '@/configs/styles';
import { asset } from '@/utils/assets';
import { Citations, getCitations } from '@/ui/components/citations';
import {
  AlertTriangle,
  CheckCircle2,
  Database,
  Droplets,
  Flame,
  Globe2,
  MapPin,
  RotateCcw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Target,
  Users,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';

interface GlobalGoal {
  id: string;
  code: string;
  title: string;
  metric: string;
  description: string;
}

interface SeedRecord {
  code: string;
  sector: string;
  title: string;
  status: string;
  detail: string;
}

interface WorldRegion {
  id: string;
  name: string;
  subregion: string;
  lat: number;
  lon: number;
  flagship: boolean;
  severity: number;
  resourceCrisis: number;
  humanRights: number;
  displaced?: string;
  violations?: string[];
  crisisSummary: string;
  logosHelp: string[];
  seedRecords?: SeedRecord[];
}

interface WorldDataset {
  globalGoals?: GlobalGoal[];
  regions: WorldRegion[];
}

interface WorldContent {
  badge: string;
  titleLead: string;
  titleAccent: string;
  subtitle: string;
  flagshipBadge: string;
  flagshipTitle: string;
  flagshipSubtitle: string;
}

type HeatLayer = 'combined' | 'rights' | 'resource';

const worldData = resolveContentSource<WorldDataset>('world');
const worldView = confSurface.resolveView<WorldContent>('world');

/** 72x32 Equirectangular World Continent Bitmap (1 = land, 0 = ocean) */
const WORLD_BITMAP: string[] = [
  '000000000000000000000000000000000000000000000000000000000000000000000000',
  '000000000000000000000000011111000000000000000000000000000000000000000000',
  '000000000001111110000001111111100000000000000000000000000000000000000000',
  '000000011111111111100011111111000000011110000011111111111111111100000000',
  '000001111111111111110001111110000001111111111111111111111111111111100000',
  '000011111111111111111000011100000011111111111111111111111111111111110000',
  '000001111111111111111100000000000111111111111111111111111111111111000000',
  '000000011111111111111100000000001111111111111111111111111111111100000000',
  '000000001111111111111000000000001111111111111111111111111111110000000000',
  '000000000111111111110000000000001111111111111111111111111111100000000000',
  '000000000011111111100000000000000111111111111111111111111111000000000000',
  '000000000001111111000000000000000011111111111111111111111110000000000000',
  '000000000000111110000000000000000111111111111111111111111000000000000000',
  '000000000000011110011000000000001111111111111111111111110000000000000000',
  '000000000000001100011100000000011111111111111111111111000000000000000000',
  '000000000000000110000000000000111111111111101111111100000000000000000000',
  '000000000000000011100000000000111111111111000111110001000000000000000000',
  '000000000000000001111100000000111111111110000011100001100000000000000000',
  '000000000000000001111111000000011111111100000001000000110000000000000000',
  '000000000000000000111111110000000111111100000000000000011100000000000000',
  '000000000000000000111111111000000011111100000000000000000111000000000000',
  '000000000000000000011111111000000011111000000000000000001111110000000000',
  '000000000000000000011111110000000011111000000000000000011111111000000000',
  '000000000000000000001111100000000011110000000000000000111111111100000000',
  '000000000000000000001111000000000011100000000000000000111111111100000000',
  '000000000000000000001110000000000001100000000000000000011111111000000000',
  '000000000000000000001100000000000000000000000000000000000111100000000000',
  '000000000000000000001000000000000000000000000000000000000000000000000000',
  '000000000000000000000000000000000000000000000000000000000000000000000000',
  '000000000000000000000000000000000000000000000000000000000000000000000000',
  '000000000000000000000000000000000000000000000000000000000000000000000000',
  '000000000000000000000000000000000000000000000000000000000000000000000000',
];

const COLS = 72;
const ROWS = WORLD_BITMAP.length;

function project(lat: number, lon: number): { cx: number; cy: number } {
  return {
    cx: ((lon + 180) / 360) * COLS,
    cy: ((90 - lat) / 180) * ROWS,
  };
}

function getMetric(region: WorldRegion, layer: HeatLayer): number {
  if (layer === 'resource') return region.resourceCrisis;
  if (layer === 'rights') return region.humanRights;
  return region.severity;
}

function heatColor(intensity: number): string {
  if (intensity > 0.72) return '#fb7185';
  if (intensity > 0.45) return '#f59e0b';
  if (intensity > 0.22) return '#38bdf8';
  return 'rgba(148, 163, 184, 0.30)';
}

export interface WorldHeatmapViewProps {
  content?: WorldContent;
}

export const WorldHeatmapView: React.FC<WorldHeatmapViewProps> = ({
  content = worldView.props,
}) => {
  const regions = worldData.regions ?? [];
  const globalGoals = worldData.globalGoals ?? [];
  const worldCitationsCount = getCitations('world').length;
  const flagship = regions.find((r) => r.flagship) ?? regions[0];

  const [activeId, setActiveId] = useState<string>(flagship?.id ?? '');
  const [layer, setLayer] = useState<HeatLayer>('rights');
  const [query, setQuery] = useState('');
  const [mobileMapOpen, setMobileMapOpen] = useState(true);
  const [zoom, setZoom] = useState<number>(1);

  const zoomIn = () => setZoom((z) => Math.min(3, Number((z + 0.5).toFixed(2))));
  const zoomOut = () => setZoom((z) => Math.max(1, Number((z - 0.5).toFixed(2))));
  const resetZoom = () => setZoom(1);

  const filteredRegions = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q
      ? regions.filter(
          (r) =>
            r.name.toLowerCase().includes(q) ||
            r.subregion.toLowerCase().includes(q) ||
            r.crisisSummary.toLowerCase().includes(q),
        )
      : regions;
    return [...list].sort((a, b) => getMetric(b, layer) - getMetric(a, layer));
  }, [regions, query, layer]);

  const activeRegion = useMemo(
    () => regions.find((r) => r.id === activeId) ?? filteredRegions[0] ?? flagship,
    [regions, activeId, filteredRegions, flagship],
  );

  const avgRights = useMemo(
    () => Math.round(regions.reduce((s, r) => s + r.humanRights, 0) / Math.max(1, regions.length)),
    [regions],
  );

  const bitmapCells = useMemo(() => {
    const projected = regions.map((r) => ({
      ...project(r.lat, r.lon),
      weight: getMetric(r, layer) / 100,
    }));

    const cells: Array<{ x: number; y: number; fill: string; r: number }> = [];
    for (let y = 0; y < ROWS; y++) {
      const row = WORLD_BITMAP[y];
      for (let x = 0; x < COLS; x++) {
        if (row[x] !== '1') continue;
        let maxHeat = 0;
        for (const p of projected) {
          const dx = x - p.cx;
          const dy = (y - p.cy) * 1.4;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 10) {
            const h = p.weight * Math.exp(-(dist * dist) / 26);
            if (h > maxHeat) maxHeat = h;
          }
        }
        cells.push({
          x,
          y,
          fill: heatColor(maxHeat),
          r: maxHeat > 0.55 ? 0.38 : 0.30,
        });
      }
    }
    return cells;
  }, [regions, layer]);

  const renderMapSvg = () => (
    <div className="w-full overflow-auto touch-pan-x touch-pan-y aspect-[9/4]">
      <div
        style={{
          width: `${Math.round(zoom * 100)}%`,
          minWidth: '100%',
        }}
        className="transition-[width] duration-200 ease-out"
      >
        <svg
          viewBox={`0 0 ${COLS} ${ROWS}`}
          className="w-full h-full"
          role="img"
          aria-label="Interactive global human rights and resource crisis heatmap"
        >
          {bitmapCells.map((c, i) => (
            <circle key={i} cx={c.x + 0.5} cy={c.y + 0.5} r={c.r} fill={c.fill} />
          ))}
          {regions.map((r) => {
            const { cx, cy } = project(r.lat, r.lon);
            const isSelected = r.id === activeRegion?.id;
            return (
              <g
                key={r.id}
                onClick={() => setActiveId(r.id)}
                className="cursor-pointer"
                role="button"
                tabIndex={0}
                aria-label={`Inspect ${r.name}`}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setActiveId(r.id);
                  }
                }}
              >
                <circle cx={cx} cy={cy} r={1.8} fill="transparent" />
                {isSelected && (
                  <circle
                    cx={cx}
                    cy={cy}
                    r={1.35}
                    fill="none"
                    stroke="#38bdf8"
                    strokeWidth={0.22}
                    opacity={0.95}
                  />
                )}
                <circle
                  cx={cx}
                  cy={cy}
                  r={isSelected ? 0.65 : 0.48}
                  fill={isSelected ? '#38bdf8' : r.flagship ? '#fbbf24' : '#fb7185'}
                  stroke="#020617"
                  strokeWidth={0.18}
                />
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );

  const vStyle = viewStyles('world');

  return (
    <div className={`${vStyle.shell} max-w-7xl mx-auto px-3 sm:px-5 pb-24`}>
      {/* ── Chapter 01: Global Thesis & Crisis Telemetry ── */}
      <header className="pt-4 sm:pt-6 pb-6 border-b border-slate-800/80 mb-6">
        <div className="text-center max-w-3xl mx-auto">
          <div className={`${globalStyles.badgePill} mb-4`}>
            <img
              src={asset('logo')}
              alt=""
              className="w-3.5 h-3.5 object-contain filter drop-shadow-[0_0_4px_rgba(56,189,248,0.9)]"
            />
            <span>{content.badge}</span>
          </div>

          <h1 className="font-['Cinzel',serif] text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight text-slate-100 uppercase leading-[1.06]">
            {content.titleLead}{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-rose-400 via-amber-300 to-cyan-300">
              {content.titleAccent}
            </span>
          </h1>

          <p className="mt-3 text-sm sm:text-base font-serif text-slate-300 leading-relaxed">
            {content.subtitle}
          </p>

          <nav aria-label="World atlas sections" className="mt-4 flex flex-wrap items-center justify-center gap-2 font-mono text-[10px] uppercase tracking-wider">
            <a href="#atlas" className="px-3 py-1 rounded-full surface border border-slate-700/80 text-cyan-300 hover:border-cyan-400/60">
              01 · Human Rights Atlas
            </a>
            <a href="#global-goals" className="px-3 py-1 rounded-full surface border border-slate-700/80 text-amber-300 hover:border-amber-400/60">
              02 · {activeRegion?.name ?? 'Zone'} Seed Data &amp; Goals
            </a>
            <a href="#citations" className="px-3 py-1 rounded-full surface border border-slate-700/80 text-emerald-300 hover:border-emerald-400/60">
              03 · Citations ({worldCitationsCount})
            </a>
          </nav>
        </div>

        <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <div className="p-3 rounded-2xl surface border border-slate-800/80 text-center">
            <div className="font-mono text-[10px] uppercase tracking-widest text-slate-400">Documented Zones</div>
            <div className="mt-0.5 font-mono text-lg font-bold text-rose-300">{regions.length}</div>
          </div>
          <div className="p-3 rounded-2xl surface border border-slate-800/80 text-center">
            <div className="font-mono text-[10px] uppercase tracking-widest text-slate-400">Avg Rights Risk</div>
            <div className="mt-0.5 font-mono text-lg font-bold text-amber-300">{avgRights}/100</div>
          </div>
          <div className="p-3 rounded-2xl surface border border-slate-800/80 text-center">
            <div className="font-mono text-[10px] uppercase tracking-widest text-slate-400">Selected Zone</div>
            <div className="mt-0.5 font-mono text-lg font-bold text-cyan-300 truncate">{activeRegion?.name}</div>
          </div>
          <div className="p-3 rounded-2xl surface border border-slate-800/80 text-center">
            <div className="font-mono text-[10px] uppercase tracking-widest text-slate-400">Verified Sources</div>
            <div className="mt-0.5 font-mono text-lg font-bold text-emerald-300">{worldCitationsCount}</div>
          </div>
        </div>
      </header>

      {/* ── Chapter 02: Mobile-First & Wide Desktop Interactive Global Atlas ── */}
      <section id="atlas" className="scroll-mt-32 sm:scroll-mt-36 mb-10 space-y-4">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
          <div className="inline-flex flex-wrap items-center gap-1.5 p-1 rounded-2xl sm:rounded-full surface border border-cyan-500/30 font-mono text-[10px] uppercase tracking-wider">
            {(
              [
                { id: 'rights', label: 'Human Rights', icon: ShieldAlert },
                { id: 'combined', label: 'Combined Heat', icon: Flame },
                { id: 'resource', label: 'Resource Crisis', icon: Droplets },
              ] as const
            ).map(({ id, label, icon: Icon }) => {
              const active = layer === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setLayer(id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full transition-all cursor-pointer ${
                    active
                      ? 'bg-cyan-400 text-slate-950 font-bold shadow-[0_0_16px_rgba(56,189,248,0.35)]'
                      : 'text-slate-300 hover:text-cyan-300'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>

          <div className="relative sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter zones..."
              aria-label="Filter human rights zones"
              className="w-full pl-9 pr-3 py-1.5 rounded-full surface border border-slate-700/80 focus:border-cyan-400/60 focus:outline-none font-mono text-xs text-slate-100 placeholder:text-slate-500"
            />
          </div>
        </div>

        {/* Mobile-First Horizontal Scrollable Zone Selector */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1.5 -mx-1 px-1">
          {filteredRegions.map((r) => {
            const isSelected = r.id === activeRegion?.id;
            const score = getMetric(r, layer);
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => setActiveId(r.id)}
                className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border font-mono text-xs transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-cyan-400/15 border-cyan-400 text-cyan-200 font-bold'
                    : 'surface border-slate-800 text-slate-300 hover:border-slate-600'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    score >= 90 ? 'bg-rose-400' : score >= 80 ? 'bg-amber-400' : 'bg-cyan-400'
                  }`}
                />
                <span>{r.name}</span>
                <span className="text-[10px] text-slate-400">{score}</span>
              </button>
            );
          })}
        </div>

        {/* Wide Desktop Map (8 cols, minimal padding) + Active Zone Dossier (4 cols) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          <div className="lg:col-span-8 p-2.5 sm:p-3.5 rounded-2xl surface border border-cyan-500/30 backdrop-blur-xl">
            <div className="flex items-center justify-between gap-2 mb-2 px-1 font-mono text-[10px] uppercase tracking-widest text-slate-400">
              <span className="inline-flex items-center gap-1.5 text-cyan-300 truncate">
                <Globe2 className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{activeRegion?.name} · {activeRegion ? getMetric(activeRegion, layer) : 0}/100</span>
              </span>
              <div className="flex items-center gap-2 shrink-0">
                <span className="hidden md:inline text-slate-400">{zoom.toFixed(1)}×</span>
                <button
                  type="button"
                  onClick={() => setMobileMapOpen((v) => !v)}
                  className="md:hidden inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-400/15 border border-cyan-400/45 text-cyan-200 font-bold cursor-pointer"
                  aria-label={mobileMapOpen ? 'Hide map on mobile' : 'Show map on mobile'}
                >
                  {mobileMapOpen ? <X className="w-3 h-3" /> : <Globe2 className="w-3 h-3" />}
                  <span>{mobileMapOpen ? 'Hide Map' : 'Show Map'}</span>
                </button>
              </div>
            </div>

            <div className={mobileMapOpen ? 'block' : 'hidden md:block'}>
              <div className="relative w-full rounded-xl bg-slate-950/90 border border-slate-800/80 overflow-hidden p-1">
                {renderMapSvg()}
              </div>

              {/* Ergonomic Bottom Thumb Control Dock (easy 1-thumb reach on mobile & desktop) */}
              <div className="mt-2.5 p-2 rounded-xl bg-slate-950/80 border border-slate-800/90 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px]">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={zoomOut}
                    disabled={zoom <= 1}
                    className="p-2 rounded-lg bg-slate-900 border border-slate-700 hover:border-cyan-400 text-slate-200 disabled:opacity-40 cursor-pointer"
                    aria-label="Zoom out map"
                  >
                    <ZoomOut className="w-3.5 h-3.5" />
                  </button>
                  <span className="min-w-[36px] text-center text-cyan-200 font-bold">{zoom.toFixed(1)}×</span>
                  <button
                    type="button"
                    onClick={zoomIn}
                    disabled={zoom >= 3}
                    className="p-2 rounded-lg bg-slate-900 border border-slate-700 hover:border-cyan-400 text-slate-200 disabled:opacity-40 cursor-pointer"
                    aria-label="Zoom in map"
                  >
                    <ZoomIn className="w-3.5 h-3.5" />
                  </button>
                  {zoom > 1 && (
                    <button
                      type="button"
                      onClick={resetZoom}
                      className="p-2 rounded-lg bg-slate-900 border border-slate-700 hover:border-amber-400 text-amber-300 cursor-pointer"
                      aria-label="Reset map zoom"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-2 px-1 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] text-slate-400">
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-rose-400" /> Critical (90+)
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-amber-400" /> High (80–89)
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-cyan-400" /> Selected
                </span>
              </div>
              <span>SEED DATA · UN OCHA · OHCHR · UNHCR · ACLED</span>
            </div>
          </div>

          {activeRegion && (
            <article className="lg:col-span-4 p-4 sm:p-5 rounded-2xl surface border border-rose-500/30 backdrop-blur-xl space-y-3.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-rose-300">
                    <MapPin className="w-3.5 h-3.5" />
                    <span>{activeRegion.flagship ? 'FLAGSHIP ZONE' : 'ACTIVE ZONE'}</span>
                  </div>
                  <h2 className="mt-0.5 font-['Cinzel',serif] text-2xl font-black text-slate-100">
                    {activeRegion.name}
                  </h2>
                  <p className="text-[11px] font-mono text-slate-400">{activeRegion.subregion}</p>
                </div>
                <div className="text-right font-mono">
                  <div className="text-2xl font-black text-rose-400">{getMetric(activeRegion, layer)}</div>
                  <div className="text-[10px] text-slate-400 uppercase">/ 100</div>
                </div>
              </div>

              {activeRegion.displaced && (
                <div className="p-2.5 rounded-xl bg-rose-950/35 border border-rose-500/30 flex items-start gap-2 text-xs font-mono text-rose-200">
                  <Users className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" />
                  <span>{activeRegion.displaced}</span>
                </div>
              )}

              <div className="grid grid-cols-3 gap-2 font-mono text-[10px]">
                {[
                  { label: 'Severity', val: activeRegion.severity, color: 'bg-rose-400' },
                  { label: 'Rights', val: activeRegion.humanRights, color: 'bg-amber-400' },
                  { label: 'Resources', val: activeRegion.resourceCrisis, color: 'bg-cyan-400' },
                ].map((m) => (
                  <div key={m.label} className="p-2 rounded-xl bg-slate-950/60 border border-slate-800">
                    <div className="text-slate-400 uppercase">{m.label}</div>
                    <div className="mt-0.5 text-sm font-bold text-slate-100">{m.val}</div>
                    <div className="mt-1 h-1 rounded-full bg-slate-800 overflow-hidden">
                      <div className={`h-full ${m.color}`} style={{ width: `${m.val}%` }} />
                    </div>
                  </div>
                ))}
              </div>

              {activeRegion.violations && activeRegion.violations.length > 0 && (
                <div>
                  <h3 className="font-mono text-[10px] uppercase tracking-widest text-amber-300 mb-1.5 flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    Documented Violations
                  </h3>
                  <ul className="space-y-1 text-xs text-slate-300">
                    {activeRegion.violations.map((v) => (
                      <li key={v} className="flex items-start gap-1.5">
                        <span className="text-rose-400 mt-0.5">•</span>
                        <span>{v}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="pt-2.5 border-t border-slate-800/80">
                <h3 className="font-mono text-[10px] uppercase tracking-widest text-emerald-300 mb-1.5 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  LOGOS-OS Response
                </h3>
                <ul className="space-y-1.5 text-xs text-slate-200">
                  {activeRegion.logosHelp.map((help) => (
                    <li key={help} className="flex items-start gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{help}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          )}
        </div>
      </section>

      {/* ── Chapter 03: Parameterized Country Seed Data & Global System Goals ── */}
      <section id="global-goals" className="mb-10 p-5 sm:p-7 rounded-3xl surface border border-amber-500/30 backdrop-blur-xl space-y-6">
        {activeRegion && activeRegion.seedRecords && activeRegion.seedRecords.length > 0 && (
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div>
                <div className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-cyan-300 mb-1">
                  <Database className="w-3.5 h-3.5" />
                  <span>RAW SEED DATA · {activeRegion.name.toUpperCase()}</span>
                </div>
                <h2 className="font-['Cinzel',serif] text-2xl sm:text-3xl font-black text-slate-100">
                  {activeRegion.name} Field Deployment Targets
                </h2>
              </div>
              <span className="font-mono text-[10px] px-2.5 py-1 rounded-full bg-slate-900/80 border border-slate-700 text-slate-300">
                {activeRegion.seedRecords.length} SEED RECORDS
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {activeRegion.seedRecords.map((rec) => (
                <div key={rec.code} className="p-4 rounded-2xl bg-slate-950/65 border border-slate-800/90">
                  <div className="flex items-center justify-between gap-2 mb-1.5 font-mono text-[10px]">
                    <span className="px-2 py-0.5 rounded-full bg-cyan-950/70 border border-cyan-500/35 text-cyan-300">
                      {rec.code}
                    </span>
                    <span className="text-amber-300 uppercase">{rec.sector}</span>
                  </div>
                  <h3 className="font-['Cinzel',serif] text-base font-bold text-slate-100">{rec.title}</h3>
                  <p className="mt-1 text-xs text-slate-300 leading-relaxed">{rec.detail}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {globalGoals.length > 0 && (
          <div className="pt-5 border-t border-slate-800/80">
            <div className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-amber-300 mb-1.5">
              <Target className="w-3.5 h-3.5" />
              <span>GLOBAL SYSTEM GOALS</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5 mt-3">
              {globalGoals.map((goal) => (
                <div key={goal.id} className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800/90">
                  <div className="flex items-center justify-between gap-2 mb-1.5 font-mono text-[10px]">
                    <span className="text-amber-300 font-bold">{goal.code}</span>
                    <span className="text-cyan-300 truncate">{goal.metric}</span>
                  </div>
                  <h3 className="font-['Cinzel',serif] text-sm font-bold text-slate-100">{goal.title}</h3>
                  <p className="mt-1 text-xs text-slate-400 leading-relaxed">{goal.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* ── Chapter 04: Shared Citations Accordion (inherited from citations.json) ── */}
      <Citations
        domain="world"
        id="citations"
        badge="HUMAN RIGHTS & HUMANITARIAN SOURCES"
        title="Citations"
        subtitle="Verifiable UN OCHA, OHCHR, UNHCR, IPC, ACLED, Human Rights Watch, and Amnesty International reports backing the global zones above."
      />
    </div>
  );
};

export default WorldHeatmapView;
