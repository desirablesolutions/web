import { type ComponentType } from 'react';

const modules = import.meta.glob('../ui/screens/*/*.tsx', { eager: true }) as Record<
  string,
  { default?: ComponentType } & Record<string, unknown>
>;

const cache = new Map<string, ComponentType>();

/**
 * Filesystem screen registry. Screens are resolved synchronously by
 * slug (`ui/screens/<slug>/<file>.tsx`) so SSR HTML and client hydration
 * match 100% on the first cold/3G load without `<Suspense fallback={null}>`
 * tearing down or blanking server-rendered content while waiting for a chunk.
 */
export function getScreen(slug: string): ComponentType {
  const hit = cache.get(slug);
  if (hit) return hit;
  const needle = `ui/screens/${slug}/`;
  const path = Object.keys(modules).find((p) => p.includes(needle));
  if (!path) throw new Error(`[registry] No screen for slug "${slug}" in ui/screens/`);
  const mod = modules[path];
  if (!mod || typeof mod.default !== 'function') {
    throw new Error(`[registry] Screen "${slug}" has no default export (ui/screens/${slug}/)`);
  }
  const View = mod.default as ComponentType;
  cache.set(slug, View);
  return View;
}
