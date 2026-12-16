/**
 * TELEMETRY endpoint — a physical shell over its `routes/data.ts` row.
 * All behaviour (status, cache, envelope) lives in the route layer.
 */
import type { APIRoute } from 'astro';
import { INITIAL_TELEMETRY } from '@/utils/data';
import { jsonRoute, dataRoutes } from '@/api/data';

export const GET: APIRoute = jsonRoute(dataRoutes.telemetry, () => ({
  status: 'success',
  data: {
    ...INITIAL_TELEMETRY,
    lastUpdated: new Date().toISOString(),
  },
}));
