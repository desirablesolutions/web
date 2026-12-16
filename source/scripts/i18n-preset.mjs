#!/usr/bin/env node
/**
 * I18N TRANSLATION PRESET FOR `app.edn` COMPILATION PIPELINE
 * ----------------------------------------------------------
 * Zero-dependency Node ESM script that extracts human-readable text nodes from
 * translatable `code/confs/*.edn` modules, translates them into every target
 * locale declared in `code/confs/i18n.edn` via a deterministic content-addressed
 * SHA-256 cache + pluggable HTTP translation API (`libretranslate`, `openai`,
 * `deepl`), and writes clean, deterministic EDN overlays to
 * `code/confs/languages.edn`.
 *
 * Usage:
 *   node scripts/i18n-preset.mjs [--dry-run] [--offline] [--provider=libretranslate|openai|deepl]
 *                                [--modules=banner,footer,header,hero,i18n,routes,sections]
 *                                [--locales=ar,es,fr,uk] [--output=path/to/languages.edn]
 *                                [--cache=path/to/.i18n-cache.json]
 *
 * Environment variables:
 *   I18N_PROVIDER       libretranslate (default) | openai | deepl
 *   I18N_API_URL        Override provider HTTP endpoint
 *   I18N_API_KEY        Provider API key (required for openai/deepl in online mode)
 *   I18N_MODEL          OpenAI model name (default: gpt-4o-mini)
 *   I18N_OFFLINE        Set to "1" or "true" for cache-only offline mode
 *   I18N_DRY_RUN        Set to "1" or "true" for dry-run mode (no HTTP, no writes)
 *   I18N_BATCH_SIZE     Max strings per API request (default: 20)
 *   I18N_CONCURRENCY    Max concurrent API requests (default: 3)
 *   I18N_MAX_RETRIES    Max retries on transient errors (default: 3)
 *   I18N_BASE_DELAY_MS  Base exponential backoff delay in ms (default: 500)
 */
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const DEFAULT_ROOT = join(__dirname, '..');
const DEFAULT_CONFS_DIR = join(DEFAULT_ROOT, 'code', 'confs');
const DEFAULT_CACHE_PATH = join(DEFAULT_CONFS_DIR, '.i18n-cache.json');
const DEFAULT_OUTPUT_PATH = join(DEFAULT_CONFS_DIR, 'languages.edn');

export const DEFAULT_MODULES = [
  'about',
  'account',
  'action',
  'agents',
  'architecture',
  'banner',
  'citations',
  'competitors',
  'economy',
  'footer',
  'governance',
  'header',
  'hero',
  'i18n',
  'journal',
  'manifesto',
  'merch',
  'platform',
  'pricing',
  'roles',
  'routes',
  'sections',
  'sectors',
  'theory',
  'updates',
  'usecases',
  'world',
];

export const DEFAULT_PROVIDER_URLS = {
  libretranslate: 'https://libretranslate.com/translate',
  openai: 'https://api.openai.com/v1/chat/completions',
  deepl: 'https://api-free.deepl.com/v2/translate',
  gtx: 'https://translate.googleapis.com/translate_a/single',
};

/* ============================================================================
 * 1. Minimal Zero-Dependency EDN Parser & Deterministic Serializer
 * ========================================================================== */

class EdnReader {
  constructor(src) {
    this.src = src;
    this.index = 0;
  }

  get eof() {
    return this.index >= this.src.length;
  }

  peek() {
    return this.src[this.index] ?? '';
  }

  next() {
    return this.src[this.index++] ?? '';
  }

  skipWhitespaceAndComments() {
    while (!this.eof) {
      const ch = this.peek();
      if (ch === ' ' || ch === '\t' || ch === '\n' || ch === '\r' || ch === ',') {
        this.next();
      } else if (ch === ';') {
        while (!this.eof && this.peek() !== '\n') this.next();
      } else {
        break;
      }
    }
  }

  read() {
    this.skipWhitespaceAndComments();
    if (this.eof) return undefined;
    const ch = this.peek();
    if (ch === '"') return this.readString();
    if (ch === ':') return this.readKeyword();
    if (ch === '[') return this.readSequence(']');
    if (ch === '(') return this.readSequence(')');
    if (ch === '{') return this.readMap();
    if (ch === '#') return this.readHash();
    if (ch === '\\') return this.readChar();
    return this.readAtom();
  }

  readString() {
    this.next(); // opening "
    let out = '';
    while (!this.eof) {
      const ch = this.next();
      if (ch === '"') return out;
      if (ch === '\\') {
        if (this.eof) break;
        const esc = this.next();
        switch (esc) {
          case 'n': out += '\n'; break;
          case 'r': out += '\r'; break;
          case 't': out += '\t'; break;
          case 'b': out += '\b'; break;
          case 'f': out += '\f'; break;
          case '"': out += '"'; break;
          case '\\': out += '\\'; break;
          case 'u': {
            const hex = this.src.slice(this.index, this.index + 4);
            this.index += 4;
            out += String.fromCharCode(parseInt(hex, 16));
            break;
          }
          default: out += esc; break;
        }
      } else {
        out += ch;
      }
    }
    throw new Error('Unterminated EDN string');
  }

  readKeyword() {
    this.next(); // ':'
    let kw = '';
    while (!this.eof) {
      const ch = this.peek();
      if (ch <= ' ' || ch === ',' || ch === ')' || ch === ']' || ch === '}' || ch === ';' || ch === '"') {
        break;
      }
      kw += this.next();
    }
    return kw;
  }

