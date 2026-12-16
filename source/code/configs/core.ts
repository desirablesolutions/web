/**
 * UNIFIED EDN MODULE SYSTEM — CORE
 * --------------------------------
 * The single config/data substrate. Every `.edn` file under `code/confs/` is
 * one module, named by its flat file (`confs/<name>.edn`):
 *
 *   views/         -> view-facing copy & settings   (hero, sections, faq, ...)
 *   models/        -> model specifications          (site, seo, ...)
 *   controllers/   -> controller configuration      (routes, assets, ...)
 *   data/          -> structured collections        (faq, pricing, ...)
 *   languages/     -> i18n dictionaries             (en, fr, ...)
 *
 * Modules may reference each other with template syntax anywhere a string
 * appears:
 *
 *   #[variables:brand:name]        -> plug a (nested) variable in place
 *   #[controllers/routes:layouts]  -> plug an entire map/vector
 *
 * and may embed special forms as tagged literals:
 *
 *   #ref variables:urls:gofundme   -> embed the referenced VALUE (any type)
 *   #enum active                   -> EnumSymbol for programmatic schemes
 *   #sym dark                      -> alias of #enum
 *
 * This file is pure TypeScript with no Vite globals, so the whole system runs
 * unchanged under `bun test`.
 */
import { parseEdn, stringifyEdn, TaggedForm, kebabToCamel } from '@/vendors/edn';
import type { Schema } from '@/vendors/validation';

export { parseEdn, stringifyEdn };

/* ---------------------------------------------------------------------------
 * Enum symbols — special forms for programmatic schemes
 * ------------------------------------------------------------------------- */

/**
 * A symbolic value declared as `#enum active` / `#sym dark` in a module.
 * Coerces to its name string (template interpolation, JSON) but survives as a
 * distinct token so programmatic schemes can match on it.
 */
export class EnumSymbol {
  readonly isEnumSymbol = true as const;
  constructor(public readonly name: string) {}
  toString(): string {
    return this.name;
  }
  toJSON(): string {
    return this.name;
  }
  valueOf(): string {
    return this.name;
  }
}

export const isEnumSymbol = (v: unknown): v is EnumSymbol => v instanceof EnumSymbol;

/* ---------------------------------------------------------------------------
 * Canonical key projection
 * ------------------------------------------------------------------------- */

/**
 * Deep-strip the parser's kebab-case key aliases, leaving only the canonical
 * camelCase keys. The TOML loader never exposed aliases, so conf-shaped data
 * passes through this before crossing serialization boundaries (API JSON,
 * structured data) to keep output byte-identical to the pre-EDN system.
 */
export function camelOnly<T>(value: T): T {
  if (Array.isArray(value)) return value.map(camelOnly) as unknown as T;
  if (value !== null && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [key, item] of Object.entries(value as Record<string, unknown>)) {
      if (key.includes('-')) continue;
      out[key] = camelOnly(item);
    }
    return out as T;
  }
  return value;
}

/* ---------------------------------------------------------------------------
 * Key-path access with kebab/camel tolerance
 * ------------------------------------------------------------------------- */

/** Walk a nested key path through maps, accepting both :kebab-key and :camelKey. */
function getIn(root: unknown, path: string[]): { found: true; value: unknown } | { found: false } {
  let node = root;
  for (const rawKey of path) {
    if (node === null || typeof node !== 'object') return { found: false };
    const camel = kebabToCamel(rawKey);
    const record = node as Record<string, unknown>;
    if (Object.prototype.hasOwnProperty.call(record, rawKey)) {
      node = record[rawKey];
    } else if (Object.prototype.hasOwnProperty.call(record, camel)) {
      node = record[camel];
    } else {
      return { found: false };
    }
  }
  return { found: true, value: node };
}

/* ---------------------------------------------------------------------------
 * Template reference syntax: #[module:segment:...]
 * ------------------------------------------------------------------------- */

const REF_IN_STRING = /#\[((?:[a-zA-Z0-9_](?:[a-zA-Z0-9_.\-\/]*[a-zA-Z0-9_])?)(?::[a-zA-Z0-9_](?:[a-zA-Z0-9_.\-]*[a-zA-Z0-9_])?)+)\]/g;

export class ModuleRefError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ModuleRefError';
  }
}

/* ---------------------------------------------------------------------------
 * The loader factory
 * ------------------------------------------------------------------------- */

export type ModuleFiles = Record<string, string>;
export type ModuleLookup = (moduleName: string) => unknown;
export interface LoadedModule<T = unknown> {
  name: string;
  data: T;
}

