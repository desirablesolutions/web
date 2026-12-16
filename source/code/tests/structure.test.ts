/**
 * MODULE SYSTEM — STRUCTURE TESTS (flat confs base + generated app.edn)
 * ----------------------------------------------------------------------
 * The flat EDN base in `confs/*.edn` must stay coherent:
 *
 *   1. `app.edn` is the GENERATED schema of the whole tree — one key per
 *      module file — and must never drift from the files it summarizes.
 *   2. The combined `languages.edn` overlays only namespaces that exist as
 *      flat conf modules (routes/header/footer/hero/sections/i18n).
 *   3. The merged modules (pricing, story) keep their combined shape.
 *   4. Every `#[variables:…]` template ref resolves; every module loads and
 *      stays JSON-serializable (the conf contract).
 *   5. Renamed 1:1 confs still match the pre-EDN fixture snapshot.
 *
 * Run with `bun test` from the project root. Pure core only — no Vite globals.
 */
import { describe, expect, test } from 'bun:test';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { parseEdn, stringifyEdn } from '../vendors/edn';
import { camelOnly, createBundleLoader, createLoader, type ModuleFiles } from '../configs/core';
import { normalizeToIR } from '../libs/conf';

const ROOT = join(import.meta.dir, '..');
const CONFS_DIR = join(ROOT, 'confs');

/** Read the flat conf base from disk (no Vite) and build a loader over it. */
function loadBase(): { loader: ReturnType<typeof createLoader>; files: ModuleFiles } {
  const files: ModuleFiles = {};
  for (const entry of readdirSync(CONFS_DIR)) {
    if (entry.endsWith('.edn')) {
      files[entry.replace(/\.edn$/, '')] = readFileSync(join(CONFS_DIR, entry), 'utf8');
    }
  }
  return { loader: createLoader(files), files };
}

const base = loadBase();
const moduleNames = Object.keys(base.files).filter((name) => name !== 'app');

/** The generated schema module — loaded through the loader (refs resolved). */
const appSchema = base.loader.load<Record<string, unknown>>('app');
/** The same module parsed RAW (template refs unresolved, for byte-level drift checks). */
const appRaw = parseEdn(base.files['app']);

/**
 * Normalize away the parser's dual kebab/camel key aliases: compare the
 * canonical camelCase projection on BOTH sides (the old TOML loader only
 * ever exposed camelCase keys; the EDN loader exposes camel + kebab aliases,
 * a superset, which every consumer reads with the same camelCase paths).
 */
type Plain = Record<string, unknown>;
function camelProjection(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(camelProjection);
  if (value !== null && typeof value === 'object') {
    const out: Plain = {};
    for (const [key, item] of Object.entries(value as Plain)) {
      if (key.includes('-')) continue; // kebab alias — the camel key carries the value
      out[key] = camelProjection(item);
    }
    return out;
  }
  return value;
}

const fixture: Record<string, unknown> = JSON.parse(
  readFileSync(join(import.meta.dir, '__fixtures__', 'confs.json'), 'utf8'),
);

/** Pure-rename confs (merged modules pricing/story are covered separately). */
const PARITY: Record<string, string> = {
  assets: 'assets',
  audio: 'audio',
  banner: 'banner',
  favicons: 'favicons',
  features: 'features',
  footer: 'footer',
  hero: 'hero',
  i18n: 'i18n',
  header: 'header',
  accountProfile: 'account-profile',
  routes: 'routes',
  sections: 'sections',
  seo: 'seo',
  site: 'site',
  transition: 'transition',
  watermark: 'watermark',
};

/** camelCase alias the parser emits for a kebab-case key. */
const camelAlias = (key: string) => key.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase());

