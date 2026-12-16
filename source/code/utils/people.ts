/**
 * CANONICAL THINKERS & ENTITIES REGISTRY
 * --------------------------------------
 * Unifies every person referenced in `/theory` and `/quotes` into a single
 * typed registry with downloaded portrait images (`/images/thinkers/<slug>.*`),
 * mini-bios, key works, concepts, quotes, and LOGOS-OS architectural links.
 */
import { resolveContentSource } from '@/configs/surface';
import { TESTIMONIALS_DATA } from '@/utils/data';

export interface PersonProfile {
  slug: string;
  name: string;
  years: string;
  domain: string;
  epithet: string;
  bio: string;
  keyWorks: string[];
  coreIdea: string;
  logosLink: string;
  image: string;
  sourceUrl: string;
  quotes: Array<{ text: string; source: string; impact?: string }>;
  concepts?: Array<{ id: string; title: string; formula: string; description: string }>;
}

const PORTRAIT_MAP: Record<string, string> = {
  'gregory-bateson': '/images/thinkers/gregory-bateson.jpg',
  'jacques-lacan': '/images/thinkers/jacques-lacan.jpg',
  'karl-marx': '/images/thinkers/karl-marx.png',
  'claude-shannon': '/images/thinkers/claude-shannon.jpg',
  'john-von-neumann': '/images/thinkers/john-von-neumann.jpg',
  'roger-penrose': '/images/thinkers/roger-penrose.jpg',
  'leo-buscaglia': '/images/thinkers/leo-buscaglia.jpg',
  'norbert-wiener': '/images/thinkers/norbert-wiener.png',
  'stafford-beer': '/images/thinkers/stafford-beer.png',
  'heinz-von-foerster': '/images/thinkers/heinz-von-foerster.jpg',
  'w-ross-ashby': '/images/thinkers/w-ross-ashby.jpg',
  'maturana-varela': '/images/thinkers/maturana-varela.jpg',
  'charles-sanders-peirce': '/images/thinkers/charles-sanders-peirce.png',
  'donella-meadows': '/images/thinkers/donella-meadows.svg',
  'alan-turing': '/images/thinkers/alan-turing.jpg',
  'karl-popper': '/images/thinkers/karl-popper.jpg',
  'yonatan-zunger': '/images/thinkers/yonatan-zunger.svg',
  'antenor-firmin': '/images/thinkers/antenor-firmin.jpg',
  'jean-price-mars': '/images/thinkers/jean-price-mars.jpg',
  'michel-rolph-trouillot': '/images/thinkers/michel-rolph-trouillot.svg',
  'toussaint-louverture': '/images/thinkers/toussaint-louverture.jpg',
  'cecile-fatiman': '/images/thinkers/cecile-fatiman.jpg',
  'sanite-belair': '/images/thinkers/sanite-belair.jpg',
  'romaine-la-prophetesse': '/images/thinkers/romaine-la-prophetesse.svg',
  'catherine-flon': '/images/thinkers/catherine-flon.svg',
  'jean-jacques-dessalines': '/images/thinkers/jean-jacques-dessalines.jpg',
  'rj-rummel': '/images/thinkers/rj-rummel.jpg',
  'johan-galtung': '/images/thinkers/johan-galtung.jpg',
  'hannah-arendt': '/images/thinkers/hannah-arendt.jpg',
  'charlie-chaplin': '/images/thinkers/charlie-chaplin.jpg',
};

