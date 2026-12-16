import type { APIRoute } from 'astro';
import agentsJson from '@/content/agents.json';
import sectorsJson from '@/content/sectors.json';
import { routeList } from '@/routes';
import { appMeta } from '@/configs/loader';
import { site, profile } from '@/configs/confs';

/**
 * GET /agents/llms.txt
 * Programmatically concatenates all /agents principles, drop-in assets,
 * route topology, 12 Sectors, and media manifest into a single canonical
 * `.love` syntax program for direct LLM / agent ingestion.
 */
export const GET: APIRoute = () => {
  const siteUrl = site.url.replace(/\/$/, '');
  const principlesBlock = agentsJson.principles
    .map(
      (p) =>
        `    [:${p.code.toLowerCase()} {:title ${JSON.stringify(p.title)} :summary <::text ${p.summary}>}]`,
    )
    .join('\n');

  const assetsBlock = agentsJson.assets
    .map(
      (a) =>
        `    [:${a.id}\n      {:category ${JSON.stringify(a.category)}\n       :filename ${JSON.stringify(a.filename)}\n       :title ${JSON.stringify(a.title)}\n       :body <::source\n${a.content}\n>}]`,
    )
    .join('\n');

  const sectorsBlock = sectorsJson.sectors
    .map(
      (s) =>
        `    [:${s.slug} {:index ${JSON.stringify(s.index)} :route "/sectors/${s.slug}" :roles [${s.relatedRoles.map((r) => `:${r}`).join(' ')}]}]`,
    )
    .join('\n');

  const mediaBlock = [
    `    [:logo-svg       {:url "${siteUrl}/assets/logos.svg" :role ::brand-mark}]`,
    `    [:logo-animated  {:url "${siteUrl}/assets/logos.animated.svg" :role ::living-triquetra}]`,
    `    [:hero-keyart    {:url "${siteUrl}/assets/hero.png" :role ::og-hero}]`,
    `    [:banner-keyart  {:url "${siteUrl}/assets/banner.png" :role ::social-banner}]`,
    `    [:galaxy-field   {:url "${siteUrl}/assets/milky-way-galaxy.webp" :role ::ambient-backdrop}]`,
    `    [:orb-wireframe  {:url "${siteUrl}/assets/orb-wireframe.svg" :role ::manifold-diagram}]`,
  ].join('\n');

  const routesBlock = routeList
    .map((r) => `    {:id ${JSON.stringify(r.id)} :path ${JSON.stringify(r.path)}}`)
    .join('\n');

  const program = `@Namespace[logos:agents:llms]

[#program logos-os-agent-synthesis
  [:meta {
    :site "${siteUrl}"
    :version "${profile.version}"
    :bundle-sha256 "${appMeta.hash}"
    :route-count ${routeList.length}
    :format "text/plain; charset=utf-8 (.love invariant program)"
  }]

  [:axioms [
${principlesBlock}
  ]]

  [:assets [
${assetsBlock}
  ]]

  [:sectors [
${sectorsBlock}
  ]]

  [:media [
${mediaBlock}
  ]]

  [:routes [
${routesBlock}
  ]]
]
`;

  return new Response(program, {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
};
