import type { APIRoute } from 'astro';
import { jsonRoute, dataRoutes } from '@/api/data';
import { api } from '@/api/container';

export const GET: APIRoute = jsonRoute(dataRoutes.account, () => {
  return api.get('account').getAccount();
});
