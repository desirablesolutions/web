import type { APIRoute } from 'astro';
import { jsonRoute, dataRoutes } from '@/api/data';
import { PRICING_TIERS } from '@/utils/data';
import { pricing as pricingConf } from '@/configs/confs';

export const GET: APIRoute = jsonRoute(dataRoutes.payment, () => {
  return {
    membershipBaseUrl: pricingConf.membership.baseUrl,
    tiers: PRICING_TIERS,
    currency: 'USD',
  };
});
