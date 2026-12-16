/**
 * TYPED CONF AGGREGATOR
 * ---------------------
 * Typed, named exports over the unified EDN module system. Every value below
 * is declared in `confs/<name>.edn` — one flat file per view, model
 * specification, or controller configuration — and loaded through `modules/`,
 * the app's single loader. `camelOnly` keeps confs byte-identical to the
 * pre-EDN contract at serialization boundaries.
 */
import { camelOnly } from '@/configs/loader';
import { confSurface } from '@/configs/surface';
import type {
  NavbarConf,
  HeroConf,
  PricingConf,
  StoryConf,
  BannerConf,
  TransitionConf,
  SectionsConf,
  RoutesConf,
  I18nConf,
  LanguageEntry,
  FooterConf,
  AudioConf,
  ProfileConf,
  SiteConf,
  SeoConf,
  FaviconsConf,
  WatermarkConf,
} from '@/types/confs';

/* ---- view confs ------------------------------------------------------- */

export const header = conf<NavbarConf>('header');
export const hero = conf<HeroConf>('hero');
export const story = conf<StoryConf>('story');
export const sections = conf<SectionsConf>('sections');
export const footer = conf<FooterConf>('footer');
export const banner = conf<BannerConf>('banner');

const rawPricing = conf<{
  header: { badge: string; subtitle: string };
  title: PricingConf['title'];
  billing: PricingConf['billing'];
  card: PricingConf['card'];
  membership: PricingConf['membership'];
}>('pricing');
export const pricing: PricingConf = {
  badge: rawPricing.header.badge,
  subtitle: rawPricing.header.subtitle,
  title: rawPricing.title,
  billing: rawPricing.billing,
  card: rawPricing.card,
  membership: rawPricing.membership,
};

const rawTransition = conf<{
  transition: {
    cols: number;
    rows: number;
    durationMs: number;
    label: string;
    sublabel: string;
  };
  morphPaths: TransitionConf['morphPaths'];
  palette: TransitionConf['palette'];
  grid: TransitionConf['grid'];
  filter: TransitionConf['filter'];
  motion: TransitionConf['motion'];
  gradient: TransitionConf['gradient'];
}>('transition');
export const transition: TransitionConf = {
  ...rawTransition.transition,
  morphPaths: rawTransition.morphPaths,
  palette: rawTransition.palette,
  grid: rawTransition.grid,
  filter: rawTransition.filter,
  motion: rawTransition.motion,
  gradient: rawTransition.gradient,
};

const rawProfile = conf<{
  app: { version: string };
  member: ProfileConf['member'];
  labels: ProfileConf['labels'];
  menu: ProfileConf['menu'];
}>('account-profile');
export const profile: ProfileConf = {
  version: rawProfile.app.version,
  member: rawProfile.member,
  labels: rawProfile.labels,
  menu: rawProfile.menu,
};

/* ---- controller confs ------------------------------------------------- */

export const audio = conf<AudioConf>('audio');
export const routesConf = conf<RoutesConf>('routes');

const rawI18n = conf<{
  i18n: {
    default: string;
    storageKey: string;
    buttonTitle: string;
    menuTitle: string;
  };
  languages: LanguageEntry[];
}>('i18n');
export const i18n: I18nConf = {
  ...rawI18n.i18n,
  languages: rawI18n.languages,
};

/* ---- model specifications -------------------------------------------- */

/** Site identity — `confs/site.edn`. */
const rawSite = conf<{
  site: Omit<SiteConf, 'social'>;
  social: SiteConf['social'];
}>('site');
export const site: SiteConf = { ...rawSite.site, social: rawSite.social };

/** Search / Open Graph / Twitter metadata — `confs/seo.edn`. */
const rawSeo = conf<{
  seo: Pick<SeoConf, 'defaultTitle' | 'defaultDescription' | 'robots' | 'viewport' | 'formatDetection' | 'colorScheme'>;
  openGraph: SeoConf['openGraph'];
  twitter: SeoConf['twitter'];
  organization: SeoConf['organization'];
  softwareApplication: SeoConf['softwareApplication'];
  medicalCondition: SeoConf['medicalCondition'];
}>('seo');
export const seo: SeoConf = {
  ...rawSeo.seo,
  openGraph: rawSeo.openGraph,
  twitter: rawSeo.twitter,
  organization: rawSeo.organization,
  softwareApplication: rawSeo.softwareApplication,
  medicalCondition: rawSeo.medicalCondition,
};