  readSequence(closing) {
    this.next();
    const arr = [];
    while (true) {
      this.skipWhitespaceAndComments();
      if (this.eof) throw new Error(`Unterminated EDN sequence expecting "${closing}"`);
      if (this.peek() === closing) {
        this.next();
        break;
      }
      arr.push(this.read());
    }
    return arr;
  }

  readMap() {
    this.next(); // '{'
    const map = {};
    while (true) {
      this.skipWhitespaceAndComments();
      if (this.eof) throw new Error('Unterminated EDN map "{"');
      if (this.peek() === '}') {
        this.next();
        break;
      }
      const key = this.read();
      if (key === undefined) break;
      this.skipWhitespaceAndComments();
      if (this.eof || this.peek() === '}') {
        throw new Error(`Odd number of elements in EDN map for key ${String(key)}`);
      }
      const val = this.read();
      map[String(key)] = val;
    }
    return map;
  }

  readHash() {
    this.next(); // '#'
    if (this.peek() === '{') {
      return this.readSequence('}');
    }
    let tag = '';
    while (!this.eof && this.peek() > ' ' && this.peek() !== '{' && this.peek() !== '[' && this.peek() !== '(') {
      tag += this.next();
    }
    const val = this.read();
    return { __ednTag: tag, value: val };
  }

  readChar() {
    this.next(); // '\'
    let name = '';
    while (!this.eof && this.peek() > ' ' && this.peek() !== ',' && this.peek() !== ')' && this.peek() !== ']' && this.peek() !== '}') {
      name += this.next();
    }
    if (name === 'newline') return '\n';
    if (name === 'space') return ' ';
    if (name === 'tab') return '\t';
    if (name === 'return') return '\r';
    return name;
  }

  readAtom() {
    let raw = '';
    while (!this.eof) {
      const ch = this.peek();
      if (ch <= ' ' || ch === ',' || ch === ')' || ch === ']' || ch === '}' || ch === ';' || ch === '"') {
        break;
      }
      raw += this.next();
    }
    if (raw === 'true') return true;
    if (raw === 'false') return false;
    if (raw === 'nil') return null;
    if (/^[+-]?(\d+(\.\d*)?([eE][+-]?\d+)?|\.\d+([eE][+-]?\d+)?)$/.test(raw)) {
      return Number(raw);
    }
    return raw;
  }
}

export function parseEdnRaw(src) {
  return new EdnReader(src).read();
}

