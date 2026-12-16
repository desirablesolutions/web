/**
 * API — INTERNAL HTTP LAYER
 * --------------------------
 * The single public face of the app's autonomous JSON endpoints and the
 * DI container that backs them.
 *
 *   import { api } from '@/api';            // DI container
 *   import { dataRoutes, jsonRoute } from '@/api'; // endpoint schema + helper
 */
export { api } from './container';
export { dataRoutes, jsonRoute } from './data';
export type { DataRoute } from './data';
