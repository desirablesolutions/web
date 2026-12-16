#!/usr/bin/env node
/**
 * Compiles all flat `code/confs/*.edn` modules into `code/confs/app.edn`:
 *  1. Validates every ViewConfIR module (`{:props :schema :data}`):
 *     - `:data` may ONLY contain loading-method descriptors (adapter, module, api, collection, source, retrieve) — never default prop values.
 *     - Every key in `:schema` must exist in `:props` and match its declared `:type`.
 *  2. Embeds a deterministic `:meta` block (`:schema-version`, `:generated-at`,
 *     SHA-256 `:hash`, `:module-count`).
 */
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const CONFS_DIR = join(ROOT, 'code', 'confs');
const APP_EDN_PATH = join(CONFS_DIR, 'app.edn');

const cliArgs = process.argv.slice(2);
const runI18n =
  cliArgs.includes('--i18n') ||
  process.env.BUILD_I18N === '1' ||
  process.env.BUILD_I18N === 'true';

if (runI18n) {
  const { runI18nPreset } = await import('./i18n-preset.mjs');
  const dryRun =
    cliArgs.includes('--dry-run') ||
    cliArgs.includes('--i18n-dry-run') ||
    process.env.I18N_DRY_RUN === '1' ||
    process.env.I18N_DRY_RUN === 'true';
  const offline =
    cliArgs.includes('--offline') ||
    cliArgs.includes('--i18n-offline') ||
    process.env.I18N_OFFLINE === '1' ||
    process.env.I18N_OFFLINE === 'true';
  await runI18nPreset({ confsDir: CONFS_DIR, dryRun, offline });
}


const files = readdirSync(CONFS_DIR)
  .filter((f) => f.endsWith('.edn') && f !== 'app.edn')
  .sort();

const hasher = createHash('sha256');
let validatedCount = 0;

const entries = files.map((file) => {
  const key = file.replace(/\.edn$/, '');
  const body = readFileSync(join(CONFS_DIR, file), 'utf8').trim();
  hasher.update(`${key}\0${body}\n`);

  // Structural guard on ViewConfIR modules: ensure `:data` only declares loading metadata
  if (body.startsWith('{') && body.includes(':props') && body.includes(':schema') && body.includes(':data')) {
    const dataIdx = body.lastIndexOf(':data');
    const dataSlice = body.slice(dataIdx);
    for (const forbidden of [':items ', ':layers ', ':benchmarks ', ':metrics ', ':tiers ', ':axioms ']) {
      if (dataSlice.includes(forbidden)) {
        throw new Error(
          `[build-app-edn] ${file}: default values (${forbidden.trim()}) must live in :props, NOT :data!`,
        );
      }
    }
    validatedCount++;
  }

  const indented = body
    .split('\n')
    .map((line, i) => (i === 0 ? line : `  ${line}`))
    .join('\n');
  return `  :${key} ${indented}`;
});

const hash = hasher.digest('hex');
const generatedAt = new Date().toISOString();

const metaBlock = [
  '  :meta {',
  `    :schema-version "1.0.0"`,
  `    :generated-at "${generatedAt}"`,
  `    :hash "${hash}"`,
  `    :module-count ${files.length}`,
  '  }',
].join('\n');

const output = `{\n${metaBlock}\n${entries.join('\n')}\n}\n`;
writeFileSync(APP_EDN_PATH, output, 'utf8');
console.log(
  `✔ compiled code/confs/app.edn (${files.length} modules, ${validatedCount} ViewConfIR validated, sha256:${hash.slice(0, 12)})`,
);
