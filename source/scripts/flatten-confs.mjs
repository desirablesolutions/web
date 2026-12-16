/**
 * ONE-OFF: consolidate the role-filed EDN base (models/edn/{views,models,
 * controllers,data,languages}) into the flat `code/confs/` folder:
 *
 *   - every module becomes one flat file (confs/<name>.edn)
 *   - paired conf+data files are COMBINED (pricing, views, story)
 *   - the five language dictionaries combine into one languages.edn keyed by
 *     locale, with namespaces matching the flat conf keys (:nav -> :routes)
 *   - app.edn is GENERATED as the merged schema of the entire file tree
 */
import { readFileSync, writeFileSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseEdn, stringifyEdn } from '../code/vendors/edn/index.ts';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..');
const base = join(root, 'code', 'models', 'edn');
const out = join(root, 'code', 'confs');
mkdirSync(out, { recursive: true });

const read = (p) => parseEdn(readFileSync(join(base, `${p}.edn`), 'utf8'));
const write = (name, value) => {
  writeFileSync(join(out, `${name}.edn`), `${stringifyEdn(value)}\n`);
  console.log(`confs/${name}.edn`);
};

/* 1. unpaired modules: flat rename only */
const flat = {
  views: ['banner', 'footer', 'hero', 'navbar', 'profile', 'sections', 'transition'],
  models: ['favicons', 'seo', 'site', 'watermark'],
  controllers: ['assets', 'audio', 'endpoints', 'i18n', 'routes'],
  data: ['about', 'faq', 'mission', 'partners', 'scrollrail', 'testimonials', 'vectorfield'],
};
for (const [role, names] of Object.entries(flat)) {
  for (const name of names) write(name, read(`${role}/${name}`));
}

/* 2. renames that avoid collisions / clarify */
write('feature-flags', read('controllers/features')); // flags -> feature-flags
write('features', read('data/features')); // feature blocks -> features
write('donor-stars', read('data/donorStars'));
write('hero-widgets', read('data/heroWidgets'));

/* 3. COMBINED: pricing conf + pricing tiers */
const pricingConf = read('views/pricing');
const pricingData = read('data/pricing');
write('pricing', { ...pricingConf, tiers: pricingData });

/* 4. COMBINED: views conf + view payloads (architecture/economy/manifesto) */
const viewsConf = read('views/views');
const viewsData = read('data/views');
const mergedViews = {};
for (const key of new Set([...Object.keys(viewsConf), ...Object.keys(viewsData)])) {
  mergedViews[key] = { ...(viewsConf[key] ?? {}), ...(viewsData[key] ?? {}) };
}
write('views', mergedViews);

/* 5. COMBINED: story conf + chapters + energy */
const storyConf = read('views/story');
write('story', {
  ...storyConf,
  chapters: read('data/chapters'),
  energy: read('data/energy'),
});

/* 6. languages: one flat module keyed by locale; :nav namespace -> :routes */
const languages = {};
for (const file of readdirSync(join(base, 'languages')).filter((f) => f.endsWith('.edn'))) {
  const locale = file.replace(/\.edn$/, '');
  const dict = read(`languages/${file.replace(/\.edn$/, '')}`);
  if (dict && typeof dict === 'object' && 'nav' in dict) {
    dict.routes = dict.nav;
    delete dict.nav;
  }
  languages[locale] = dict ?? {};
}
write('languages', languages);

/* 7. shared variables */
write('variables', read('variables'));

/* 8. app.edn — the generated schema of the entire file tree, all flat:
      one key per module file (:pricing, :views, :story, :languages, ...) */
const app = {};
for (const file of readdirSync(out).filter((f) => f.endsWith('.edn') && f !== 'app.edn').sort()) {
  app[file.replace(/\.edn$/, '')] = parseEdn(readFileSync(join(out, file), 'utf8'));
}
write('app', app);
console.log(`app.edn: ${Object.keys(app).length} module keys ->`, Object.keys(app).join(', '));

/* 9. remove the old role tree */
rmSync(base, { recursive: true });
console.log('removed code/models/edn');
