import React, { useMemo, useState } from 'react';
import { confSurface, resolveContentSource } from '@/configs/surface';
import { globalStyles } from '@/configs/styles';
import { asset } from '@/utils/assets';
import { Latex } from '@/ui/components/latex';
import { Citations, type CitationDomain } from '@/ui/components/citations';
import { ShareDropdown } from '@/ui/components/share-dropdown';
import {
  ArrowLeft,
  ArrowUpRight,
  Compass,
  Cpu,
  Layers,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';

interface SectorRecord {
  index: string;
  slug: string;
  name: string;
  angleDeg: number;
  citationDomain: CitationDomain;
  controlVector: string;
  eversionTarget: string;
  cyberneticDef: string;
  sheafEquation: string;
  rawTech: string;
  humanInstrumentality: string;
  relatedRoles: string[];
  intersections: string[];
}

interface SectorsConf {
  badge: string;
  titleLead: string;
  titleAccent: string;
  subtitle: string;
}

const sectorsView = confSurface.resolveView<SectorsConf>('sectors');
const sectorsData = resolveContentSource<{ sectors: SectorRecord[] }>('sectors');

const CX = 200;
const CY = 200;
const R = 148;

function polar(angleDeg: number, radius = R): { x: number; y: number } {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: CX + radius * Math.cos(rad),
    y: CY + radius * Math.sin(rad),
  };
}

const TRIANGLES = [
  [0, 4, 8],
  [1, 5, 9],
  [2, 6, 10],
  [3, 7, 11],
];

function sectorSlugFromPath(path?: string): string | null {
  const clean = (path ?? (typeof window !== 'undefined' ? window.location.pathname : '/sectors')).replace(/\/+$/, '');
  const match = clean.match(/^\/sectors\/([a-z0-9-]+)$/i);
  return match ? match[1]!.toLowerCase() : null;
}

export interface SectorsViewProps {
  routePath?: string;
}