function escapeEdnString(str) {
  return str
    .replace(/\\/g, '\\\\')
    .replace(/"/g, '\\"')
    .replace(/\n/g, '\\n')
    .replace(/\r/g, '\\r')
    .replace(/\t/g, '\\t');
}

function isPlainObject(v) {
  return v !== null && typeof v === 'object' && !Array.isArray(v) && !('__ednTag' in v);
}

/**
 * Deterministic EDN serializer matching the formatting style of `code/confs/languages.edn`.
 * Sorts all map keys lexicographically so repeated builds are byte-identical.
 */
export function stringifyEdnDeterministic(value, indent = 0) {
  const space = '  '.repeat(indent);
  const nextSpace = '  '.repeat(indent + 1);

  if (value === null || value === undefined) return 'nil';
  if (typeof value === 'boolean' || typeof value === 'number') return String(value);
  if (typeof value === 'string') return `"${escapeEdnString(value)}"`;

  if (Array.isArray(value)) {
    if (value.length === 0) return '[]';
    const allPrimitives = value.every(
      (item) => item === null || typeof item !== 'object',
    );
    if (allPrimitives) {
      return `[${value.map((item) => stringifyEdnDeterministic(item, indent)).join(' ')}]`;
    }
    const items = value
      .map((item) => `${nextSpace}${stringifyEdnDeterministic(item, indent + 1)}`)
      .join('\n');
    return `[\n${items}\n${space}]`;
  }

  if (isPlainObject(value)) {
    const keys = Object.keys(value).sort();
    if (keys.length === 0) return '{}';
    const entries = keys
      .map((k) => `${nextSpace}:${k} ${stringifyEdnDeterministic(value[k], indent + 1)}`)
      .join('\n');
    return `{\n${entries}\n${space}}`;
  }

  if (typeof value === 'object' && '__ednTag' in value) {
    return `#${value.__ednTag} ${stringifyEdnDeterministic(value.value, indent)}`;
  }

  return `"${escapeEdnString(String(value))}"`;
}

/* ============================================================================
 * 2. Translatable vs Non-Translatable Node Classification
 * ========================================================================== */

/** Subtree keys that should be skipped completely (never descend into them). */
export const SKIP_SUBTREE_KEYS = new Set([
  'schema',
  'data',
  'meta',
  'styles',
  'colors',
  'palette',
  'api',
  'retrieve',
  'animation',
  'filter',
  'motion',
  'gradient',
  'grid',
  'morph-paths',
  'sizes',
]);

/** Leaf keys whose string values are technical metadata, never user-facing copy. */
export const SKIP_LEAF_KEYS = new Set([
  'id',
  'href',
  'cta-href',
  'path',
  'url',
  'asset-src',
  'icon',
  'commit',
  'repo',
  'sha',
  'type',
  'adapter',
  'module',
  'styles',
  'class',
  'class-name',
  'main-class',
  'colors',
  'schema',
  'schema-type',
  'data',
  'meta',
  'key',
  'code',
  'storage-key',
  'default',
  'tone',
  'glyph',
  'version',
  'version-text',
  'order',
  'layout',
  'collection',
  'source',
  'is-external',
  'is-special',
  'pledge-amounts',
  'screens',
  'gradient-word',
  'underline-word',
]);

const URL_RE = /^(?:https?:\/\/|mailto:|tel:|wss?:\/\/|data:)/i;
const PATH_RE = /^(?:\/[a-zA-Z0-9._~:/?#[\]@!$&'()*+,;=%-]*|\.\.?\/[^\s]+|#[a-zA-Z0-9_-]+)$/;
const FILE_PATH_RE = /^[a-zA-Z0-9_./-]+\.(?:png|jpe?g|webp|svg|gif|ico|mp3|wav|ogg|mp4|webm|woff2?|ttf|css|js|mjs|ts|tsx|json|edn|toml|md|mdx|html)$/i;
const HEX_COLOR_RE = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;
const PURE_TEMPLATE_RE = /^(?:\s*#\[[^\]]+\]\s*)+$/;
const PURE_NUMBER_OR_VERSION_RE = /^[vV]?\d+(?:[.,:_/-]\d+)*(?:\s*[%+xX])?$/;
const CAMEL_CASE_IDENT_RE = /^[a-z][a-z0-9]*(?:[A-Z][a-z0-9]*)+$/;
const KEBAB_OR_SNAKE_SLUG_RE = /^[a-z0-9]+(?:[-_][a-z0-9]+)+$/;
const HEX_SHA_RE = /^[0-9a-f]{7,64}$/i;

/**
 * Matches a single Tailwind CSS utility class token (including responsive/state
 * prefixes, arbitrary values, opacity modifiers, and negative prefixes).
 */
const TAILWIND_TOKEN_RE =
  /^(?:!)?(?:(?:sm|md|lg|xl|2xl|dark|light|hover|focus|focus-visible|active|disabled|group-hover|peer-hover|motion-safe|motion-reduce):)*(?:-)?(?:flex|inline-flex|grid|block|inline-block|hidden|relative|absolute|fixed|sticky|static|inset|top|right|bottom|left|z|w|h|min-w|max-w|min-h|max-h|size|p|px|py|pt|pr|pb|pl|m|mx|my|mt|mr|mb|ml|gap|space-x|space-y|items|justify|content|self|place|order|col|row|grow|shrink|basis|overflow|overflow-x|overflow-y|rounded|border|ring|outline|shadow|bg|from|via|to|text|font|leading|tracking|uppercase|lowercase|capitalize|normal-case|italic|not-italic|underline|no-underline|truncate|whitespace|break|opacity|backdrop|blur|transition|duration|ease|delay|animate|scale|rotate|translate|skew|origin|cursor|select|pointer-events|sr-only|aspect|object|surface)(?:-[a-zA-Z0-9./[\]_,()%:#-]+)?$/;

/**
 * Returns true if a string looks like a Tailwind CSS class list (1+ tokens,
 * every whitespace-separated token matches a Tailwind utility pattern, and at
 * least one token has a Tailwind prefix/hyphen/bracket/colon so plain English
 * words like "hidden" or "block" alone aren't misclassified).
 */
export function isTailwindClassString(value) {
  const trimmed = value.trim();
  if (!trimmed) return false;
  const tokens = trimmed.split(/\s+/);
  const hasUtilitySyntax = tokens.some(
    (t) => t.includes('-') || t.includes(':') || t.includes('[') || t.includes('/'),
  );
  if (!hasUtilitySyntax) return false;
  return tokens.every((t) => TAILWIND_TOKEN_RE.test(t));
}

function normalizeKey(key) {
  return String(key ?? '')
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .toLowerCase();
}

/**
 * Determines whether a key/value pair represents human-readable text that
 * should be translated.
 */
export function isTranslatableNode(key, value) {
  if (typeof value !== 'string') return false;

  const normKey = normalizeKey(key);
  if (normKey && (SKIP_LEAF_KEYS.has(normKey) || SKIP_SUBTREE_KEYS.has(normKey))) {
    return false;
  }

  const trimmed = value.trim();
  if (!trimmed) return false;

  // Must contain at least one Unicode letter (skips pure punctuation, glyphs, emojis)
  if (!/\p{L}/u.test(trimmed)) return false;

  if (URL_RE.test(trimmed)) return false;
  if (PATH_RE.test(trimmed)) return false;
  if (FILE_PATH_RE.test(trimmed)) return false;
  if (HEX_COLOR_RE.test(trimmed)) return false;
  if (PURE_TEMPLATE_RE.test(trimmed)) return false;
  if (PURE_NUMBER_OR_VERSION_RE.test(trimmed)) return false;
  if (HEX_SHA_RE.test(trimmed) && trimmed.length >= 7) return false;
  if (isTailwindClassString(trimmed)) return false;

  // Single-token technical identifiers (e.g. totalDownloads, graduation-cap, logos-locale)
  if (!/\s/.test(trimmed)) {
    if (CAMEL_CASE_IDENT_RE.test(trimmed)) return false;
    if (KEBAB_OR_SNAKE_SLUG_RE.test(trimmed)) return false;
  }

  // If removing all placeholders leaves no Unicode letters, nothing to translate
  const withoutPlaceholders = trimmed.replace(PLACEHOLDER_RE, '').trim();
  if (!/\p{L}/u.test(withoutPlaceholders)) return false;

  return true;
}

/* ============================================================================
 * 3. Placeholder Masking & Restoration
 * ========================================================================== */

/**
 * Matches inline placeholders that must survive translation untouched:
 *  - `#[...]` template / action expressions (e.g. `#[var:brand:version]`, `#[nav::go]`)
 *  - `{{var}}` and `{var}` interpolation tokens
 *  - printf-style format specifiers (`%s`, `%d`, `%f`, `%1$s`, etc.)
 */
export const PLACEHOLDER_RE =
  /#\[[^\]]+\]|\{\{[^{}]+\}\}|\{[a-zA-Z0-9_.-]+\}|%(?:\d+\$)?[+#0 -]?(?:\d+)?(?:\.\d+)?[sdfiboxXeEgG]/g;

/**
 * Replaces placeholders with deterministic sentinel tokens (`__I18N_PH_0__`, ...).
 */
export function maskPlaceholders(text) {
  const tokens = [];
  const masked = text.replace(PLACEHOLDER_RE, (match) => {
    const idx = tokens.length;
    tokens.push(match);
    return `__I18N_PH_${idx}__`;
  });
  return { masked, tokens };
}

/**
 * Restores sentinel tokens back to their original placeholders verbatim.
 */
export function restorePlaceholders(text, tokens) {
  if (!tokens || tokens.length === 0) return text;
  return text.replace(/__\s*I18N_PH_(\d+)\s*__/gi, (full, idxStr) => {
    const idx = Number(idxStr);
    return idx >= 0 && idx < tokens.length ? tokens[idx] : full;
  });
}

/* ============================================================================
 * 4. Deterministic SHA-256 Content-Addressed Cache
 * ========================================================================== */

/**
 * Computes a deterministic content-addressed cache key:
 * `<targetLocale>:<sha256(sourceLocale \0 targetLocale \0 maskedText)>`.
 */
export function computeCacheKey(sourceText, sourceLocale, targetLocale) {
  const digest = createHash('sha256')
    .update(`${sourceLocale}\0${targetLocale}\0${sourceText}`)
    .digest('hex');
  return `${targetLocale}:${digest}`;
}

export function loadCache(cachePath) {
  if (!cachePath || !existsSync(cachePath)) {
    return { version: 1, entries: {} };
  }
  try {
    const parsed = JSON.parse(readFileSync(cachePath, 'utf8'));
    if (parsed && typeof parsed === 'object' && parsed.entries && typeof parsed.entries === 'object') {
      return { version: 1, entries: { ...parsed.entries } };
    }
  } catch {
    // Fall back to empty cache if corrupted
  }
  return { version: 1, entries: {} };
}

/**
 * Serializes the cache with strictly sorted keys for byte-identical output.
 */
export function serializeCache(cache) {
  const sortedEntries = {};
  for (const key of Object.keys(cache.entries ?? {}).sort()) {
    sortedEntries[key] = cache.entries[key];
  }
  return `${JSON.stringify({ version: 1, entries: sortedEntries }, null, 2)}\n`;
}

export function saveCache(cachePath, cache) {
  writeFileSync(cachePath, serializeCache(cache), 'utf8');
}

/* ============================================================================
 * 5. Module Extraction & Overlay Reconstruction
 * ========================================================================== */

/**
 * Extracts the translatable root of a parsed EDN module so the resulting overlay
 * matches how `useConf` / `localize` consumes `code/confs/languages.edn`.
 */
export function extractModuleSource(moduleName, parsedModule, allModules = {}) {
  if (!parsedModule || typeof parsedModule !== 'object') return null;

  // ViewConfIR module: `{ :props { ... } :schema { ... } :data { ... } }`
  if (
    isPlainObject(parsedModule) &&
    'props' in parsedModule &&
    'schema' in parsedModule &&
    'data' in parsedModule &&
    isPlainObject(parsedModule.props)
  ) {
    return parsedModule.props;
  }

  // `i18n.edn` flattens `:i18n` keys into the runtime `i18n` conf
  if (moduleName === 'i18n' && isPlainObject(parsedModule.i18n)) {
    return parsedModule.i18n;
  }

  // `routes` overlay maps route id -> nav label (consumed by `useNavLinks`)
  if (moduleName === 'routes') {
    const routeLabels = {};
    if (Array.isArray(parsedModule.routes)) {
      for (const route of parsedModule.routes) {
        if (isPlainObject(route) && typeof route.id === 'string' && isPlainObject(route.nav) && typeof route.nav.label === 'string') {
          routeLabels[route.id] = route.nav.label;
        }
      }
    }
    // Fallback to `header.edn` `:props :links` if `routes.edn` had no nav labels
    if (Object.keys(routeLabels).length === 0 && allModules.header) {
      const headerProps = allModules.header.props ?? allModules.header;
      if (Array.isArray(headerProps?.links)) {
        for (const link of headerProps.links) {
          if (isPlainObject(link) && typeof link.id === 'string' && typeof link.label === 'string') {
            routeLabels[link.id] = link.label;
          }
        }
      }
    }
    return routeLabels;
  }

  return parsedModule;
}

/**
 * Walks an extracted module tree and collects all translatable text nodes
 * along with their paths.
 */
export function collectTranslatableNodes(node, currentPath = [], parentKey = '') {
  const collected = [];

  if (typeof node === 'string') {
    if (isTranslatableNode(parentKey, node)) {
      collected.push({ path: currentPath, key: parentKey, text: node });
    }
    return collected;
  }

  if (Array.isArray(node)) {
    if (SKIP_LEAF_KEYS.has(normalizeKey(parentKey)) || SKIP_SUBTREE_KEYS.has(normalizeKey(parentKey))) {
      return collected;
    }
    for (let i = 0; i < node.length; i++) {
      collected.push(...collectTranslatableNodes(node[i], [...currentPath, i], parentKey));
    }
    return collected;
  }

  if (isPlainObject(node)) {
    const keys = Object.keys(node).sort();
    for (const key of keys) {
      const norm = normalizeKey(key);
      if (SKIP_SUBTREE_KEYS.has(norm) || SKIP_LEAF_KEYS.has(norm)) continue;
      collected.push(...collectTranslatableNodes(node[key], [...currentPath, key], key));
    }
  }

  return collected;
}

/**
 * Builds a clean partial overlay from a source tree using a translation lookup
 * function `translate(text) -> translatedText`.
 *
 * Plain maps emit ONLY keys that contain at least one translated descendant
 * (so `overlay()` deep-merges cleanly without duplicating technical siblings).
 * Arrays that contain translatable elements preserve non-translatable sibling
 * properties inside each element object because `overlay()` replaces arrays
 * wholesale.
 */
export function buildOverlayTree(node, translateFn, parentKey = '', insideArray = false) {
  if (typeof node === 'string') {
    if (isTranslatableNode(parentKey, node)) {
      return { hasTranslation: true, value: translateFn(node) };
    }
    return { hasTranslation: false, value: node };
  }

  if (Array.isArray(node)) {
    const norm = normalizeKey(parentKey);
    if (SKIP_LEAF_KEYS.has(norm) || SKIP_SUBTREE_KEYS.has(norm)) {
      return { hasTranslation: false, value: undefined };
    }
    let anyTranslated = false;
    const mapped = node.map((item) => {
      const res = buildOverlayTree(item, translateFn, parentKey, true);
      if (res.hasTranslation) anyTranslated = true;
      return res.value;
    });
    return anyTranslated
      ? { hasTranslation: true, value: mapped }
      : { hasTranslation: false, value: undefined };
  }

  if (isPlainObject(node)) {
    const out = {};
    let anyTranslated = false;
    const keys = Object.keys(node).sort();
    for (const key of keys) {
      const norm = normalizeKey(key);
      if (SKIP_SUBTREE_KEYS.has(norm) || SKIP_LEAF_KEYS.has(norm)) {
        if (insideArray) {
          out[key] = node[key];
        }
        continue;
      }
      const res = buildOverlayTree(node[key], translateFn, key, false);
      if (res.hasTranslation) {
        out[key] = res.value;
        anyTranslated = true;
      } else if (insideArray) {
        out[key] = node[key];
      }
    }
    return anyTranslated
      ? { hasTranslation: true, value: out }
      : { hasTranslation: false, value: insideArray ? node : undefined };
  }

  return { hasTranslation: false, value: node };
}

/* ============================================================================
 * 6. HTTP Translation Providers, Retry/Backoff & Concurrency Control
 * ========================================================================== */

function sleep(ms) {
  return new Promise((resolvePromise) => setTimeout(resolvePromise, ms));
}

export async function withRetry(fn, { maxRetries = 3, baseDelayMs = 500, sleepFn = sleep } = {}) {
  let lastError;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn(attempt);
    } catch (err) {
      lastError = err;
      const status = err?.status;
      const retryable =
        err?.retryable === true ||
        status === 429 ||
        (typeof status === 'number' && status >= 500 && status < 600) ||
        (status === undefined && err?.name !== 'ConfigError');

      if (!retryable || attempt >= maxRetries) {
        throw err;
      }
      const delayMs =
        typeof err?.retryAfterMs === 'number' && err.retryAfterMs > 0
          ? err.retryAfterMs
          : baseDelayMs * 2 ** attempt;
      await sleepFn(delayMs);
    }
  }
  throw lastError;
}

export async function mapWithConcurrency(items, concurrency, worker) {
  const results = new Array(items.length);
  let cursor = 0;
  const limit = Math.max(1, Math.min(concurrency, items.length || 1));

  const runners = Array.from({ length: limit }, async () => {
    while (cursor < items.length) {
      const idx = cursor++;
      results[idx] = await worker(items[idx], idx);
    }
  });

  await Promise.all(runners);
  return results;
}

export function chunkArray(items, size) {
  const batchSize = Math.max(1, size);
  const chunks = [];
  for (let i = 0; i < items.length; i += batchSize) {
    chunks.push(items.slice(i, i + batchSize));
  }
  return chunks;
}

function makeHttpError(provider, status, bodyText, retryAfterHeader) {
  const err = new Error(`[i18n-preset] ${provider} HTTP ${status}: ${bodyText.slice(0, 300)}`);
  err.status = status;
  if (retryAfterHeader) {
    const seconds = Number(retryAfterHeader);
    if (!Number.isNaN(seconds) && seconds > 0) {
      err.retryAfterMs = seconds * 1000;
    }
  }
  return err;
}

/**
 * Creates a batch translator backed by `libretranslate`, `openai`, or `deepl`.
 * Returns `async (texts: string[], { from, to }) => string[]`.
 */
export function createHttpTranslator({
  provider = process.env.I18N_PROVIDER || 'libretranslate',
  apiUrl = process.env.I18N_API_URL || '',
  apiKey = process.env.I18N_API_KEY || '',
  model = process.env.I18N_MODEL || 'gpt-4o-mini',
  maxRetries = Number(process.env.I18N_MAX_RETRIES ?? 3),
  baseDelayMs = Number(process.env.I18N_BASE_DELAY_MS ?? 500),
  fetchImpl = globalThis.fetch,
  sleepFn = sleep,
} = {}) {
  const normProvider = String(provider).toLowerCase();
  const endpoint = apiUrl || DEFAULT_PROVIDER_URLS[normProvider];
  if (!endpoint) {
    const err = new Error(`[i18n-preset] Unsupported I18N_PROVIDER "${provider}". Use libretranslate, openai, or deepl.`);
    err.name = 'ConfigError';
    throw err;
  }

  return async function translateBatch(texts, { from, to }) {
    if (texts.length === 0) return [];
    if (typeof fetchImpl !== 'function') {
      const err = new Error('[i18n-preset] No fetch implementation available.');
      err.name = 'ConfigError';
      throw err;
    }

    return withRetry(
      async () => {
        if (normProvider === 'gtx') {
          const results = await Promise.all(
            texts.map(async (text) => {
              const url = `${endpoint}?client=gtx&sl=${encodeURIComponent(from)}&tl=${encodeURIComponent(to)}&dt=t&q=${encodeURIComponent(text)}`;
              const res = await fetchImpl(url, { method: 'GET' });
              if (!res.ok) {
                throw makeHttpError('gtx', res.status, await res.text(), res.headers?.get?.('retry-after'));
              }
              const data = await res.json();
              if (!Array.isArray(data?.[0])) {
                throw new Error('[i18n-preset] Unexpected gtx response shape.');
              }
              return data[0].map((seg) => (Array.isArray(seg) ? String(seg[0] ?? '') : '')).join('');
            }),
          );
          return results;
        }

        if (normProvider === 'libretranslate') {
          const payload = {
            q: texts.length === 1 ? texts[0] : texts,
            source: from,
            target: to,
            format: 'text',
            ...(apiKey ? { api_key: apiKey } : {}),
          };
          const res = await fetchImpl(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          });
          if (!res.ok) {
            throw makeHttpError('libretranslate', res.status, await res.text(), res.headers?.get?.('retry-after'));
          }
          const data = await res.json();
          const out = data?.translatedText;
          if (Array.isArray(out) && out.length === texts.length) return out.map(String);
          if (typeof out === 'string' && texts.length === 1) return [out];
          throw new Error('[i18n-preset] Unexpected LibreTranslate response shape.');
        }

        if (normProvider === 'deepl') {
          if (!apiKey) {
            const err = new Error('[i18n-preset] I18N_API_KEY is required for provider "deepl".');
            err.name = 'ConfigError';
            throw err;
          }
          const res = await fetchImpl(endpoint, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `DeepL-Auth-Key ${apiKey}`,
            },
            body: JSON.stringify({
              text: texts,
              source_lang: from.toUpperCase(),
              target_lang: to.toUpperCase(),
            }),
          });
          if (!res.ok) {
            throw makeHttpError('deepl', res.status, await res.text(), res.headers?.get?.('retry-after'));
          }
          const data = await res.json();
          if (!Array.isArray(data?.translations) || data.translations.length !== texts.length) {
            throw new Error('[i18n-preset] Unexpected DeepL response shape.');
          }
          return data.translations.map((t) => String(t.text ?? ''));
        }

        if (normProvider === 'openai') {
          if (!apiKey) {
            const err = new Error('[i18n-preset] I18N_API_KEY is required for provider "openai".');
            err.name = 'ConfigError';
            throw err;
          }
          const systemPrompt = [
            `Translate the JSON array of UI strings from "${from}" to "${to}".`,
            'Preserve any placeholder tokens like __I18N_PH_0__ verbatim.',
            'Return ONLY a JSON object of the form {"translations": ["..."]} with the exact same length and order.',
          ].join(' ');

          const res = await fetchImpl(endpoint, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${apiKey}`,
            },
            body: JSON.stringify({
              model,
              temperature: 0,
              response_format: { type: 'json_object' },
              messages: [
                { role: 'system', content: systemPrompt },
                { role: 'user', content: JSON.stringify(texts) },
              ],
            }),
          });
          if (!res.ok) {
            throw makeHttpError('openai', res.status, await res.text(), res.headers?.get?.('retry-after'));
          }
          const data = await res.json();
          const content = data?.choices?.[0]?.message?.content;
          const parsed = typeof content === 'string' ? JSON.parse(content) : null;
          if (!Array.isArray(parsed?.translations) || parsed.translations.length !== texts.length) {
            throw new Error('[i18n-preset] Unexpected OpenAI translation response shape.');
          }
          return parsed.translations.map(String);
        }

        const err = new Error(`[i18n-preset] Unsupported provider "${normProvider}".`);
        err.name = 'ConfigError';
        throw err;
      },
      { maxRetries, baseDelayMs, sleepFn },
    );
  };
}

/* ============================================================================
 * 7. End-to-End Preset Orchestrator
 * ========================================================================== */

/**
 * Walks an existing overlay alongside a source tree and returns a map of
 * `sourceText -> existingTranslatedText` so offline/cache-only builds can
 * preserve already-translated strings from `languages.edn`.
 */
function indexExistingOverlay(sourceNode, existingNode, parentKey = '', out = new Map()) {
  if (existingNode === undefined || existingNode === null) return out;

  if (typeof sourceNode === 'string' && typeof existingNode === 'string') {
    if (isTranslatableNode(parentKey, sourceNode) && !out.has(sourceNode)) {
      out.set(sourceNode, existingNode);
    }
    return out;
  }

  if (Array.isArray(sourceNode) && Array.isArray(existingNode)) {
    const len = Math.min(sourceNode.length, existingNode.length);
    for (let i = 0; i < len; i++) {
      indexExistingOverlay(sourceNode[i], existingNode[i], parentKey, out);
    }
    return out;
  }

  if (isPlainObject(sourceNode) && isPlainObject(existingNode)) {
    for (const key of Object.keys(sourceNode)) {
      if (key in existingNode) {
        indexExistingOverlay(sourceNode[key], existingNode[key], key, out);
      }
    }
  }

  return out;
}

/**
 * Runs the full i18n translation preset over `confsDir`.
 */
export async function runI18nPreset({
  confsDir = DEFAULT_CONFS_DIR,
  cachePath = DEFAULT_CACHE_PATH,
  outputPath = DEFAULT_OUTPUT_PATH,
  modules = DEFAULT_MODULES,
  locales = null,
  dryRun = false,
  offline = false,
  provider = process.env.I18N_PROVIDER || 'libretranslate',
  apiUrl = process.env.I18N_API_URL || '',
  apiKey = process.env.I18N_API_KEY || '',
  model = process.env.I18N_MODEL || 'gpt-4o-mini',
  batchSize = Number(process.env.I18N_BATCH_SIZE ?? 20),
  concurrency = Number(process.env.I18N_CONCURRENCY ?? 3),
  maxRetries = Number(process.env.I18N_MAX_RETRIES ?? 3),
  baseDelayMs = Number(process.env.I18N_BASE_DELAY_MS ?? 500),
  fetchImpl = globalThis.fetch,
  translator = null,
  sleepFn = sleep,
  quiet = false,
} = {}) {
  // 1. Read i18n.edn to determine base locale & target locales
  const i18nEdnPath = join(confsDir, 'i18n.edn');
  if (!existsSync(i18nEdnPath)) {
    throw new Error(`[i18n-preset] Missing ${i18nEdnPath}`);
  }
  const i18nConf = parseEdnRaw(readFileSync(i18nEdnPath, 'utf8'));
  const defaultLocale = String(i18nConf?.i18n?.default ?? 'en');
  const declaredLocales = Array.isArray(i18nConf?.languages)
    ? i18nConf.languages.map((l) => String(l.code)).filter(Boolean)
    : [defaultLocale];

  const allLocales = Array.from(new Set(declaredLocales)).sort();
  const targetLocales = (
    locales && locales.length > 0
      ? locales.filter((l) => l !== defaultLocale)
      : allLocales.filter((l) => l !== defaultLocale)
  ).sort();

  // 2. Parse all requested source modules
  const parsedModules = {};
  const moduleSources = {};
  const sortedModules = [...new Set(modules)].sort();

  for (const modName of sortedModules) {
    const filePath = join(confsDir, `${modName}.edn`);
    if (!existsSync(filePath)) continue;
    parsedModules[modName] = parseEdnRaw(readFileSync(filePath, 'utf8'));
  }

  for (const modName of sortedModules) {
    if (!parsedModules[modName]) continue;
    moduleSources[modName] = extractModuleSource(modName, parsedModules[modName], parsedModules);
  }

  // 3. Collect unique translatable source strings (sorted for determinism)
  const uniqueSourceStrings = new Set();
  for (const modName of sortedModules) {
    const src = moduleSources[modName];
    if (!src) continue;
    for (const item of collectTranslatableNodes(src, [modName])) {
      uniqueSourceStrings.add(item.text);
    }
  }
  const orderedStrings = [...uniqueSourceStrings].sort();

  // 4. Load deterministic SHA-256 cache & existing overlays (if any)
  const cache = loadCache(cachePath);
  const existingLanguages = existsSync(outputPath)
    ? parseEdnRaw(readFileSync(outputPath, 'utf8'))
    : {};

  // 5. Translate per target locale
  const translateBatch =
    translator ??
    (dryRun || offline
      ? null
      : createHttpTranslator({
          provider,
          apiUrl,
          apiKey,
          model,
          maxRetries,
          baseDelayMs,
          fetchImpl,
          sleepFn,
        }));

  const stats = {
    defaultLocale,
    targetLocales,
    modules: sortedModules.filter((m) => Boolean(moduleSources[m])),
    uniqueStrings: orderedStrings.length,
    cacheHits: 0,
    cacheMisses: 0,
    translatedViaApi: 0,
    fallbackCount: 0,
    dryRun,
    offline,
  };

  const resultOverlays = { [defaultLocale]: {} };

  for (const locale of targetLocales) {
    // Index existing overlay values for this locale (used as offline fallback)
    const existingMap = new Map();
    const existingLocaleDict = isPlainObject(existingLanguages?.[locale]) ? existingLanguages[locale] : {};
    for (const modName of stats.modules) {
      if (moduleSources[modName] && existingLocaleDict[modName]) {
        indexExistingOverlay(moduleSources[modName], existingLocaleDict[modName], '', existingMap);
      }
    }

    const localeTranslations = new Map();
    const pending = [];

    for (const text of orderedStrings) {
      const { masked, tokens } = maskPlaceholders(text);
      const key = computeCacheKey(masked, defaultLocale, locale);
      if (Object.prototype.hasOwnProperty.call(cache.entries, key)) {
        stats.cacheHits++;
        localeTranslations.set(text, restorePlaceholders(cache.entries[key], tokens));
      } else {
        stats.cacheMisses++;
        pending.push({ text, masked, tokens, key });
      }
    }

    if (pending.length > 0 && !dryRun && !offline && translateBatch) {
      const batches = chunkArray(pending, batchSize);
      const batchResults = await mapWithConcurrency(batches, concurrency, async (batch) => {
        const maskedInputs = batch.map((b) => b.masked);
        const translatedMasked = await translateBatch(maskedInputs, {
          from: defaultLocale,
          to: locale,
        });
        return batch.map((item, i) => ({
          ...item,
          translatedMasked: translatedMasked[i],
        }));
      });

      for (const batchOut of batchResults) {
        for (const item of batchOut) {
          cache.entries[item.key] = item.translatedMasked;
          localeTranslations.set(item.text, restorePlaceholders(item.translatedMasked, item.tokens));
          stats.translatedViaApi++;
        }
      }
    } else if (pending.length > 0) {
      // Dry-run or offline cache-only mode: prefer existing overlay value, else source text
      for (const item of pending) {
        const fallback = existingMap.get(item.text) ?? item.text;
        localeTranslations.set(item.text, fallback);
        stats.fallbackCount++;
      }
    }

    // Reconstruct deterministic module overlays for this locale
    const localeOverlay = {};
    for (const modName of stats.modules) {
      const src = moduleSources[modName];
      if (!src) continue;
      const built = buildOverlayTree(src, (s) => localeTranslations.get(s) ?? s);
      if (built.hasTranslation && built.value !== undefined) {
        localeOverlay[modName] = built.value;
      }
    }
    resultOverlays[locale] = localeOverlay;
  }

  // Ensure every declared locale exists in output (sorted)
  const orderedOutput = {};
  for (const locale of Object.keys(resultOverlays).sort()) {
    orderedOutput[locale] = resultOverlays[locale];
  }

  const ednOutput = `${stringifyEdnDeterministic(orderedOutput)}\n`;

  if (!dryRun) {
    saveCache(cachePath, cache);
    writeFileSync(outputPath, ednOutput, 'utf8');
  }

  if (!quiet) {
    const mode = dryRun ? 'dry-run' : offline ? 'offline/cache-only' : `provider:${provider}`;
    console.log(
      `✔ i18n-preset (${mode}): ${stats.modules.length} modules, ${targetLocales.length} locales, ` +
        `${stats.uniqueStrings} strings (${stats.cacheHits} cached, ${stats.translatedViaApi} translated, ${stats.fallbackCount} fallback)`,
    );
  }

  return { edn: ednOutput, overlays: orderedOutput, cache, stats };
}

/* ============================================================================
 * 8. CLI Entrypoint
 * ========================================================================== */

function parseCliArgs(argv) {
  const opts = {
    dryRun: process.env.I18N_DRY_RUN === '1' || process.env.I18N_DRY_RUN === 'true',
    offline: process.env.I18N_OFFLINE === '1' || process.env.I18N_OFFLINE === 'true',
  };

  for (const arg of argv) {
    if (arg === '--dry-run') opts.dryRun = true;
    else if (arg === '--offline' || arg === '--cache-only') opts.offline = true;
    else if (arg === '--quiet') opts.quiet = true;
    else if (arg.startsWith('--provider=')) opts.provider = arg.slice('--provider='.length);
    else if (arg.startsWith('--api-url=')) opts.apiUrl = arg.slice('--api-url='.length);
    else if (arg.startsWith('--modules=')) {
      opts.modules = arg.slice('--modules='.length).split(',').map((s) => s.trim()).filter(Boolean);
    } else if (arg.startsWith('--locales=')) {
      opts.locales = arg.slice('--locales='.length).split(',').map((s) => s.trim()).filter(Boolean);
    } else if (arg.startsWith('--output=')) {
      opts.outputPath = resolve(arg.slice('--output='.length));
    } else if (arg.startsWith('--cache=')) {
      opts.cachePath = resolve(arg.slice('--cache='.length));
    } else if (arg.startsWith('--confs-dir=')) {
      opts.confsDir = resolve(arg.slice('--confs-dir='.length));
    } else if (arg.startsWith('--batch-size=')) {
      opts.batchSize = Number(arg.slice('--batch-size='.length));
    } else if (arg.startsWith('--concurrency=')) {
      opts.concurrency = Number(arg.slice('--concurrency='.length));
    }
  }
  return opts;
}

const isDirectRun =
  process.argv[1] && resolve(process.argv[1]) === resolve(__filename);

if (isDirectRun) {
  runI18nPreset(parseCliArgs(process.argv.slice(2))).catch((err) => {
    console.error(err instanceof Error ? err.message : err);
    process.exit(1);
  });
}
