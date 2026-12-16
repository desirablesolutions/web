/**
 * ROUTES
 * ------
 * The route registry backed by `confs/routes.edn`: one entry per page, keyed
 * by route name (`id`).
 *
 *  - landing/composite rows declare `:screens` — ordered screen registry slugs
 *  - detail rows carry `:name` — a single screen registry slug
 *  - rows with `:nav` are the primary-navigation entries
 *
 * This module is pure composition over the conf — no component imports, no
 * hardcoded route names, no branching. Add a page by adding a route row + a
 * screen file, never a switch.
 */
import { routesConf } from '@/configs/confs';
import type { RouteRow, RouteWaypoint } from '@/types/confs';

/** Route registry keyed by route name (`id`), populated from `confs/routes.edn`. */
export const routeRegistry: ReadonlyMap<string, RouteRow> = new Map(
  routesConf.routes.map((route) => [route.id, route]),
);

/** All registered routes in declaration order. */
export const routeList: RouteRow[] = Array.from(routeRegistry.values());

/** Look up one route row from the registry by its route name. */
export const getRoute = (name: string): RouteRow => {
  const route = routeRegistry.get(name);
  if (!route) throw new Error(`[routes] Unknown route "${name}"`);
  return route;
};

/** Ordered screen registry slugs for any route (supports single-screen and composite routes). */
export const screensFor = (route: RouteRow): string[] =>
  route.screens ?? (route.name ? [route.name] : []);

/** All routes rendered by the catch-all page (any registered route with at least one screen). */
export const screenRoutes = routeList.filter((r) => screensFor(r).length > 0);

/** Routes that appear in primary navigation, ordered. */
export const navRoutes = routeList
  .filter((r) => r.nav)
  .sort((a, b) => a.nav!.order - b.nav!.order);

/** Main region class for a route's layout layer, per the conf. */
export const mainClassFor = (route: RouteRow): string =>
  (routesConf.layouts[route.layout ?? 'agency'] ?? routesConf.layouts.agency)?.mainClass ?? 'relative w-full overflow-x-clip';

/** Catch-all `slug` param for a route path ("/" -> undefined). */
export const slugFor = (path: string): string | undefined => path.replace(/^\//, '') || undefined;

/** Primary screen registry slug for a route. */
export const screenSlugFor = (route: RouteRow): string => screensFor(route)[0]!;

/** Conf href for a route name. */
export const hrefFor = (name: string): string => getRoute(name).path;

/** Scroll rail waypoints for a route (lookup by route name or path). */
export const waypointsFor = (nameOrPath: string): RouteWaypoint[] => {
  const byName = routeRegistry.get(nameOrPath);
  if (byName) return byName.waypoints ?? [];
  const normalized = nameOrPath === '/' ? '/' : nameOrPath.replace(/\/+$/, '');
  const byPath = routeList.find((r) => r.path === normalized);
  return byPath?.waypoints ?? [];
};

/** Non-nav destinations used by feeds and deep links. */
export const utilityRoutes = {
  journalPost: (slug: string) => `${hrefFor('journal')}/${slug}`,
};