const WIKI_MAP: Record<string, string> = {
  'gregory-bateson': 'https://en.wikipedia.org/wiki/Gregory_Bateson',
  'jacques-lacan': 'https://en.wikipedia.org/wiki/Jacques_Lacan',
  'karl-marx': 'https://en.wikipedia.org/wiki/Karl_Marx',
  'claude-shannon': 'https://en.wikipedia.org/wiki/Claude_Shannon',
  'john-von-neumann': 'https://en.wikipedia.org/wiki/John_von_Neumann',
  'roger-penrose': 'https://en.wikipedia.org/wiki/Roger_Penrose',
  'leo-buscaglia': 'https://en.wikipedia.org/wiki/Leo_Buscaglia',
  'norbert-wiener': 'https://en.wikipedia.org/wiki/Norbert_Wiener',
  'stafford-beer': 'https://en.wikipedia.org/wiki/Stafford_Beer',
  'heinz-von-foerster': 'https://en.wikipedia.org/wiki/Heinz_von_Foerster',
  'w-ross-ashby': 'https://en.wikipedia.org/wiki/W._Ross_Ashby',
  'maturana-varela': 'https://en.wikipedia.org/wiki/Humberto_Maturana',
  'charles-sanders-peirce': 'https://en.wikipedia.org/wiki/Charles_Sanders_Peirce',
  'donella-meadows': 'https://en.wikipedia.org/wiki/Donella_Meadows',
  'alan-turing': 'https://en.wikipedia.org/wiki/Alan_Turing',
  'karl-popper': 'https://en.wikipedia.org/wiki/Karl_Popper',
  'yonatan-zunger': 'https://medium.com/extra-extra/tolerance-is-not-a-moral-precept-1af7007d6376',
  'antenor-firmin': 'https://en.wikipedia.org/wiki/Ant%C3%A9nor_Firmin',
  'jean-price-mars': 'https://en.wikipedia.org/wiki/Jean_Price-Mars',
  'michel-rolph-trouillot': 'https://en.wikipedia.org/wiki/Michel-Rolph_Trouillot',
  'toussaint-louverture': 'https://en.wikipedia.org/wiki/Toussaint_Louverture',
  'cecile-fatiman': 'https://en.wikipedia.org/wiki/C%C3%A9cile_Fatiman',
  'sanite-belair': 'https://en.wikipedia.org/wiki/Sanit%C3%A9_B%C3%A9lair',
  'romaine-la-prophetesse': 'https://en.wikipedia.org/wiki/Romaine-la-Proph%C3%A9tesse',
  'catherine-flon': 'https://en.wikipedia.org/wiki/Catherine_Flon',
  'jean-jacques-dessalines': 'https://en.wikipedia.org/wiki/Jean-Jacques_Dessalines',
  'rj-rummel': 'https://en.wikipedia.org/wiki/R._J._Rummel',
  'johan-galtung': 'https://en.wikipedia.org/wiki/Johan_Galtung',
  'hannah-arendt': 'https://en.wikipedia.org/wiki/Hannah_Arendt',
  'charlie-chaplin': 'https://en.wikipedia.org/wiki/Charlie_Chaplin',
};

/** Maps quote IDs from `star-witnesses.edn` to canonical thinker slugs. */
export function personSlugFromQuoteId(quoteId: string): string {
  if (quoteId.startsWith('charlie-chaplin')) return 'charlie-chaplin';
  if (quoteId.startsWith('jacques-lacan')) return 'jacques-lacan';
  if (quoteId.startsWith('karl-marx')) return 'karl-marx';
  return quoteId;
}

export function getPortraitForSlug(slug: string): string {
  return PORTRAIT_MAP[slug] ?? '/images/thinkers/gregory-bateson.jpg';
}

let cachedPeople: PersonProfile[] | null = null;

