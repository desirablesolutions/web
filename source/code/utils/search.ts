/**
 * CLIENT-SIDE FULL-TEXT SEARCH ENGINE
 * -----------------------------------
 * Indexes ALL LOGOS-OS routes, theory thinkers, quotes, sectors, world regions,
 * merch products, 50-app competitors + FAANG+M offenders, governance clauses,
 * use cases, action kit, roles, updates, agents, and citations with weighted
 * multi-token + fuzzy scoring and explicit URLs.
 */
import { routeList } from '@/routes';
import { resolveContentSource } from '@/configs/surface';
import { TESTIMONIALS_DATA } from '@/utils/data';

export type SearchCategory =
  | 'all'
  | 'route'
  | 'theory'
  | 'competitor'
  | 'sector'
  | 'merch'
  | 'quote'
  | 'world'
  | 'governance'
  | 'other';

export interface SearchDocument {
  id: string;
  title: string;
  url: string;
  category: Exclude<SearchCategory, 'all'>;
  snippet: string;
  keywords: string;
}

export interface SearchResult extends SearchDocument {
  score: number;
}

let cachedIndex: SearchDocument[] | null = null;

function buildIndex(): SearchDocument[] {
  if (cachedIndex) return cachedIndex;
  const docs: SearchDocument[] = [];

  // 1. All registered routes
  for (const r of routeList) {
    docs.push({
      id: `route:${r.id}`,
      title: r.title ?? r.id,
      url: r.path,
      category: 'route',
      snippet: r.description ?? r.path,
      keywords: `${r.id} ${r.path} ${r.name ?? ''}`,
    });
  }

  // 2. Theory compendium (Bateson, Lacan, Marx, 13 Pillars incl. Karl Popper, Haiti)
  try {
    const theory = resolveContentSource<{
      bateson?: { name: string; summary: string; concepts?: Array<{ title: string; description: string }> };
      lacan?: { name: string; summary: string; concepts?: Array<{ title: string; description: string }> };
      marx?: { name: string; summary: string; concepts?: Array<{ title: string; description: string }> };
      grandparents?: Array<{ id: string; name: string; epithet: string; keyWork: string; coreIdea: string; domain: string }>;
      haitianContributors?: Array<{ id: string; name: string; field: string; keyWork: string; contribution: string }>;
    }>('theory');

    if (theory.bateson) {
      docs.push({
        id: 'theory:bateson',
        title: `Theory: ${theory.bateson.name}`,
        url: '/theory#bateson',
        category: 'theory',
        snippet: theory.bateson.summary,
        keywords: 'cybernetics ecology mind double bind',
      });
    }
    if (theory.lacan) {
      docs.push({
        id: 'theory:lacan',
        title: `Theory: ${theory.lacan.name}`,
        url: '/theory#lacan',
        category: 'theory',
        snippet: theory.lacan.summary,
        keywords: 'sinthome borromean knot psychoanalysis signifier',
      });
    }
    if (theory.marx) {
      docs.push({
        id: 'theory:marx',
        title: `Theory: ${theory.marx.name}`,
        url: '/theory#marx',
        category: 'theory',
        snippet: theory.marx.summary,
        keywords: 'general intellect political economy ai alienation',
      });
    }
    for (const g of theory.grandparents ?? []) {
      docs.push({
        id: `theory:${g.id}`,
        title: `${g.name} — ${g.epithet}`,
        url: `/theory/${g.id}`,
        category: 'theory',
        snippet: g.coreIdea,
        keywords: `${g.domain} ${g.keyWork}`,
      });
    }
    for (const h of theory.haitianContributors ?? []) {
      docs.push({
        id: `theory:haiti:${h.id}`,
        title: `${h.name} (${h.field})`,
        url: `/theory/${h.id}`,
        category: 'theory',
        snippet: h.contribution,
        keywords: `haiti ${h.keyWork}`,
      });
    }
  } catch {}

  // 3. Quotes & Intellectual Lineage (incl. Karl Popper Paradox of Tolerance)
  for (const q of TESTIMONIALS_DATA) {
    docs.push({
      id: `quote:${q.id}`,
      title: `${q.name} — ${q.metricImpact ?? q.role}`,
      url: '/quotes',
      category: 'quote',
      snippet: q.quote,
      keywords: `${q.name} ${q.role} ${q.organization} quote tolerance freedom peace`,
    });
  }

  // 4. Competitors (FAANG+M Offenders + 50-App Matrix)
  try {
    const comp = resolveContentSource<{
      offenders?: Array<{ slug: string; name: string; headline: string; summary: string }>;
      apps?: Array<{ name: string; category: string; vendor: string; logosReplacement: string; whyReplace: string }>;
    }>('competitors');

    for (const o of comp.offenders ?? []) {
      docs.push({
        id: `offender:${o.slug}`,
        title: `${o.name} — Offender Dossier`,
        url: `/competitors/${o.slug}`,
        category: 'competitor',
        snippet: o.headline || o.summary,
        keywords: `big tech faang boycott offender ${o.name} ${o.slug}`,
      });
    }
    for (const a of comp.apps ?? []) {
      docs.push({
        id: `app:${a.name.toLowerCase()}`,
        title: `${a.name} → ${a.logosReplacement}`,
        url: '/competitors#matrix',
        category: 'competitor',
        snippet: a.whyReplace,
        keywords: `${a.category} ${a.vendor} replace alternative`,
      });
    }
  } catch {}

  // 5. 12 Sectors
  try {
    const sectors = resolveContentSource<{
      sectors?: Array<{ slug: string; name: string; definition?: string; rawTech?: string }>;
    }>('sectors');
    for (const s of sectors.sectors ?? []) {
      docs.push({
        id: `sector:${s.slug}`,
        title: `Sector: ${s.name}`,
        url: `/sectors/${s.slug}`,
        category: 'sector',
        snippet: s.definition ?? `Cybernetic control sector: ${s.name}`,
        keywords: `sector ${s.slug} ${s.rawTech ?? ''}`,
      });
    }
  } catch {}

  // 6. Merch products
  try {
    const merch = resolveContentSource<{
      products?: Array<{ id: string; name: string; category: string; price: number; description: string }>;
    }>('merch');
    for (const m of merch.products ?? []) {
      docs.push({
        id: `merch:${m.id}`,
        title: `${m.name} ($${m.price})`,
        url: `/merch/${m.id}`,
        category: 'merch',
        snippet: m.description,
        keywords: `merch shop store ${m.category}`,
      });
    }
  } catch {}

  // 7. World regions
  try {
    const world = resolveContentSource<{
      regions?: Array<{ id: string; name: string; subregion: string; summary?: string }>;
    }>('world');
    for (const w of world.regions ?? []) {
      docs.push({
        id: `world:${w.id}`,
        title: `World Atlas: ${w.name}`,
        url: '/world',
        category: 'world',
        snippet: w.summary ?? w.subregion,
        keywords: `world crisis heatmap ${w.subregion}`,
      });
    }
  } catch {}

  // 8. Governance DCO values & clauses
  try {
    const gov = resolveContentSource<{
      values?: Array<{ id: string; name: string; rule: string; balance: string }>;
      charterClauses?: Array<{ code: string; title: string; body: string }>;
    }>('governance');
    for (const v of gov.values ?? []) {
      docs.push({
        id: `gov:val:${v.id}`,
        title: `DCO Value: ${v.name}`,
        url: '/governance#value-graph',
        category: 'governance',
        snippet: v.rule,
        keywords: `governance dao dco constitution ${v.balance}`,
      });
    }
    for (const c of gov.charterClauses ?? []) {
      docs.push({
        id: `gov:clause:${c.code}`,
        title: `Charter ${c.code}: ${c.title}`,
        url: '/governance#charter',
        category: 'governance',
        snippet: c.body,
        keywords: `governance charter boycott constitution`,
      });
    }
  } catch {}

  // 9. Use cases, Roles, Updates, Citations
  try {
    const uc = resolveContentSource<{ cases?: Array<{ slug: string; title: string; summary: string }> }>('usecases');
    for (const u of uc.cases ?? []) {
      docs.push({
        id: `usecase:${u.slug}`,
        title: u.title,
        url: `/usecases/${u.slug}`,
        category: 'other',
        snippet: u.summary,
        keywords: `usecase workflow ${u.slug}`,
      });
    }
  } catch {}

  try {
    const roles = resolveContentSource<{ roles?: Array<{ slug: string; title: string; tagline?: string }> }>('roles');
    for (const r of roles.roles ?? []) {
      docs.push({
        id: `role:${r.slug}`,
        title: `Role: ${r.title}`,
        url: `/roles/${r.slug}`,
        category: 'other',
        snippet: r.tagline ?? r.title,
        keywords: `role ${r.slug}`,
      });
    }
  } catch {}

  try {
    const updates = resolveContentSource<{ updates?: Array<{ slug: string; title: string; summary: string }> }>('updates');
    for (const u of updates.updates ?? []) {
      docs.push({
        id: `update:${u.slug}`,
        title: u.title,
        url: `/updates/${u.slug}`,
        category: 'other',
        snippet: u.summary,
        keywords: `update changelog release ${u.slug}`,
      });
    }
  } catch {}

  cachedIndex = docs;
  return docs;
}