/** Icon set — `confs/favicons.edn`. */
const rawFavicons = conf<{
  favicons: FaviconsConf;
  links: FaviconsConf['links'];
  meta: FaviconsConf['meta'];
}>('favicons');
export const favicons: FaviconsConf = {
  ...rawFavicons.favicons,
  links: rawFavicons.links,
  meta: rawFavicons.meta,
};

/** Parallax watermark treatment — `confs/watermark.edn`. */
const rawWatermark = conf<{
  watermark: Pick<WatermarkConf, 'assetSrc' | 'altText'>;
  sizes: WatermarkConf['sizes'];
  styles: WatermarkConf['styles'];
  animation: WatermarkConf['animation'];
}>('watermark');
export const watermark: WatermarkConf = {
  ...rawWatermark.watermark,
  sizes: rawWatermark.sizes,
  styles: rawWatermark.styles,
  animation: rawWatermark.animation,
};

/* ---- structured data builder (logic over the seo conf) ---------------- */

export type SchemaType =
  | 'SoftwareApplication'
  | 'MedicalWebPage'
  | 'AboutPage'
  | 'WebPage'
  | 'Blog'
  | 'CreativeWork'
  | 'ItemPage';

export interface StructuredDataOptions {
  title: string;
  description: string;
  canonicalUrl: string;
  imageUrl: string;
  schemaType?: SchemaType;
  siteUrl?: string;
}

export function buildStructuredData({
  title,
  description,
  canonicalUrl,
  imageUrl,
  schemaType = 'SoftwareApplication',
  siteUrl = site.url,
}: StructuredDataOptions): Record<string, unknown> {
  const baseOrg = {
    '@type': 'Organization',
    name: seo.organization.name,
    url: siteUrl,
    logo: `${siteUrl}${seo.organization.logo}`,
    sameAs: seo.organization.sameAs,
  };

  if (schemaType === 'MedicalWebPage') {
    return {
      '@context': 'https://schema.org',
      '@type': 'MedicalWebPage',
      name: title,
      description,
      url: canonicalUrl,
      mainEntity: {
        '@type': 'MedicalCondition',
        name: seo.medicalCondition.name,
        possibleTreatment: {
          '@type': 'MedicalTherapy',
          name: seo.medicalCondition.therapy,
        },
      },
      potentialAction: {
        '@type': 'DonateAction',
        target: seo.medicalCondition.donationTarget,
        name: seo.medicalCondition.donationName,
      },
      publisher: baseOrg,
    };
  }

  if (schemaType === 'ItemPage') {
    return {
      '@context': 'https://schema.org',
      '@type': 'ItemPage',
      name: title,
      description,
      url: canonicalUrl,
      image: imageUrl,
      publisher: baseOrg,
    };
  }

  return {
    '@context': 'https://schema.org',
    '@type': schemaType,
    name: title,
    description,
    url: canonicalUrl,
    image: imageUrl,
    applicationCategory: seo.softwareApplication.applicationCategory,
    operatingSystem: seo.softwareApplication.operatingSystem,
    offers: {
      '@type': 'Offer',
      price: seo.softwareApplication.price,
      priceCurrency: seo.softwareApplication.priceCurrency,
    },
    author: { '@type': 'Person', name: site.author },
    publisher: baseOrg,
  };
}

/* ---- registry ---------------------------------------------------------- */

/** Every conf by name; `useConf` localises these through the i18n layer. */
export const confs = { header, hero, pricing, story, banner, transition, sections, footer };
export type ConfName = keyof typeof confs;

export type * from '@/types/confs';

/* ---- helper ------------------------------------------------------------ */

/** Load a conf's resolved `:props` through the `@/libs/conf` surface with camelCase projection. */
function conf<T>(name: string): T {
  return camelOnly(confSurface.getProps<Record<string, unknown>>(name)) as T;
}