export const SectorsView: React.FC<SectorsViewProps> = ({ routePath }) => {
  const content = sectorsView.props;
  const sectors = sectorsData.sectors ?? [];
  const detailSlug = sectorSlugFromPath(routePath);
  const detailSector = detailSlug ? sectors.find((s) => s.slug === detailSlug) : undefined;

  const [activeSlug, setActiveSlug] = useState<string>(detailSector?.slug ?? sectors[0]?.slug ?? 'law');

  const activeSector = useMemo(
    () => detailSector ?? sectors.find((s) => s.slug === activeSlug) ?? sectors[0],
    [detailSector, sectors, activeSlug],
  );

  /* ── Dedicated Sector Detail Subroute (/sectors/<slug>) ── */
  if (detailSector) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-4 sm:pt-6 pb-24 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <a
            href="/sectors"
            className="inline-flex items-center gap-1.5 font-mono text-xs text-cyan-300 hover:text-cyan-200 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to 12 Sectors Dodecagram</span>
          </a>
          <ShareDropdown
            title={`${detailSector.name} — Sector ${detailSector.index} // LOGOS-OS`}
            text={detailSector.cyberneticDef}
            path={`/sectors/${detailSector.slug}`}
            label="Share Sector"
          />
        </div>

        <header className="pb-6 border-b border-slate-800/80">
          <div className={`${globalStyles.badgePill} mb-4`}>
            <img src={asset('logo')} alt="" className="w-3.5 h-3.5 object-contain" />
            <span>SECTOR {detailSector.index} / 12 · CYBERNETIC DEFINITION</span>
          </div>
          <h1 className={globalStyles.displayH1}>
            {detailSector.name}
          </h1>
          <p className="mt-4 font-serif text-base sm:text-lg text-slate-200 leading-relaxed max-w-3xl">
            {detailSector.cyberneticDef}
          </p>
        </header>

        {/* Sheaf-Penrose Omission Equation */}
        <section id="sheaf-equation" className="p-6 sm:p-8 rounded-3xl surface border border-cyan-500/35 backdrop-blur-xl space-y-4">
          <Latex
            label={`Sheaf-Penrose Omission Coupling — ${detailSector.name}`}
            math={detailSector.sheafEquation}
          />
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            The omission operator <Latex display={false} math={String.raw`\mathcal{O}_{\neg k}`} />{' '}
            formalizes how <strong className="text-cyan-200">{detailSector.name}</strong> couples to
            adjacent sectors by explicitly excluding extractive failure modes across their shared intersection.
          </p>
        </section>

        {/* Raw Tech + Human Instrumentality */}
        <section id="grounding" className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="p-6 rounded-3xl surface border border-cyan-500/25 space-y-2.5">
            <div className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-cyan-300">
              <Cpu className="w-3.5 h-3.5" />
              <span>Raw Technological Concept</span>
            </div>
            <p className="text-sm text-slate-200 leading-relaxed">{detailSector.rawTech}</p>
          </div>

          <div className="p-6 rounded-3xl surface border border-emerald-500/25 space-y-2.5">
            <div className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-emerald-300">
              <UserCheck className="w-3.5 h-3.5" />
              <span>Human Instrumentality</span>
            </div>
            <p className="text-sm text-slate-200 leading-relaxed">{detailSector.humanInstrumentality}</p>
          </div>
        </section>

        {/* Intersecting Sectors & Connected Roles */}
        <section id="intersections" className="p-6 rounded-3xl surface border border-amber-500/25 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-widest text-amber-300 mb-3 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5" />
              <span>Intersecting Sectors (Via Omissions)</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {detailSector.intersections.map((name) => {
                const target = sectors.find((s) => s.name === name);
                return (
                  <a
                    key={name}
                    href={target ? `/sectors/${target.slug}` : '/sectors'}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full surface border border-slate-700 hover:border-amber-400/60 font-mono text-xs text-slate-200 hover:text-amber-300 transition-colors"
                  >
                    <span>{name}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                );
              })}
            </div>
          </div>

          <div>
            <div className="font-mono text-[10px] uppercase tracking-widest text-cyan-300 mb-3 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Connected Citizen Roles</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {detailSector.relatedRoles.map((roleSlug) => (
                <a
                  key={roleSlug}
                  href={`/roles/${roleSlug}`}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-cyan-400/15 border border-cyan-400/40 font-mono text-xs text-cyan-200 hover:bg-cyan-400/25 transition-colors"
                >
                  <span>/roles/{roleSlug}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* Grounded Citations */}
        <Citations
          domain={detailSector.citationDomain}
          id="citations"
          badge={`${detailSector.name.toUpperCase()} · VERIFIED CITATIONS`}
          title="Citations"
          subtitle={`Primary literature and empirical sources grounding the ${detailSector.name} sector.`}
        />
      </div>
    );
  }

  /* ── Index View (/sectors) ── */
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-4 sm:pt-6 pb-24">
      <header className="pt-5 sm:pt-8 pb-8 border-b border-slate-800/80 mb-8 text-center">
        <div className={`${globalStyles.badgePill} mb-5`}>
          <img src={asset('logo')} alt="" className="w-3.5 h-3.5 object-contain" />
          <span>{content.badge}</span>
        </div>

        <h1 className={globalStyles.displayH1}>
          {content.titleLead}{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-sky-200 to-amber-300">
            {content.titleAccent}
          </span>
        </h1>
        <p className={`mt-4 ${globalStyles.proseLead} max-w-3xl mx-auto`}>{content.subtitle}</p>
        <div className="mt-5 flex justify-center">
          <ShareDropdown
            title="12 Sectors of Human Control // LOGOS-OS"
            text={content.subtitle}
            path="/sectors"
            label="Share Sectors"
          />
        </div>
      </header>

      <section id="dodecagram" className="mb-12 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-7 p-4 sm:p-6 rounded-3xl surface border border-cyan-500/30 backdrop-blur-xl flex flex-col items-center">
          <div className="w-full flex items-center justify-between font-mono text-[10px] uppercase tracking-widest text-slate-400 mb-2">
            <span className="inline-flex items-center gap-1.5 text-cyan-300">
              <Compass className="w-3.5 h-3.5" />
              DODECAGRAM OF HUMAN CONTROL
            </span>
            <span>SELECT ANY VERTEX</span>
          </div>

          <svg
            viewBox="0 0 400 400"
            className="w-full max-w-[440px] aspect-square"
            role="img"
            aria-label="12 Sectors of Human Control interactive dodecagram"
          >
            <circle cx={CX} cy={CY} r={96} fill="rgba(15, 23, 42, 0.72)" stroke="rgba(56, 189, 248, 0.28)" strokeWidth={1.2} />
            <circle cx={CX} cy={CY} r={62} fill="none" stroke="rgba(56, 189, 248, 0.14)" strokeDasharray="3 4" />

            {TRIANGLES.map((tri, tIdx) => {
              const pts = tri
                .map((idx) => {
                  const s = sectors[idx];
                  if (!s) return `${CX},${CY}`;
                  const p = polar(s.angleDeg, R - 18);
                  return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
                })
                .join(' ');
              const isHighlighted = activeSector && tri.some((idx) => sectors[idx]?.slug === activeSector.slug);
              return (
                <polygon
                  key={tIdx}
                  points={pts}
                  fill="none"
                  stroke={isHighlighted ? '#38bdf8' : 'rgba(99, 102, 241, 0.45)'}
                  strokeWidth={isHighlighted ? 2 : 1.2}
                />
              );
            })}

            {sectors.map((s) => {
              const p = polar(s.angleDeg, R - 18);
              const labelPos = polar(s.angleDeg, R + 16);
              const isSelected = s.slug === activeSector?.slug;
              return (
                <g
                  key={s.slug}
                  onClick={() => setActiveSlug(s.slug)}
                  className="cursor-pointer"
                  role="button"
                  tabIndex={0}
                  aria-label={`Select sector ${s.name}`}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setActiveSlug(s.slug);
                    }
                  }}
                >
                  <circle cx={p.x} cy={p.y} r={14} fill="transparent" />
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r={isSelected ? 6 : 4}
                    fill={isSelected ? '#38bdf8' : '#fbbf24'}
                    stroke="#020617"
                    strokeWidth={1.5}
                  />
                  <text
                    x={labelPos.x}
                    y={labelPos.y}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    className={`font-mono text-[9.5px] font-bold ${
                      isSelected ? 'fill-cyan-300' : 'fill-slate-300'
                    }`}
                  >
                    {s.name}
                  </text>
                </g>
              );
            })}

            <text x={CX} y={CY - 6} textAnchor="middle" className="font-['Cinzel',serif] text-[13px] font-bold fill-slate-100">
              {activeSector?.name.toUpperCase()}
            </text>
            <text x={CX} y={CY + 12} textAnchor="middle" className="font-mono text-[9px] fill-cyan-300">
              SECTOR {activeSector?.index} / 12
            </text>
          </svg>
        </div>

        {activeSector && (
          <article className="lg:col-span-5 p-6 rounded-3xl surface border border-cyan-500/30 backdrop-blur-xl space-y-4">
            <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-widest">
              <span className="px-2.5 py-0.5 rounded-full bg-cyan-950/70 border border-cyan-500/40 text-cyan-300">
                SECTOR {activeSector.index}
              </span>
              <a
                href={`/sectors/${activeSector.slug}`}
                className="inline-flex items-center gap-1 text-cyan-300 hover:text-cyan-200"
              >
                <span>Open Full Treatise</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>

            <h2 className="font-['Cinzel',serif] text-3xl font-black text-slate-100">
              {activeSector.name}
            </h2>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              {activeSector.cyberneticDef}
            </p>

            <Latex math={activeSector.sheafEquation} />

            <div className="pt-2 flex flex-wrap gap-2">
              <a
                href={`/sectors/${activeSector.slug}`}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-cyan-400 text-slate-950 font-mono text-xs font-bold uppercase tracking-wider hover:bg-cyan-300 transition-colors"
              >
                <span>Inspect /sectors/{activeSector.slug}</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </article>
        )}
      </section>

      <section id="sector-grid" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {sectors.map((s) => (
          <a
            key={s.slug}
            href={`/sectors/${s.slug}`}
            className="group p-5 rounded-2xl surface border border-slate-800/90 hover:border-cyan-400/60 transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between font-mono text-[10px] text-slate-400 mb-1.5">
                <span className="text-cyan-300 font-bold">SECTOR {s.index}</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-cyan-300" />
              </div>
              <h3 className="font-['Cinzel',serif] text-lg font-bold text-slate-100 group-hover:text-cyan-300 transition-colors">
                {s.name}
              </h3>
              <p className="mt-1.5 text-xs text-slate-300 leading-relaxed">{s.humanInstrumentality}</p>
            </div>
            <div className="mt-4 pt-2.5 border-t border-slate-800/80 font-mono text-[10px] text-slate-400">
              Intersects: {s.intersections.join(' · ')}
            </div>
          </a>
        ))}
      </section>
    </div>
  );
};

export default SectorsView;