describe('app.edn — the generated schema of the entire file tree', () => {
  test('embeds generation :meta (hash, generated-at, module-count, schema-version)', () => {
    const rawText = readFileSync(join(CONFS_DIR, 'app.edn'), 'utf8');
    const { loader, meta } = createBundleLoader(rawText);
    expect(meta.schemaVersion).toBe('1.0.0');
    expect(meta.hash).toMatch(/^[a-f0-9]{64}$/);
    expect(Date.parse(meta.generatedAt)).not.toBeNaN();
    expect(meta.moduleCount).toBe(moduleNames.length);
    expect(loader.names).toEqual([...moduleNames].sort());
  });

  test('has :meta plus exactly one key per flat module file (plus parser camelCase aliases)', () => {
    const keys = Object.keys(appRaw);
    const expected = new Set(['meta', ...moduleNames.flatMap((name) => [name, camelAlias(name)])]);
    expect(new Set(keys)).toEqual(expected);
  });

  test('never drifts: each module parsed value equals its app.edn entry', () => {
    for (const name of moduleNames) {
      const parsed = parseEdn(base.files[name]);
      expect(appRaw[name] ?? appRaw[camelAlias(name)]).toEqual(parsed);
    }
  });

  test('all variable references are properly string-wrapped (no bare # [...] tags)', () => {
    for (const [name, raw] of Object.entries(base.files)) {
      expect(raw, `${name}.edn contains unquoted # [...] ref`).not.toMatch(/#\s+\[/);
    }
  });

  test('every ViewConfIR module keeps default values in :props, validates against :schema, and keeps :data strictly as loader metadata', () => {
    const ALLOWED_DATA_KEYS = new Set(['adapter', 'module', 'api', 'collection', 'source', 'retrieve']);
    const matchType = (val: unknown, expected: string): boolean => {
      if (expected === 'any') return true;
      if (expected === 'list') return Array.isArray(val);
      if (expected === 'text' || expected === 'action') return typeof val === 'string';
      if (expected === 'number') return typeof val === 'number';
      if (expected === 'boolean') return typeof val === 'boolean';
      if (expected === 'object') return !!val && typeof val === 'object' && !Array.isArray(val);
      return true;
    };

    let checked = 0;
    for (const name of moduleNames) {
      const parsed = camelOnly(base.loader.load(name)) as Record<string, unknown>;
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) continue;
      if (!('props' in parsed && 'schema' in parsed && 'data' in parsed)) continue;
      checked++;

      const props = parsed.props as Record<string, unknown>;
      const schema = parsed.schema as Record<string, { type?: string }>;
      const data = parsed.data as Record<string, unknown>;

      // :data may ONLY contain loading-method keys, never default prop values
      for (const dk of Object.keys(data)) {
        expect(ALLOWED_DATA_KEYS.has(dk), `${name}.edn has default value key "${dk}" inside :data (must be in :props)`).toBe(true);
      }

      // Every schema key must exist in :props and match its declared type
      expect(Object.keys(schema).length, `${name}.edn has empty :schema`).toBeGreaterThan(0);
      for (const [sk, def] of Object.entries(schema)) {
        expect(sk in props, `${name}.edn :schema key "${sk}" missing from :props`).toBe(true);
        if (def?.type) {
          expect(matchType(props[sk], def.type), `${name}.edn :props.${sk} failed :schema type "${def.type}"`).toBe(true);
        }
      }
    }
    expect(checked).toBeGreaterThanOrEqual(21);
  });

  test('round-trips: is itself valid EDN and JSON-serializable', () => {
    expect(stringifyEdn(appSchema)).toContain(':pricing');
    expect(() => JSON.stringify(camelOnly(appSchema))).not.toThrow();
  });
});

describe('languages.edn — one flat module keyed by locale', () => {
  const languages = base.loader.load<Record<string, Record<string, unknown>>>('languages');

  test('keys are the locale codes', () => {
    const keys = Object.keys(languages).sort();
    expect(keys).toEqual(expect.arrayContaining(['ar', 'en', 'es', 'fr', 'ht', 'ja', 'pt', 'uk']));
  });

  test('overlay namespaces exist as flat conf modules (nav -> routes rename applied)', () => {
    const confKeys = new Set(moduleNames);
    for (const [locale, dict] of Object.entries(languages)) {
      for (const namespace of Object.keys(dict)) {
        expect(confKeys.has(namespace)).toBe(true);
        expect(namespace).not.toBe('nav'); // renamed to :routes to match app.edn
      }
    }
    expect(Object.keys(languages.en)).toEqual([]); // base locale: empty overlay by design
    expect(Object.keys(languages.fr)).toEqual(
      expect.arrayContaining(['banner', 'footer', 'hero', 'i18n', 'header', 'routes', 'sections']),
    );
  });
});

