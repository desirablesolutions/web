import React from 'react';
import { confSurface, resolveContentSource } from '@/configs/surface';
import { globalStyles, viewStyles } from '@/configs/styles';
import { useIcon } from '@/ui/components/icons';
import { asset } from '@/utils/assets';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Globe2,
  ShieldCheck,
} from 'lucide-react';

export interface RoleUseCase {
  slug: string;
  sector: string;
  badge: string;
  icon: string;
  title: string;
  tagline: string;
  humanStory: string;
  dailyWorkflows: string[];
  offlineCapabilities: string[];
}

interface RolesContent {
  badge: string;
  titleLead: string;
  titleAccent: string;
  subtitle: string;
  backLabel: string;
  workflowsHeading: string;
  capabilitiesHeading: string;
  ctaPrimaryLabel: string;
  ctaPrimaryHref: string;
  ctaSecondaryLabel: string;
  ctaSecondaryHref: string;
}

const rolesView = confSurface.resolveView<RolesContent>('roles');
const sectorsDataset = resolveContentSource<{
  sectors: Array<{ slug: string; name: string; relatedRoles: string[] }>;
}>('sectors');

function sectorsForRole(roleSlug: string) {
  return (sectorsDataset.sectors ?? []).filter((s) => s.relatedRoles.includes(roleSlug));
}
const rolesData = resolveContentSource<{ roles: RoleUseCase[] }>('roles');

export interface RolesViewProps {
  content?: RolesContent;
  routePath?: string;
}

