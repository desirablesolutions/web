/**
 * MODULE SYSTEM — CORE TESTS (EDN parsing, templates, special forms, loader)
 * --------------------------------------------------------------------------
 * Run with `bun test` from the project root. Pure core only — no Vite globals.
 */
import { describe, expect, test } from 'bun:test';
import { parseEdn, stringifyEdn, TaggedForm } from '../vendors/edn';
import {
  createLoader,
  EnumSymbol,
  isEnumSymbol,
  ModuleRefError,
  type ModuleFiles,
} from '../configs/core';

const loader = (files: ModuleFiles) => createLoader(files);

describe('EDN parser', () => {
  test('reads keywords as bare strings and maps to objects', () => {
    expect(parseEdn('{:title-lead "Hero"}')).toEqual({
      'title-lead': 'Hero',
      titleLead: 'Hero',
    });
  });

  test('maps kebab-case keys to camelCase and keeps both aliases', () => {
    const parsed = parseEdn('{:title-lead "A" :count 2}');
    expect(parsed).toMatchObject({ titleLead: 'A', 'title-lead': 'A', count: 2 });
    expect(Object.keys(parsed)).toContain('titleLead');
    expect(Object.keys(parsed)).toContain('title-lead');
  });

  test('reads vectors, lists and sets as arrays', () => {
    expect(parseEdn('[1 2 3]')).toEqual([1, 2, 3]);
    expect(parseEdn('(1 2 3)')).toEqual([1, 2, 3]);
    expect(parseEdn('#{:a :b}')).toEqual(['a', 'b']);
  });

  test('reads numbers, booleans, nil and escaped strings', () => {
    expect(parseEdn('42')).toBe(42);
    expect(parseEdn('-3.5e2')).toBe(-350);
    expect(parseEdn('true')).toBe(true);
    expect(parseEdn('nil')).toBeNull();
    expect(parseEdn('"line\\nbreak \\"q\\""')).toBe('line\nbreak "q"');
  });

  test('ignores comments and commas', () => {
    expect(parseEdn('{:a 1 ;; trailing comment\n :b 2}')).toEqual({ a: 1, b: 2 });
    expect(parseEdn('[1, 2, 3]')).toEqual([1, 2, 3]);
  });

  test('stringify -> parse round-trips values', () => {
    const src = '{:hero {:title-lead "X" :rows [1 2 {:nested true}] :none nil}}';
    expect(parseEdn(stringifyEdn(parseEdn(src)))).toEqual(parseEdn(src));
  });

  test('preserves unknown tagged literals as special forms', () => {
    const parsed = parseEdn('#ref variables:urls:gofundme');
    expect(parsed).toBeInstanceOf(TaggedForm);
    expect((parsed as TaggedForm).tag).toBe('ref');
  });
});

describe('template references #[module:key:path]', () => {
  test('interpolates nested variables into strings', () => {
    const files = {
      variables: '{:brand {:name "LOGOS-OS"}}',
      'views/hero': '{:title "Welcome to #[variables:brand:name]" }',
    };
    expect(loader(files).load('views/hero')).toEqual({ title: 'Welcome to LOGOS-OS' });
  });

  test('a whole-string reference plugs the raw typed value', () => {
    const files = {
      variables: '{:limits {:rows 4 :cells [1 2 3]}}',
      'views/grid': '{:rows #[variables:limits:rows] :cells #[variables:limits:cells]}',
    };
    const loaded = loader(files).load<{ rows: number; cells: number[] }>('views/grid');
    expect(loaded.rows).toBe(4);
    expect(loaded.cells).toEqual([1, 2, 3]);
  });

  test('#ref embeds a referenced value of any type', () => {
    const files = {
      'controllers/routes': '{:layouts {:landing {:main-class "z-10"}}}',
      'views/page': '{:layout #ref controllers/routes:layouts:landing}',
    };
    expect(loader(files).load('views/page')).toEqual({
      layout: { mainClass: 'z-10', 'main-class': 'z-10' },
    });
  });

  test('#enum and #sym produce programmatic enum symbols', () => {
    const files = { 'views/theme': '{:mode #sym dark :state #enum active}' };
    const loaded = loader(files).load<{ mode: EnumSymbol; state: EnumSymbol }>('views/theme');
    expect(isEnumSymbol(loaded.state)).toBe(true);
    expect(String(loaded.mode)).toBe('dark');
    expect(loaded.state.toString()).toBe('active');
    expect(JSON.parse(JSON.stringify(loaded.state))).toBe('active');
  });

  test('shorthand #[var:key:path] resolves against the variables module', () => {
    const l = loader({
      variables: '{:brand {:name "LOGOS-OS"} :urls {:site "https://joinlogos.club"}}',
      site: '{:title "#[var:brand:name]" :url "#[v:urls:site]"}',
    });
    expect(l.load('site')).toMatchObject({
      title: 'LOGOS-OS',
      url: 'https://joinlogos.club',
    });
  });

  test('reference paths accept kebab-case or camelCase keys', () => {
    const files = {
      variables: '{:site {:default-title "T"}}',
      'models/seo': '{:title #[variables:site:default-title] :alt #[variables:site:defaultTitle]}',
    };
    expect(loader(files).load('models/seo')).toMatchObject({ title: 'T', alt: 'T' });
  });
});

describe('loader semantics', () => {
  const files: ModuleFiles = {
    variables: '{:ok true}',
    faq: '[{:question "Q" :answer "A"}]',
    hero: '{:title #[variables:brand:missing]}',
  };

  test('missing modules, key paths and cycles raise ModuleRefError', () => {
    expect(() => loader(files).load('missing')).toThrow(ModuleRefError);
    expect(() => loader(files).load('hero')).toThrow(/misses key path/);
    const cyclic = loader({
      a: '{:b #ref b:x}',
      b: '{:x #ref a:y}',
    });
    expect(() => cyclic.load('a')).toThrow(/Circular/);
  });

  test('modules are memoized (same object identity across loads)', () => {
    const l = loader({ faq: '[{:q 1}]' });
    expect(l.load('faq')).toBe(l.load('faq'));
  });

  test('flat module names resolve exactly (fuzzy == exact on the flat base)', () => {
    const l = loader({ faq: '[{:q 1}]', hero: '{:x 1}' });
    expect(l.loadFuzzy('hero')).toEqual({ x: 1 });
    expect(l.has('faq')).toBe(true);
    expect(l.has('nope')).toBe(false);
    expect(l.names).toEqual(['faq', 'hero']);
  });

  test('self-referencing modules are rejected', () => {
    const l = loader({ variables: '{:name #[variables:name]}' });
    expect(() => l.load('variables')).toThrow(/Circular/);
  });

  test('schemas validate and infer the loaded data', () => {
    const schema = {
      parse: (v: unknown) => v as { ok: boolean },
    };
    expect(loader({ variables: '{:ok true}' }).load('variables', schema)).toEqual({ ok: true });
  });
});