function isSubsequence(needle: string, haystack: string): boolean {
  let i = 0;
  for (let j = 0; j < haystack.length && i < needle.length; j++) {
    if (haystack[j] === needle[i]) i++;
  }
  return i === needle.length;
}

function scoreDocument(doc: SearchDocument, tokens: string[], rawQuery: string): number {
  const title = doc.title.toLowerCase();
  const url = doc.url.toLowerCase();
  const snippet = doc.snippet.toLowerCase();
  const keywords = doc.keywords.toLowerCase();

  let score = 0;

  // Full phrase boosts
  if (title === rawQuery) score += 120;
  else if (title.startsWith(rawQuery)) score += 75;
  else if (title.includes(rawQuery)) score += 45;
  if (url.includes(rawQuery)) score += 40;
  if (snippet.includes(rawQuery)) score += 20;

  // Multi-token AND/weighted matching
  let matchedTokens = 0;
  for (const tok of tokens) {
    let tokenScore = 0;
    if (title.includes(tok)) tokenScore += 30;
    if (url.includes(tok)) tokenScore += 24;
    if (keywords.includes(tok)) tokenScore += 18;
    if (snippet.includes(tok)) tokenScore += 12;
    if (tokenScore === 0 && tok.length >= 3 && isSubsequence(tok, title)) {
      tokenScore += 6;
    }
    if (tokenScore > 0) {
      matchedTokens++;
      score += tokenScore;
    }
  }

  // Require all tokens to match when query has multiple words
  if (tokens.length > 1 && matchedTokens < tokens.length) {
    return 0;
  }

  return score;
}

export function getSearchIndexCount(): number {
  return buildIndex().length;
}

export function searchSite(
  query: string,
  category: SearchCategory = 'all',
  limit = 24,
): SearchResult[] {
  const docs = buildIndex();
  const scoped = category === 'all' ? docs : docs.filter((d) => d.category === category);
  const raw = query.trim().toLowerCase();

  if (!raw) {
    return scoped.slice(0, limit).map((d) => ({ ...d, score: 1 }));
  }

  const tokens = raw.split(/\s+/).filter(Boolean);
  const scored: SearchResult[] = [];

  for (const doc of scoped) {
    const score = scoreDocument(doc, tokens, raw);
    if (score > 0) {
      scored.push({ ...doc, score });
    }
  }

  scored.sort((a, b) => b.score - a.score || a.title.localeCompare(b.title));
  return scored.slice(0, limit);
}