export function getAllPeople(): PersonProfile[] {
  if (cachedPeople) return cachedPeople;

  const theory = resolveContentSource<{
    bateson?: {
      name: string; years: string; role: string; signatureQuote: string;
      summary: string; works: string[];
      concepts: Array<{ id: string; title: string; formula: string; description: string }>;
    };
    lacan?: {
      name: string; years: string; role: string; signatureQuote: string;
      summary: string; works: string[];
      concepts: Array<{ id: string; title: string; formula: string; description: string }>;
    };
    marx?: {
      name: string; years: string; role: string; signatureQuote: string;
      summary: string; works: string[];
      concepts: Array<{ id: string; title: string; formula: string; description: string }>;
    };
    grandparents?: Array<{
      id: string; name: string; years: string; domain: string;
      epithet: string; keyWork: string; coreIdea: string; logosLink: string;
    }>;
    haitianContributors?: Array<{
      id: string; name: string; years: string; field: string;
      keyWork: string; contribution: string; logosLink: string;
    }>;
    haitianRevolution?: {
      signatureQuote: string;
      attribution: string;
      colleagues: Array<{ id: string; name: string; years: string; role: string; account: string }>;
    };
  }>('theory');

  const quotesBySlug = new Map<string, Array<{ text: string; source: string; impact?: string }>>();
  for (const q of TESTIMONIALS_DATA) {
    const slug = personSlugFromQuoteId(q.id);
    const list = quotesBySlug.get(slug) ?? [];
    list.push({ text: q.quote, source: q.organization, impact: q.metricImpact });
    quotesBySlug.set(slug, list);
  }

  const map = new Map<string, PersonProfile>();

  const add = (p: PersonProfile) => {
    if (!map.has(p.slug)) map.set(p.slug, p);
  };

  if (theory.bateson) {
    add({
      slug: 'gregory-bateson',
      name: theory.bateson.name,
      years: theory.bateson.years,
      domain: 'Cybernetics',
      epithet: theory.bateson.role,
      bio: theory.bateson.summary,
      keyWorks: theory.bateson.works,
      coreIdea: theory.bateson.signatureQuote,
      logosLink: 'Defines LOGOS-OS as an ecological, relational cybernetic mind rather than an extractive machine.',
      image: getPortraitForSlug('gregory-bateson'),
      sourceUrl: WIKI_MAP['gregory-bateson']!,
      quotes: [
        { text: theory.bateson.signatureQuote, source: 'Steps to an Ecology of Mind (1972)', impact: 'Ecology of Mind' },
        ...(quotesBySlug.get('gregory-bateson') ?? []),
      ],
      concepts: theory.bateson.concepts,
    });
  }

  if (theory.lacan) {
    add({
      slug: 'jacques-lacan',
      name: theory.lacan.name,
      years: theory.lacan.years,
      domain: 'Topology & Semiotics',
      epithet: theory.lacan.role,
      bio: theory.lacan.summary,
      keyWorks: theory.lacan.works,
      coreIdea: theory.lacan.signatureQuote,
      logosLink: 'Provides the Borromean Sinthome (R·S·I) topology that holds LOGOS-OS together as a sovereign operating synthome.',
      image: getPortraitForSlug('jacques-lacan'),
      sourceUrl: WIKI_MAP['jacques-lacan']!,
      quotes: quotesBySlug.get('jacques-lacan') ?? [{ text: theory.lacan.signatureQuote, source: 'Le Sinthome' }],
      concepts: theory.lacan.concepts,
    });
  }

  if (theory.marx) {
    add({
      slug: 'karl-marx',
      name: theory.marx.name,
      years: theory.marx.years,
      domain: 'Political Economy',
      epithet: theory.marx.role,
      bio: theory.marx.summary,
      keyWorks: theory.marx.works,
      coreIdea: theory.marx.signatureQuote,
      logosLink: 'Explains why AI trained on the General Intellect must be returned to the sovereign commons rather than enclosed by rent-seeking monopolies.',
      image: getPortraitForSlug('karl-marx'),
      sourceUrl: WIKI_MAP['karl-marx']!,
      quotes: quotesBySlug.get('karl-marx') ?? [{ text: theory.marx.signatureQuote, source: 'Grundrisse' }],
      concepts: theory.marx.concepts,
    });
  }

  for (const g of theory.grandparents ?? []) {
    add({
      slug: g.id,
      name: g.name,
      years: g.years,
      domain: g.domain,
      epithet: g.epithet,
      bio: g.coreIdea,
      keyWorks: g.keyWork.split('·').map((s) => s.trim()).filter(Boolean),
      coreIdea: g.coreIdea,
      logosLink: g.logosLink,
      image: getPortraitForSlug(g.id),
      sourceUrl: WIKI_MAP[g.id] ?? 'https://en.wikipedia.org',
      quotes: quotesBySlug.get(g.id) ?? [],
    });
  }

  for (const h of theory.haitianContributors ?? []) {
    add({
      slug: h.id,
      name: h.name,
      years: h.years,
      domain: 'Haitian Lineage',
      epithet: h.field,
      bio: h.contribution,
      keyWorks: h.keyWork.split('·').map((s) => s.trim()).filter(Boolean),
      coreIdea: h.contribution,
      logosLink: h.logosLink,
      image: getPortraitForSlug(h.id),
      sourceUrl: WIKI_MAP[h.id] ?? 'https://en.wikipedia.org',
      quotes: quotesBySlug.get(h.id) ?? [],
    });
  }

  // Toussaint Louverture (featured in Haitian Revolution + Quotes)
  add({
    slug: 'toussaint-louverture',
    name: 'Toussaint Louverture',
    years: '1743 – 1803',
    domain: 'Haitian Revolution',
    epithet: 'Revolutionary Strategist, Constitutionalist & Liberator of Saint-Domingue',
    bio: 'Led the only successful slave revolution in human history to establish a free, self-governing constitutional order, authoring the 1801 Constitution abolishing slavery forever.',
    keyWorks: ['Constitution of Saint-Domingue (1801)', 'Proclamation of Camp Turel (1793)'],
    coreIdea: 'Universal human liberty cannot be granted by empires; it is built through disciplined self-governance and constitutional sovereignty.',
    logosLink: 'Inspires LOGOS-OS’s unyielding commitment to universal sovereignty and decentralized civic resilience.',
    image: getPortraitForSlug('toussaint-louverture'),
    sourceUrl: WIKI_MAP['toussaint-louverture']!,
    quotes: quotesBySlug.get('toussaint-louverture') ?? [],
  });

  for (const c of theory.haitianRevolution?.colleagues ?? []) {
    add({
      slug: c.id,
      name: c.name,
      years: c.years,
      domain: 'Haitian Revolution',
      epithet: c.role,
      bio: c.account,
      keyWorks: ['Haitian Revolution (1791–1804)', 'Armée Indigène Archives'],
      coreIdea: c.account,
      logosLink: 'Remembers the collective, inclusive, and grassroots foundations of liberation that LOGOS-OS honors.',
      image: getPortraitForSlug(c.id),
      sourceUrl: WIKI_MAP[c.id] ?? 'https://en.wikipedia.org',
      quotes: quotesBySlug.get(c.id) ?? [],
    });
  }

  // Remaining thinkers from Quotes (`star-witnesses.edn`)
  const quoteExtras: Array<{
    slug: string; name: string; years: string; domain: string;
    epithet: string; bio: string; keyWorks: string[]; logosLink: string;
  }> = [
    {
      slug: 'rj-rummel',
      name: 'R.J. Rummel',
      years: '1932 – 2014',
      domain: 'Peace & Freedom',
      epithet: 'Political Scientist & Conflict Theorist',
      bio: 'Pioneered empirical research on democide and the democratic peace proposition, demonstrating quantitatively that concentrated, unaccountable power is the primary driver of mass human suffering.',
      keyWorks: ['Power Kills (1997)', 'Death by Government (1994)'],
      logosLink: 'Validates why LOGOS-OS eliminates centralized kill-switches and distributes governance across sovereign nodes.',
    },
    {
      slug: 'johan-galtung',
      name: 'Johan Galtung',
      years: '1930 – 2024',
      domain: 'Peace & Freedom',
      epithet: 'Founder of Peace & Conflict Studies',
      bio: 'Distinguished negative peace (absence of direct violence) from positive peace (presence of structural justice), coining the concept of structural violence embedded in extractive institutions.',
      keyWorks: ['Violence, Peace, and Peace Research (1969)', 'Peace by Peaceful Means (1996)'],
      logosLink: 'Guides LOGOS-OS’s structural design to dissolve rent-extraction and algorithmic coercion at the protocol level.',
    },
    {
      slug: 'hannah-arendt',
      name: 'Hannah Arendt',
      years: '1906 – 1975',
      domain: 'Political Philosophy',
      epithet: 'Theorist of Totalitarianism & the Public Realm',
      bio: 'Analyzed how totalitarian systems destroy human plurality and the public sphere, articulating the foundational “right to have rights” as the bedrock of human dignity.',
      keyWorks: ['The Origins of Totalitarianism (1951)', 'The Human Condition (1958)'],
      logosLink: 'Anchors LOGOS-OS’s defense of the digital public commons and irreducible human agency.',
    },
    {
      slug: 'charlie-chaplin',
      name: 'Charlie Chaplin',
      years: '1889 – 1977',
      domain: 'Humanism & Culture',
      epithet: 'Filmmaker, Composer & Humanist',
      bio: 'Used cinema to confront industrial alienation and authoritarianism, delivering one of the 20th century’s most enduring pleas to subordinate machinery to human kindness and liberty.',
      keyWorks: ['Modern Times (1936)', 'The Great Dictator (1940)'],
      logosLink: 'Embodies the heart of LOGOS-OS: technology exists to serve humanity, never to reduce people to cogs.',
    },
  ];

  for (const ex of quoteExtras) {
    add({
      slug: ex.slug,
      name: ex.name,
      years: ex.years,
      domain: ex.domain,
      epithet: ex.epithet,
      bio: ex.bio,
      keyWorks: ex.keyWorks,
      coreIdea: ex.bio,
      logosLink: ex.logosLink,
      image: getPortraitForSlug(ex.slug),
      sourceUrl: WIKI_MAP[ex.slug] ?? 'https://en.wikipedia.org',
      quotes: quotesBySlug.get(ex.slug) ?? [],
    });
  }

  cachedPeople = Array.from(map.values());
  return cachedPeople;
}

export function getPersonBySlug(slug: string): PersonProfile | undefined {
  return getAllPeople().find((p) => p.slug === slug.toLowerCase());
}
