/**
 * APP CONF SURFACE
 * ----------------
 * Wires the isolated `@/libs/conf` library to the site's EDN loader adapter
 * and default controller action registry (`#[namespace::action]`).
 */
import { createConfSurface, createLoaderAdapter } from '@/libs/conf';
import { loader } from '@/configs/loader';
import theoryJson from '@/content/theory.json';
import worldJson from '@/content/world.json';
import rolesJson from '@/content/roles.json';
import updatesJson from '@/content/updates.json';
import citationsJson from '@/content/citations.json';
import sectorsJson from '@/content/sectors.json';
import merchJson from '@/content/merch.json';
import platformJson from '@/content/platform.json';
import agentsJson from '@/content/agents.json';
import governanceJson from '@/content/governance.json';
import competitorsJson from '@/content/competitors.json';
import usecasesJson from '@/content/usecases.json';
import actionJson from '@/content/action.json';
import contributorsJson from '@/content/contributors.json';
import brandJson from '@/content/brand.json';
import mediaJson from '@/content/media.json';
import roadmapJson from '@/content/roadmap.json';
import fundingJson from '@/content/funding.json';
import financeJson from '@/content/finance.json';
import movementJson from '@/content/movement.json';

export const ednAdapter = createLoaderAdapter({
  name: 'edn',
  has: (id) => loader.has(id),
  load: (id) => loader.load(id),
  keys: () => loader.names,
});

export const confSurface = createConfSurface({
  adapters: [ednAdapter],
});

/** Indexed JSON content sources referenced by ViewConfIR `:data {:source "content/..."}`. */
const contentModules: Record<string, unknown> = {
  'content/theory.json': theoryJson,
  'content/world.json': worldJson,
  'content/roles.json': rolesJson,
  'content/updates.json': updatesJson,
  'content/citations.json': citationsJson,
  'content/sectors.json': sectorsJson,
  'content/merch.json': merchJson,
  'content/platform.json': platformJson,
  'content/agents.json': agentsJson,
  'content/governance.json': governanceJson,
  'content/competitors.json': competitorsJson,
  'content/usecases.json': usecasesJson,
  'content/action.json': actionJson,
  'content/contributors.json': contributorsJson,
  'content/brand.json': brandJson,
  'content/media.json': mediaJson,
  'content/roadmap.json': roadmapJson,
  'content/funding.json': fundingJson,
  'content/finance.json': financeJson,
  'content/movement.json': movementJson,
};

/**
 * Resolve the external content data source declared in a ViewConfIR module's
 * `:data {:source "content/<name>.json"}` metadata — keeping UI screens 100%
 * decoupled from concrete file paths.
 */
export function resolveContentSource<T>(moduleName: string): T {
  const ir = confSurface.getIR(moduleName);
  const source = (ir.data as Record<string, unknown> | undefined)?.source;
  if (typeof source !== 'string' || !source) {
    throw new Error(`[surface] Module "${moduleName}" declares no :data :source`);
  }
  const normalized = source.replace(/^\.?\//, '');
  if (!(normalized in contentModules)) {
    throw new Error(`[surface] Content source "${source}" for "${moduleName}" not found in code/content/`);
  }
  return contentModules[normalized] as T;
}

export default confSurface;
