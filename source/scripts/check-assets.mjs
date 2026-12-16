#!/usr/bin/env node
/**
 * ASSET MANIFEST GUARD
 * --------------------
 * Verifies that every site-root absolute path declared in the EDN module base
 * (`confs/...` — every `.edn` module) actually exists in `public/`.
 *
 * This is the guard that keeps the topology honest: moving a file in
 * `public/` without updating the manifest (or the other way round) fails the
 * build instead of shipping a broken <img>.
 */
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..');
const ednDir = join(root, 'code', 'confs');
const publicDir = join(root, 'public');

/** Every `.edn` module file under the base, recursively. */
function ednFiles(dir) {
	const out = [];
	for (const entry of readdirSync(dir, { withFileTypes: true })) {
		if (entry.isDirectory()) out.push(...ednFiles(join(dir, entry.name)));
		else if (entry.name.endsWith('.edn')) out.push(join(dir, entry.name));
	}
	return out;
}

/** Collect every double-quoted string in an EDN document (lexical scan). */
function strings(source) {
	const out = [];
	const re = /"((?:[^"\\]|\\.)*)"/g;
	for (const match of source.matchAll(re)) {
		out.push(JSON.parse(`"${match[1]}"`));
	}
	return out;
}

/** Paths that are routes or generated at build time, not static files. */
const IGNORED = [
	/^\/api\//,
	/^\/orion-frames\//,
	/^\/rss\.xml$/,
	/^\/feed\.json$/,
	/^\/llms\.txt$/,
	/^\/p2p\.json$/,
];

/** Only file-ish values (with an extension) are static assets we can verify. */
const ASSET_LIKE = /\.[a-zA-Z0-9]{2,5}$/;

const missing = [];
let checked = 0;

const moduleFiles = ednFiles(ednDir);

for (const file of moduleFiles) {
	const source = readFileSync(file, 'utf8');
	for (const value of strings(source)) {
		if (!value.startsWith('/')) continue;
		if (!ASSET_LIKE.test(value)) continue;
		if (IGNORED.some((pattern) => pattern.test(value))) continue;
		// Templates (e.g. frame_{index}.jpg) are resolved at runtime.
		if (value.includes('{')) continue;
		// Unresolved module references (#[variables:...]) are not static paths.
		if (value.includes('#[')) continue;
		checked += 1;
		if (!existsSync(join(publicDir, value))) {
			missing.push(`${file.replace(ednDir, 'confs')} -> ${value}`);
		}
	}
}

if (missing.length > 0) {
	console.error('\n✖ Asset manifest is out of sync with public/:\n');
	for (const entry of missing) console.error(`   ${entry}`);
	console.error('\n   Update the manifest module (controllers/assets.edn) and re-run.\n');
	process.exit(1);
}

console.log(`✔ asset manifest OK (${checked} paths across ${moduleFiles.length} EDN modules)`);