/** Infix used to distinguish the two halves of a resolution stack key. */
const STACK_SEP = ' \u2192 ';

export interface Loader {
  /** Module names, in declaration (path-sorted) order. */
  readonly names: string[];
  /** Raw EDN source of one module. */
  source(name: string): string;
  /** Parse + resolve one module (memoized). `schema` validates & types it. */
  load<T = unknown>(name: string, schema?: Schema<T>): T;
  /** Try loading by exact name first, then by unique basename. */
  loadFuzzy<T = unknown>(name: string, schema?: Schema<T>): T;
  /** Whether a module exists (exact or basename). */
  has(name: string): boolean;
}

export interface AppBundleMeta {
  schemaVersion: string;
  generatedAt: string;
  hash: string;
  moduleCount: number;
}

export interface BundleInit {
  loader: Loader;
  meta: AppBundleMeta;
}

/**
 * Build a module loader over a map of `{ 'about': '<edn source>' }` or pre-parsed
 * module trees (e.g. extracted from the generated `app.edn` bundle).
 */
export function createLoader(files: Record<string, unknown>): Loader {
  const memo = new Map<string, unknown>();
  const parsedMemo = new Map<string, unknown>();
  const resolving = new Set<string>();

  const names = Object.keys(files).sort();

  const resolveModuleName = (name: string): string => {
    if (files[name] !== undefined) return name;
    const hits = names.filter((n) => n === name || n.endsWith(`/${name}`));
    if (hits.length === 0) {
      throw new ModuleRefError(
        `[modules] Unknown module "${name}" — declared modules: ${names.join(', ')}`
      );
    }
    if (hits.length > 1) {
      throw new ModuleRefError(
        `[modules] Ambiguous module name "${name}" — matches: ${hits.join(', ')} (use a role-prefixed path)`
      );
    }
    return hits[0]!;
  };

  /**
   * Resolve a reference path `module:seg:seg...` to a value. Strings may
   * contain further references — those resolve recursively through `deep`.
   */
  const resolveRefValue = (
    segments: string[],
    stackKey: string,
    deep: (v: unknown, stackKey: string) => unknown
  ): unknown => {
    const [rawModuleName, ...keyPath] = segments;
    // Shorthand aliases `var` / `v` always target the shared `variables` module.
    const moduleName =
      rawModuleName === 'var' || rawModuleName === 'v' ? 'variables' : rawModuleName;
    const module = resolveModuleName(moduleName);
    const targetKey = `${module}#${keyPath.join(':')}`;
    if (resolving.has(targetKey)) {
      throw new ModuleRefError(
        `[modules] Circular reference detected: ${stackKey}${STACK_SEP}${targetKey}`
      );
    }
    const parsed = parseModuleRaw(module);
    if (keyPath.length === 0) return deep(parsed, stackKey);
    const hit = getIn(parsed, keyPath);
    if (!hit.found) {
      throw new ModuleRefError(
        `[modules] Reference "#[${segments.join(':')}]" misses key path in module "${module}"`
      );
    }
    return deep(hit.value, stackKey);
  };

  /** Deep-walk a parsed value, resolving string templates and special forms. */
  const deep = (value: unknown, stackKey: string): unknown => {
    if (typeof value === 'string') {
      // Whole-string reference plugs the raw value (number, vector, map...).
      const single = value.match(/^#\[((?:[a-zA-Z0-9_](?:[a-zA-Z0-9_.\-\/]*[a-zA-Z0-9_])?)(?::[a-zA-Z0-9_](?:[a-zA-Z0-9_.\-]*[a-zA-Z0-9_])?)+)\]$/);
      if (single) {
        return resolveRefValue(single[1]!.split(':'), stackKey, deep);
      }
      // Otherwise interpolate every reference into the string.
      return value.replace(REF_IN_STRING, (_whole, path: string) => {
        const resolved = resolveRefValue(path.split(':'), stackKey, deep);
        const plug =
          typeof resolved === 'string' ? resolved : (stringifyEdn(resolved) as string);
        if (plug === undefined) {
          throw new ModuleRefError(`[modules] Reference "#[${path}]" resolved to nothing`);
        }
        return plug.replace(/\n+/g, ' ');
      });
    }
    if (value instanceof TaggedForm) {
      // Bare template reference: #[module:key:path] — the reader surfaces it
      // as an empty-tag form whose value is the path as a one-element symbol
      // (colons do not terminate EDN symbols).
      if (value.tag === '' && Array.isArray(value.value)) {
        const segments = value.value.flatMap((segment) => String(segment).split(':'));
        return resolveRefValue(segments, stackKey, deep);
      }
      switch (value.tag) {
        case 'ref': {
          if (typeof value.value !== 'string') {
            throw new ModuleRefError(`[modules] #ref expects a "module:key:path" string, got ${stringifyEdn(value.value)}`);
          }
          return resolveRefValue(value.value.split(':'), stackKey, deep);
        }
        case 'enum':
        case 'sym': {
          if (typeof value.value !== 'string') {
            throw new ModuleRefError(`[modules] #${value.tag} expects a symbol name, got ${stringifyEdn(value.value)}`);
          }
          return new EnumSymbol(value.value);
        }
        default:
          throw new ModuleRefError(`[modules] Unknown special form "#${value.tag}" in ${stackKey}`);
      }
    }
    if (Array.isArray(value)) {
      return value.map((item) => deep(item, stackKey));
    }
    if (value instanceof Date) {
      return value;
    }
    if (value !== null && typeof value === 'object') {
      const out: Record<string, unknown> = {};
      for (const [key, item] of Object.entries(value as Record<string, unknown>)) {
        out[key] = deep(item, stackKey);
      }
      return out;
    }
    return value;
  };

  /** Parse (without memo) — template refs inside resolve against siblings. */
  function parseModuleRaw(module: string): unknown {
    const hit = parsedMemo.get(module);
    if (hit !== undefined) return hit;
    const raw = files[module];
    if (raw === undefined) {
      throw new ModuleRefError(`[modules] Missing module "${module}"`);
    }
    const stackKey = module;
    if (resolving.has(stackKey)) {
      throw new ModuleRefError(`[modules] Circular module reference at "${stackKey}"`);
    }
    resolving.add(stackKey);
    try {
      const ast = typeof raw === 'string' ? parseEdn(raw) : raw;
      const parsed = deep(ast, stackKey);
      parsedMemo.set(module, parsed);
      return parsed;
    } finally {
      resolving.delete(stackKey);
    }
  }

  const loader: Loader = {
    names,
    source(name) {
      const resolved = resolveModuleName(name);
      const raw = files[resolved]!;
      return typeof raw === 'string' ? raw : stringifyEdn(raw);
    },
    load<T>(name: string, schema?: Schema<T>): T {
      const resolved = resolveModuleName(name);
      if (memo.has(resolved)) return memo.get(resolved) as T;
      const parsed = parseModuleRaw(resolved);
      const value = schema ? schema.parse(parsed) : parsed;
      memo.set(resolved, value);
      return value as T;
    },
    loadFuzzy<T>(name: string, schema?: Schema<T>): T {
      return loader.load<T>(resolveModuleName(name), schema);
    },
    has(name: string): boolean {
      try {
        resolveModuleName(name);
        return true;
      } catch {
        return false;
      }
    },
  };

  return loader;
}

/**
 * Initialize the entire conf subsystem from a single generated `app.edn`
 * bundle string. Parses `app.edn` once, extracts its `:meta` block
 * (`schemaVersion`, `generatedAt`, `hash`, `moduleCount`), and builds the
 * lazy ref-resolving `Loader` over every declared module key.
 */
export function createBundleLoader(appEdnRaw: string): BundleInit {
  const bundle = parseEdn(appEdnRaw) as Record<string, unknown>;
  const rawMeta = (bundle.meta ?? {}) as Record<string, unknown>;
  const meta: AppBundleMeta = {
    schemaVersion: String(rawMeta.schemaVersion ?? '1.0.0'),
    generatedAt: String(rawMeta.generatedAt ?? ''),
    hash: String(rawMeta.hash ?? ''),
    moduleCount: Number(rawMeta.moduleCount ?? 0),
  };

  // Keep canonical kebab-case module keys (skip `:meta` and camelCase parser aliases).
  const kebabKeys = new Set(Object.keys(bundle).filter((k) => k.includes('-')));
  const camelAliases = new Set(
    Array.from(kebabKeys).map((k) => k.replace(/-([a-z0-9])/g, (_, c: string) => c.toUpperCase())),
  );

  const modules: Record<string, unknown> = {};
  for (const [key, val] of Object.entries(bundle)) {
    if (key === 'meta' || camelAliases.has(key)) continue;
    modules[key] = val;
  }

  return { loader: createLoader(modules), meta };
}