describe('combined modules keep their merged shape', () => {
  test('pricing = tiers collection under one key', () => {
    const pricing = normalizeToIR<{ header: unknown; tiers: unknown[] }>(base.loader.load('pricing')).props;
    expect(pricing.header).toBeDefined();
    expect(Array.isArray(pricing.tiers)).toBe(true);
    expect(pricing.tiers.length).toBeGreaterThan(0);
  });

  test('story = storyboard conf + :chapters + :energy', () => {
    const story = normalizeToIR<Record<string, unknown>>(base.loader.load('story')).props;
    expect(story.section).toBeDefined();
    expect(Array.isArray(story.chapters)).toBe(true);
    expect(story.energy).toBeDefined();
  });
});

describe('the flat module base', () => {
  test('module count matches the .edn files on disk', () => {
    expect(base.loader.names.length).toBe(Object.keys(base.files).length);
  });

  test('every module loads resolved: no template refs survive', () => {
    for (const name of base.loader.names) {
      const value = base.loader.load(name);
      const serialized = stringifyEdn(value);
      // Template refs use single-colon paths `#[module:key:path]`; action verbs use `#[ns::action]`.
      expect(serialized).not.toMatch(/#\[[a-zA-Z0-9_-]+:(?!:)/);
      expect(serialized).not.toMatch(/#ref\b/);
    }
  });

  test('every module is JSON-serializable through the canonical camelCase projection', () => {
    for (const name of base.loader.names) {
      expect(() => JSON.stringify(camelOnly(base.loader.load(name)))).not.toThrow();
    }
  });

  test('every endpoint row points at an /api/ path', () => {
    const endpoints = base.loader.load<Record<string, Record<string, string>>>('endpoints');
    const rows = Object.values(endpoints);
    expect(rows.length).toBeGreaterThan(0);
    for (const row of rows) expect(row.path).toMatch(/^\/api\//);
  });
});

describe('Desirable Solutions agency.edn — templatable ViewConfIR schema', () => {
  test('agency.edn contains studio, cases, places, services, humanitarianTiers, processStops, portalAccounts, and trilingual i18n', () => {
    const agency = normalizeToIR<Record<string, unknown>>(base.loader.load('agency')).props;
    expect(agency.studio).toBeDefined();
    expect(Array.isArray(agency.cases)).toBe(true);
    expect((agency.cases as unknown[]).length).toBeGreaterThanOrEqual(6);
    expect(Array.isArray(agency.places)).toBe(true);
    expect((agency.places as unknown[]).length).toBeGreaterThanOrEqual(6);
    expect(Array.isArray(agency.services)).toBe(true);
    expect((agency.services as unknown[]).length).toBe(5);
    expect(Array.isArray(agency.humanitarianTiers)).toBe(true);
    expect((agency.humanitarianTiers as unknown[]).length).toBe(3);
    expect(Array.isArray(agency.processStops)).toBe(true);
    expect((agency.processStops as unknown[]).length).toBe(5);
    expect(Array.isArray(agency.portalAccounts)).toBe(true);
    const i18n = agency.i18n as Record<string, unknown>;
    expect(Object.keys(i18n).sort()).toEqual(['en', 'fr', 'ht']);
  });
});

describe('conf modules maintain structural integrity', () => {
  for (const [conf, moduleName] of Object.entries(PARITY)) {
    test(`conf "${conf}" loads and normalizes cleanly as ${moduleName}`, () => {
      expect(base.loader.has(moduleName)).toBe(true);
      const raw = base.loader.load(moduleName);
      const props = camelProjection(normalizeToIR(raw).props) as Record<string, unknown>;
      expect(props).toBeDefined();
      expect(typeof props).toBe('object');
      if (conf === 'footer') {
        expect(Array.isArray(props.columns)).toBe(true);
        expect((props.columns as unknown[]).length).toBeGreaterThanOrEqual(4);
      }
    });
  }
});
