import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { routeList } from '@/routes';
import { site } from '@/configs/confs';

export const prerender = true;

/**
 * JSON Feed 1.1 (/feed.json) — machine-readable syndication feed for P2P
 * aggregators, Matrix/Fediverse bots, RSS readers, and search crawlers.
 */
export const GET: APIRoute = async ({ site: astroSite }) => {
  const origin = (astroSite?.toString() ?? site.url ?? 'https://joinlogos.club').replace(/\/$/, '');
  const posts = await getCollection('blog');

  const items = [
    ...posts.map((p) => ({
      id: `${origin}/journal/${p.id}`,
      url: `${origin}/journal/${p.id}`,
      title: p.data.title,
      summary: p.data.description,
      date_published: p.data.pubDate.toISOString(),
      tags: p.data.tags ?? [],
      authors: [{ name: p.data.author ?? 'WHOISAREPO?' }],
    })),
    ...routeList.slice(0, 40).map((r) => ({
      id: `${origin}${r.path}`,
      url: `${origin}${r.path}`,
      title: r.title ?? r.id,
      summary: r.description ?? r.title ?? r.path,
      tags: ['logos-os', 'sovereign-computing', 'open-source'],
    })),
  ];

  const payload = {
    version: 'https://jsonfeed.org/version/1.1',
    title: 'LOGOS-OS // Sovereign Operating System & Public Digital Infrastructure',
    home_page_url: origin,
    feed_url: `${origin}/feed.json`,
    description: site.description,
    authors: [{ name: 'WHOISAREPO?', url: origin }],
    language: 'en',
    items,
  };

  return new Response(JSON.stringify(payload, null, 2), {
    headers: {
      'Content-Type': 'application/feed+json; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
};
