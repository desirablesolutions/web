import type { APIRoute } from 'astro';
import { site } from '@/configs/confs';

export const prerender = true;

/**
 * P2P, Matrix, Fediverse & Bot Discovery Manifest (/p2p.json)
 * Standardizes federated & decentralized crawler endpoints for LOGOS-OS.
 */
export const GET: APIRoute = ({ site: astroSite }) => {
  const origin = (astroSite?.toString() ?? site.url ?? 'https://joinlogos.club').replace(/\/$/, '');

  const manifest = {
    protocol: 'logos-p2p-discovery/v1',
    name: 'LOGOS-OS (WHOISAREPO?)',
    url: origin,
    version: site.machVersion ?? 'M1-v0.0.5',
    syndication: {
      rss: `${origin}/rss.xml`,
      jsonFeed: `${origin}/feed.json`,
      sitemap: `${origin}/sitemap-index.xml`,
      llmsTxt: `${origin}/llms.txt`,
      agentsLoveSpec: `${origin}/agents/llms.txt`,
    },
    federation: {
      matrix: '#logos-os:matrix.org',
      activityPub: 'https://fosstodon.org/@logos_os',
      atProto: 'https://bsky.app/profile/logos-os.bsky.social',
      nostr: 'logos-os@joinlogos.club',
      git: 'https://github.com/logos-os',
    },
    replaces: [
      'Apple iCloud', 'Microsoft 365', 'Google Workspace', 'Amazon AWS', 'Meta',
      'Notion', 'Obsidian', 'Salesforce', 'Slack', 'Monday.com', 'Jira', 'Asana',
    ],
    license: 'Open-Source Defensive Copyleft · Zero Telemetry · Public Digital Infrastructure',
  };

  return new Response(JSON.stringify(manifest, null, 2), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
      'Access-Control-Allow-Origin': '*',
    },
  });
};