export const RolesView: React.FC<RolesViewProps> = ({
  content = rolesView.props,
  routePath,
}) => {
  const roles = rolesData.roles ?? [];
  const vStyle = viewStyles('roles');

  // Determine active role sub-route from SSR routePath or client pathname
  const currentPath =
    routePath ??
    (typeof window !== 'undefined' ? window.location.pathname : '/roles');
  const segments = currentPath.replace(/^\/+|\/+$/g, '').split('/');
  const activeSlug = segments[0] === 'roles' && segments[1] ? segments[1] : null;
  const activeIndex = activeSlug ? roles.findIndex((r) => r.slug === activeSlug) : -1;
  const activeRole = activeIndex >= 0 ? roles[activeIndex] : null;

  /* ── Sub-Route Detail Template (/roles/<slug>) ── */
  if (activeRole) {
    const Icon = useIcon(activeRole.icon, Globe2) ?? Globe2;
    const prevRole = roles[(activeIndex - 1 + roles.length) % roles.length];
    const nextRole = roles[(activeIndex + 1) % roles.length];

    return (
      <div className={vStyle.shell}>
        {/* Top Breadcrumb + Prev/Next Switcher */}
        <div className="pt-2 sm:pt-6 pb-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 mb-8">
          <a
            href="/roles"
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl surface border border-slate-700/70 hover:border-slate-400/60 font-mono text-xs text-slate-300 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{content.backLabel}</span>
          </a>

          <div className="flex items-center gap-2 font-mono text-[11px]">
            <a
              href={`/roles/${prevRole.slug}`}
              className="px-3 py-1.5 rounded-xl surface border border-slate-700/70 text-slate-300 hover:text-white transition-colors"
            >
              ← {prevRole.sector} {prevRole.badge}
            </a>
            <a
              href={`/roles/${nextRole.slug}`}
              className="px-3 py-1.5 rounded-xl surface border border-slate-700/70 text-slate-300 hover:text-white transition-colors"
            >
              {nextRole.sector} {nextRole.badge} →
            </a>
          </div>
        </div>

        {/* Asymmetrical Editorial Header */}
        <header className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-12">
          <div className="lg:col-span-8">
            <div className={`${globalStyles.badgePill} mb-5`}>
              <img
                src={asset('logo')}
                alt=""
                className="w-3.5 h-3.5 object-contain"
              />
              <span>
                SECTOR {activeRole.sector} · {activeRole.badge}
              </span>
            </div>

            <h1 className={globalStyles.displayH1}>{activeRole.title}</h1>

            <p className={`mt-4 ${globalStyles.proseLead} max-w-2xl`}>
              {activeRole.tagline}
            </p>
          </div>

          <div className="lg:col-span-4 flex lg:justify-end">
            <div className="w-24 h-24 rounded-2xl surface border border-slate-700/70 flex items-center justify-center">
              <Icon className="w-11 h-11 text-cyan-300" />
            </div>
          </div>
        </header>

        {/* Human Story Callout */}
        <section className={`${globalStyles.panel} p-6 sm:p-8 mb-10`}>
          <div className={`${globalStyles.monoMeta} mb-2`}>REAL-WORLD CONTEXT</div>
          <p className="font-serif text-lg sm:text-xl text-slate-100 leading-relaxed">
            {activeRole.humanStory}
          </p>
        </section>

        {/* 2-Column Editorial Breakdown: Workflows + Offline Capabilities */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-12">
          <section className={`lg:col-span-7 ${globalStyles.panel} p-6 sm:p-8`}>
            <h2 className={`${globalStyles.displayH2} mb-5`}>
              {content.workflowsHeading}
            </h2>
            <ol className="space-y-4">
              {activeRole.dailyWorkflows.map((wf, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-3.5 p-4 rounded-xl surface border border-slate-800/80"
                >
                  <span className="font-mono text-xs font-bold text-cyan-300 mt-0.5 shrink-0">
                    0{idx + 1}
                  </span>
                  <span className="text-sm sm:text-base text-slate-200 leading-relaxed">
                    {wf}
                  </span>
                </li>
              ))}
            </ol>
          </section>

          <section className={`lg:col-span-5 ${globalStyles.panel} p-6 sm:p-8 flex flex-col justify-between`}>
            <div>
              <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-emerald-300 mb-4">
                <ShieldCheck className="w-4 h-4" />
                <span>{content.capabilitiesHeading}</span>
              </div>
              <ul className="space-y-3">
                {activeRole.offlineCapabilities.map((cap, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 text-sm text-slate-200 leading-relaxed"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{cap}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8 pt-5 border-t border-slate-800/80 space-y-4">
              {sectorsForRole(activeRole.slug).length > 0 && (
                <div>
                  <div className="font-mono text-[10px] uppercase tracking-widest text-amber-300 mb-2">
                    Connected Sectors of Human Control
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {sectorsForRole(activeRole.slug).map((sec) => (
                      <a
                        key={sec.slug}
                        href={`/sectors/${sec.slug}`}
                        className="inline-flex items-center gap-1 px-3 py-1 rounded-full surface border border-amber-500/35 hover:border-cyan-400/60 font-mono text-[11px] text-amber-200 hover:text-cyan-300 transition-colors"
                      >
                        <span>{sec.name}</span>
                        <ArrowRight className="w-3 h-3" />
                      </a>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex flex-wrap gap-2.5">
                <a href={content.ctaPrimaryHref} className={globalStyles.btnPrimary}>
                  <span>{content.ctaPrimaryLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
                <a href={content.ctaSecondaryHref} className={globalStyles.btnGhost}>
                  <span>{content.ctaSecondaryLabel}</span>
                </a>
              </div>
            </div>
          </section>
        </div>

        {/* All Sectors Quick Jump Rail */}
        <nav aria-label="Explore other human sectors" className="pt-6 border-t border-slate-800/80">
          <div className={`${globalStyles.monoMeta} mb-3`}>EXPLORE ALL 12 SECTORS</div>
          <div className="flex flex-wrap gap-2">
            {roles.map((r) => {
              const isCurrent = r.slug === activeRole.slug;
              return (
                <a
                  key={r.slug}
                  href={`/roles/${r.slug}`}
                  className={`px-3 py-1.5 rounded-xl font-mono text-xs transition-colors ${
                    isCurrent
                      ? 'bg-slate-100 text-slate-950 font-bold'
                      : 'surface border border-slate-700/70 text-slate-300 hover:text-white'
                  }`}
                >
                  {r.sector} · {r.badge}
                </a>
              );
            })}
          </div>
        </nav>
      </div>
    );
  }

  /* ── Index Directory (/roles) ── */
  return (
    <div className={vStyle.shell}>
      <header className="pt-5 sm:pt-8 pb-10 border-b border-slate-800/80 mb-10">
        <div className={`${globalStyles.badgePill} mb-5`}>
          <img src={asset('logo')} alt="" className="w-3.5 h-3.5 object-contain" />
          <span>{content.badge}</span>
        </div>
        <h1 className={globalStyles.displayH1}>
          {content.titleLead}{' '}
          <span className="bg-gradient-to-r from-slate-100 via-cyan-300 to-amber-300 bg-clip-text text-transparent">
            {content.titleAccent}
          </span>
        </h1>
        <p className={`mt-4 ${globalStyles.proseLead} max-w-3xl`}>
          {content.subtitle}
        </p>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {roles.map((role) => {
          const Icon = useIcon(role.icon, Globe2) ?? Globe2;
          return (
            <a
              key={role.slug}
              href={`/roles/${role.slug}`}
              className={`group ${globalStyles.card} p-6 flex flex-col justify-between hover:-translate-y-1`}
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="w-11 h-11 rounded-xl surface border border-slate-700/70 flex items-center justify-center text-cyan-300 group-hover:scale-105 transition-transform">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="font-mono text-[10px] uppercase tracking-widest text-slate-400">
                    /{role.sector} · {role.badge}
                  </span>
                </div>

                <h2 className="font-['Cinzel',serif] text-lg font-bold text-slate-100 mb-2">
                  {role.title}
                </h2>
                <p className="text-sm text-slate-300 leading-relaxed">
                  {role.tagline}
                </p>
              </div>

              <div className="mt-5 pt-3.5 border-t border-slate-800/70 flex items-center justify-between font-mono text-[11px] text-cyan-300">
                <span>View use cases</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </div>
            </a>
          );
        })}
      </div>
    </div>
  );
};

export default RolesView;
