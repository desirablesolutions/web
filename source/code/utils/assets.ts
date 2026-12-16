/**
 * ASSETS LOADER
 * -------------
 * The single programmatic entry point for every public asset URL in the app.
 *
 * The manifest (`models/confs/assets.toml`) is a flat LIST of rows, each
 * addressed by its NAME and grouped by TAGS:
 *
 *   import { asset, assetsByTag } from '@/utils/assets';
 *   <img src={asset('logo')} />            // by name
 *   const nebulas = assetsByTag('nebula'); // by tag, in manifest order
 *   frame(12);                             // templated scroll-movie frame
 *
 * Nothing in the app should hardcode an `/assets/...` string: every consumer
 * imports from here, so a moved file only has to be renamed in one place.
 */
import { loadModule } from '@/configs/configs';

interface AssetEntryRaw {
  name: string;
  tags: string[];
  src: string;
}

interface AssetsManifestRaw {
  asset?: AssetEntryRaw[];
  frame?: { pattern?: string };
}

/** One declared asset row: addressed by `name`, grouped by `tags`. */
export interface AssetEntry {
  name: string;
  tags: string[];
  src: string;
}

const manifest = loadModule<AssetsManifestRaw>('assets');

/** The manifest as a list, in declared order. */
export const assetList: AssetEntry[] = (manifest.asset ?? []).map(
  ({ name, tags, src }) => ({ name, tags: tags ?? [], src })
);

/** Name-keyed index (single pass, build-time only). */
const byName = new Map<string, AssetEntry>(assetList.map((entry) => [entry.name, entry]));

/** Every declared asset, filtered by tag, in manifest order. */
export function assetsByTag(tag: string): AssetEntry[] {
  return assetList.filter((entry) => entry.tags.includes(tag));
}

/** Resolve one asset URL by its manifest name. */
export function asset(name: string): string {
  const entry = byName.get(name);
  if (!entry) {
    throw new Error(`[assets] Unknown asset name "${name}" — add row to models/confs/assets.toml`);
  }
  return entry.src;
}

/** Resolve an asset name, falling back when it is not declared. */
export function assetOr(name: string, fallback: string): string {
  return byName.get(name)?.src ?? fallback;
}

/**
 * Build a numbered asset URL from the manifest's frame pattern.
 *
 * @example frame(12) // '/images/orion-frames/frame_012.jpg'
 */
export function frame(index: number, pad = 3): string {
  const pattern = manifest.frame?.pattern;
  if (!pattern) {
    throw new Error('[assets] No [frame] pattern declared in models/confs/assets.toml');
  }
  return pattern.replace('{index}', String(index).padStart(pad, '0'));
}
