/**
 * DATA ROUTES
 * -----------
 * The programmatic endpoint table. Every autonomous data endpoint is one row,
 * declared as controller configuration in `models/edn/controllers/endpoints.edn`
 * and composed here through `jsonRoute` — the `pages/api/*.json.ts` shells
 * contain no logic of their own.
 *
 * Add an endpoint by adding a row to the `.edn` table and a two-line page file,
 * never a switch.
 */
import type { APIRoute } from 'astro';
import { loadModule } from '@/configs/configs';

export interface DataRoute {
  /** Stable conf id, reused as the physical file name (`<id>.json.ts`). */
  id: string;
  /** Public URL path of the endpoint. */
  path: string;
  /** Cache-control header applied on success responses. */
  cacheControl: string;
  /** One-line description surfaced in diagnostics and API self-descriptions. */
  description: string;
}

export const dataRoutes: Record<'telemetry' | 'share' | 'account' | 'payment', DataRoute> =
  loadModule('endpoints');

/**
 * Compose a route row into a live JSON endpoint. Handlers are simple data
 * builders; this wrapper owns status, content-type and cache policy so every
 * endpoint behaves identically.
 */
export function jsonRoute(
  route: DataRoute,
  build: (context: { url: URL }) => unknown
): APIRoute {
  const GET: APIRoute = async ({ url }) => {
    const payload = build({ url });
    return new Response(JSON.stringify(payload), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': route.cacheControl,
      },
    });
  };
  return GET;
}
