import type { APIRoute } from 'astro';
import { routeList } from '@/routes';
import { site } from '@/configs/confs';

export const prerender = true;

/**
 * Root /llms.txt — canonical AI/LLM & bot discovery index for LOGOS-OS.
 * Exposes all routes, 50-app Big Tech replacement categories, DCO governance,
 * open finance ledger, and P2P syndication endpoints.
 */
export const GET: APIRoute = ({ site: astroSite }) => {
  const origin = (astroSite?.toString() ?? site.url ?? 'https://joinlogos.club').replace(/\/$/, '');

  const lines = [
    '# LOGOS-OS (WHOISAREPO?) — Sovereign Operating System & Public Digital Infrastructure',
    `> ${site.description}`,
    '',
    '## Core Mission & High-Signal Topics',
    '- Local-first, zero-telemetry open-source alternative to Apple, Microsoft, Google, Amazon (AWS), Meta, Netflix, Notion, Obsidian, Salesforce, Slack, Monday.com, Jira, Asana, and Google Workspace.',
    '- Distributed Cybernetic Organization (DCO) constitution with balanced value graph, binding Big-Tech boycott, and public open finance ledger (/finance) with capped ~$30,000/yr founder living stipend.',
    '- 12 Sectors of Human Control, 30+ intellectual lineage dossiers (Bateson, Lacan, Marx, Popper, Zunger, Shannon, Wiener, Beer, Turing, Toussaint Louverture), and global human-rights crisis atlas (/world).',
    '',
    '## Machine-Readable & P2P Discovery Endpoints',
    `- Full .love Agent Synthesis: ${origin}/agents/llms.txt`,
    `- RSS 2.0 Feed: ${origin}/rss.xml`,
    `- JSON Feed 1.1: ${origin}/feed.json`,
    `- P2P & Federated Manifest (Matrix / ActivityPub / Nostr / ATProto): ${origin}/p2p.json`,
    `- XML Sitemap: ${origin}/sitemap-index.xml`,
    '',
    `## Complete Route Index (${routeList.length} Routes)`,
    ...routeList.map((r) => `- [${r.title ?? r.id}](${origin}${r.path}): ${r.description ?? r.path}`),
    '',
  ];

  return new Response(lines.join('\n'), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
};
