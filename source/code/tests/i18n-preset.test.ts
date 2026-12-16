import { describe, expect, test } from 'bun:test';
import { mkdtempSync, readFileSync, rmSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { parseEdn } from '../vendors/edn';
import { overlay } from '../utils/i18n';
import {
  buildOverlayTree,
  computeCacheKey,
  createHttpTranslator,
  isTailwindClassString,
  isTranslatableNode,
  maskPlaceholders,
  restorePlaceholders,
  runI18nPreset,
  serializeCache,
} from '../../scripts/i18n-preset.mjs';

function makeTempConfsDir(): string {
  return mkdtempSync(join(tmpdir(), 'logos-i18n-preset-'));
}

describe('i18n-preset: translatable vs non-translatable node classification', () => {
  test('skips technical keys regardless of string value', () => {
    const technicalKeys = [
      'id',
      'href',
      'path',
      'url',
      'icon',
      'commit',
      'repo',
      'sha',
      'type',
      'adapter',
      'module',
      'styles',
      'class',
      'className',
      'colors',
      'schema',
      'data',
      'meta',
    ];
    for (const key of technicalKeys) {
      expect(isTranslatableNode(key, 'Human readable label'), `key "${key}" should be skipped`).toBe(false);
    }
  });

  test('skips URLs, paths, hex colors, Tailwind classes, pure #[...] refs, numbers, glyphs, and identifiers', () => {
    const nonTranslatableValues = [
      'https://logos.whoisarepo.space',
      'http://localhost:4321/about',
      'mailto:hello@example.com',
      '/about',
      '/api/telemetry',
      '#features',
      './images/logo.svg',
      'assets/triquetra.png',
      '#fff',
      '#00f5ff',
      '#1a2b3c80',
      'text-cyan-400',
      'sticky z-header inset-x-0 flex justify-center px-3 sm:px-6 pointer-events-none',
      'h-14 sm:h-16',
      '#[var:urls:space]',
      '#[var:brand:version]',
      '#[nav::go]',
      '15',
      '2,840,119,500',
      'v0.0.1',
      '↓',
      '★',
      'totalDownloads',
      'graduation-cap',
      'logos-locale',
      '9f86d081884c7d659a2feaa0c55ad015',
      '   ',
    ];

    for (const value of nonTranslatableValues) {
      expect(isTranslatableNode('label', value), `value "${value}" should be skipped`).toBe(false);
    }
    expect(isTailwindClassString('px-4 py-2 rounded-full bg-slate-900/80')).toBe(true);
    expect(isTailwindClassString('Open App')).toBe(false);
  });

  test('accepts human-readable copy including strings with inline placeholders', () => {
    const translatableValues = [
      'Open App',
      'Language',
      'An Operating System for your mind and heart.',
      'Welcome to #[var:brand:name]!',
      'Hello, {name} — %s stars ignited',
      'Perceive → Reason →',
      'WHO ARE',
      'YOU?',
    ];

    for (const value of translatableValues) {
      expect(isTranslatableNode('label', value), `value "${value}" should be translatable`).toBe(true);
    }
  });
});

describe('i18n-preset: placeholder preservation', () => {
  test('masks and restores #[var:...], {name}, {{user}}, and %s placeholders verbatim', () => {
    const source = 'Launch #[var:brand:name] for {name} ({{role}}) — %s nodes ready (#[nav::open])';
    const { masked, tokens } = maskPlaceholders(source);

    expect(tokens).toEqual([
      '#[var:brand:name]',
      '{name}',
      '{{role}}',
      '%s',
      '#[nav::open]',
    ]);
    expect(masked).not.toContain('#[var:brand:name]');
    expect(masked).not.toContain('{name}');
    expect(masked).not.toContain('%s');
    expect(masked).toContain('__I18N_PH_0__');
    expect(masked).toContain('__I18N_PH_4__');

    // Simulate a translator reordering/translating surrounding text while keeping tokens
    const translatedMasked = masked
      .replace('Launch', 'Lancer')
      .replace('for', 'pour')
      .replace('nodes ready', 'nœuds prêts');

    const restored = restorePlaceholders(translatedMasked, tokens);
    expect(restored).toBe('Lancer #[var:brand:name] pour {name} ({{role}}) — %s nœuds prêts (#[nav::open])');
  });
});

describe('i18n-preset: deterministic SHA-256 cache keying & idempotency', () => {
  test('computeCacheKey is deterministic and distinguishes locales and text', () => {
    const k1 = computeCacheKey('Open App', 'en', 'fr');
    const k2 = computeCacheKey('Open App', 'en', 'fr');
    const kEs = computeCacheKey('Open App', 'en', 'es');
    const kDiff = computeCacheKey('Close App', 'en', 'fr');

    expect(k1).toBe(k2);
    expect(k1).toMatch(/^fr:[a-f0-9]{64}$/);
    expect(k1).not.toBe(kEs);
    expect(k1).not.toBe(kDiff);
  });

  test('serializeCache sorts keys lexicographically for byte-identical output', () => {
    const a = serializeCache({ version: 1, entries: { 'fr:bbb': 'Deux', 'ar:aaa': 'واحد' } });
    const b = serializeCache({ version: 1, entries: { 'ar:aaa': 'واحد', 'fr:bbb': 'Deux' } });
    expect(a).toBe(b);
    expect(a.indexOf('ar:aaa')).toBeLessThan(a.indexOf('fr:bbb'));
  });
});

describe('i18n-preset: mock HTTP translator end-to-end overlay generation', () => {
  test('generates deterministic EDN overlays, preserves array sibling fields, and hits 100% cache on second run', async () => {
    const dir = makeTempConfsDir();
    try {
      writeFileSync(
        join(dir, 'i18n.edn'),
        `{
  :i18n {
    :default "en"
    :storage-key "logos-locale"
    :button-title "Language"
    :menu-title "Language"
  }
  :languages [
    {:code "en" :label "English"}
    {:code "fr" :label "Français"}
    {:code "es" :label "Español"}
  ]
}
`,
      );

      writeFileSync(
        join(dir, 'hero.edn'),
        `{
  :props {
    :chip {:label "#[var:brand:version]"}
    :subtitle {:body "Welcome to #[var:brand:name] for {user}."}
    :styles {:wrapper "flex items-center px-4 py-2 text-cyan-400"}
    :cta {
      :primary {:label "Try LOGOS" :href "https://logos.whoisarepo.space"}
    }
    :metrics [
      {:key "totalDownloads" :label "Total Downloads" :glyph "↓" :tone "text-cyan-400" :value "15"}
    ]
  }
  :schema {
    :chip {:type "object"}
    :subtitle {:type "object"}
    :styles {:type "object"}
    :cta {:type "object"}
    :metrics {:type "list"}
  }
  :data {
    :adapter "edn"
    :module "hero"
  }
}
`,
      );

      writeFileSync(
        join(dir, 'routes.edn'),
        `{
  :routes [
    {:id "about" :path "/about" :nav {:label "ABOUT" :icon "compass"}}
    {:id "economy" :path "/economy" :nav {:label "ECONOMY" :icon "coins"}}
  ]
}
`,
      );

      const cachePath = join(dir, '.i18n-cache.json');
      const outputPath = join(dir, 'languages.edn');

      let httpCalls = 0;
      const mockFetch = async (_url: string, init: RequestInit) => {
        httpCalls++;
        const body = JSON.parse(String(init.body));
        const inputs: string[] = Array.isArray(body.q) ? body.q : [body.q];
        const target = String(body.target);
        return {
          ok: true,
          status: 200,
          headers: new Headers(),
          json: async () => ({
            translatedText: inputs.map((s) => `[${target}] ${s}`),
          }),
          text: async () => '',
        };
      };

      // First run: translates via mock LibreTranslate HTTP API
      const first = await runI18nPreset({
        confsDir: dir,
        cachePath,
        outputPath,
        modules: ['hero', 'i18n', 'routes'],
        provider: 'libretranslate',
        batchSize: 2,
        concurrency: 2,
        fetchImpl: mockFetch,
        quiet: true,
      });

      expect(httpCalls).toBeGreaterThan(0);
      expect(first.stats.cacheHits).toBe(0);
      expect(first.stats.translatedViaApi).toBeGreaterThan(0);
      expect(existsSync(cachePath)).toBe(true);
      expect(existsSync(outputPath)).toBe(true);

      const ednFirst = readFileSync(outputPath, 'utf8');
      const cacheFirst = readFileSync(cachePath, 'utf8');

      // Parsed EDN must be valid and compatible with the runtime `overlay()` helper
      const parsedLanguages = parseEdn<Record<string, Record<string, unknown>>>(ednFirst);
      expect(Object.keys(parsedLanguages).sort()).toEqual(['en', 'es', 'fr']);
      expect(parsedLanguages.en).toEqual({});

      const frHero = parsedLanguages.fr.hero as Record<string, unknown>;
      // Placeholders preserved verbatim in translated output
      expect((frHero.subtitle as Record<string, string>).body).toBe(
        '[fr] Welcome to #[var:brand:name] for {user}.',
      );
      // Technical nodes omitted from plain maps
      expect(frHero.chip).toBeUndefined();
      expect(frHero.styles).toBeUndefined();
      expect((frHero.cta as Record<string, Record<string, unknown>>).primary.href).toBeUndefined();
      // Array items preserve non-translatable sibling fields so `overlay()` doesn't drop them
      expect(frHero.metrics).toEqual([
        {
          key: 'totalDownloads',
          label: '[fr] Total Downloads',
          glyph: '↓',
          tone: 'text-cyan-400',
          value: '15',
        },
      ]);

      // Verify runtime `overlay()` merge preserves base `href` & `styles` while applying translated text
      const mergedHero = overlay(
        {
          styles: { wrapper: 'flex items-center px-4 py-2 text-cyan-400' },
          cta: { primary: { label: 'Try LOGOS', href: 'https://logos.whoisarepo.space' } },
          metrics: [{ key: 'totalDownloads', label: 'Total Downloads', glyph: '↓', tone: 'text-cyan-400', value: '15' }],
        },
        frHero,
      );
      expect(mergedHero.cta.primary.label).toBe('[fr] Try LOGOS');
      expect(mergedHero.cta.primary.href).toBe('https://logos.whoisarepo.space');
      expect(mergedHero.styles.wrapper).toBe('flex items-center px-4 py-2 text-cyan-400');
      expect(mergedHero.metrics[0].tone).toBe('text-cyan-400');

      // Routes overlay maps id -> translated nav label
      expect(parsedLanguages.fr.routes).toEqual({
        about: '[fr] ABOUT',
        economy: '[fr] ECONOMY',
      });

      // Second run: 100% cache hit, zero HTTP calls, byte-identical output
      const callsBeforeSecond = httpCalls;
      const second = await runI18nPreset({
        confsDir: dir,
        cachePath,
        outputPath,
        modules: ['hero', 'i18n', 'routes'],
        provider: 'libretranslate',
        fetchImpl: mockFetch,
        quiet: true,
      });

      expect(httpCalls).toBe(callsBeforeSecond);
      expect(second.stats.cacheMisses).toBe(0);
      expect(second.stats.translatedViaApi).toBe(0);
      expect(readFileSync(outputPath, 'utf8')).toBe(ednFirst);
      expect(readFileSync(cachePath, 'utf8')).toBe(cacheFirst);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  test('supports dry-run and offline cache-only modes without HTTP calls', async () => {
    const dir = makeTempConfsDir();
    try {
      writeFileSync(
        join(dir, 'i18n.edn'),
        `{
  :i18n {:default "en" :button-title "Language"}
  :languages [{:code "en" :label "English"} {:code "fr" :label "Français"}]
}
`,
      );

      const cachePath = join(dir, '.i18n-cache.json');
      const outputPath = join(dir, 'languages.edn');

      const failingFetch = async () => {
        throw new Error('HTTP must not be called in dry-run or offline mode');
      };

      const dry = await runI18nPreset({
        confsDir: dir,
        cachePath,
        outputPath,
        modules: ['i18n'],
        dryRun: true,
        fetchImpl: failingFetch,
        quiet: true,
      });
      expect(dry.stats.dryRun).toBe(true);
      expect(existsSync(cachePath)).toBe(false);
      expect(existsSync(outputPath)).toBe(false);

      const offline = await runI18nPreset({
        confsDir: dir,
        cachePath,
        outputPath,
        modules: ['i18n'],
        offline: true,
        fetchImpl: failingFetch,
        quiet: true,
      });
      expect(offline.stats.offline).toBe(true);
      expect(offline.stats.fallbackCount).toBe(1);
      expect(existsSync(outputPath)).toBe(true);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  test('retries transient 429/503 responses with exponential backoff across providers', async () => {
    let attempts = 0;
    const delays: number[] = [];

    const mockFetch = async () => {
      attempts++;
      if (attempts === 1) {
        return {
          ok: false,
          status: 429,
          headers: new Headers(),
          text: async () => 'rate limited',
        };
      }
      if (attempts === 2) {
        return {
          ok: false,
          status: 503,
          headers: new Headers(),
          text: async () => 'service unavailable',
        };
      }
      return {
        ok: true,
        status: 200,
        headers: new Headers(),
        json: async () => ({
          translations: [{ text: 'Bonjour' }, { text: 'Monde' }],
        }),
        text: async () => '',
      };
    };

    const translate = createHttpTranslator({
      provider: 'deepl',
      apiKey: 'test-key',
      maxRetries: 3,
      baseDelayMs: 100,
      fetchImpl: mockFetch,
      sleepFn: async (ms: number) => {
        delays.push(ms);
      },
    });

    const out = await translate(['Hello', 'World'], { from: 'en', to: 'fr' });
    expect(out).toEqual(['Bonjour', 'Monde']);
    expect(attempts).toBe(3);
    expect(delays).toEqual([100, 200]);
  });

  test('buildOverlayTree omits non-translatable branches cleanly', () => {
    const res = buildOverlayTree(
      {
        id: 'hero',
        styles: { bg: 'bg-slate-950 text-white' },
        title: 'Hello World',
      },
      (s: string) => `[es] ${s}`,
    );
    expect(res).toEqual({
      hasTranslation: true,
      value: { title: '[es] Hello World' },
    });
  });
});
