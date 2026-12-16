/**
 * SHARE endpoint — a physical shell over its `routes/data.ts` row.
 * All behaviour (status, cache, envelope) lives in the route layer.
 */
import type { APIRoute } from 'astro';
import { asset } from '@/utils/assets';
import { jsonRoute, dataRoutes } from '@/api/data';
import { site } from '@/configs/confs';

export const GET: APIRoute = jsonRoute(dataRoutes.share, ({ url }) => {
  const donor = url.searchParams.get('donor') || 'A Visionary Supporter';
  return {
    title: 'I just helped save a life. The Universe is watching.',
    description: `${donor} ignited an eternal star in the Arquilian Galaxy to support the terminally ill founder of LOGOS-OS.`,
    ogImage: asset('og-cover'),
    campaignUrl: site.social.donation,
  };
});
