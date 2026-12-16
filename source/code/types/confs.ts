/** Typed shapes for every TOML file in /confs. */

/** Site identity declared in /confs/site.toml. */
export interface SiteConf {
	name: string;
	shortName: string;
	title: string;
	tagline: string;
	description: string;
	url: string;
	author: string;
	organization: string;
	version: string;
	machVersion?: string;
	kernelArch: string;
	copyright: string;
	social: {
		twitter: string;
		twitterHandle: string;
		github: string;
		discord: string;
		linkedin: string;
		donation: string;
		sameAs: string[];
	};
}

/** Search/social metadata declared in /confs/seo.toml. */
export interface SeoConf {
	defaultTitle: string;
	defaultDescription: string;
	robots: string;
	viewport: string;
	formatDetection: string;
	colorScheme: string;
	openGraph: {
		siteName: string;
		defaultType: string;
		locale: string;
		imageWidth: number;
		imageHeight: number;
		defaultAlt: string;
	};
	twitter: {
		card: string;
		site: string;
		creator: string;
		defaultAlt: string;
	};
	organization: {
		name: string;
		url: string;
		logo: string;
		sameAs: string[];
	};
	softwareApplication: {
		name: string;
		operatingSystem: string;
		applicationCategory: string;
		price: string;
		priceCurrency: string;
	};
	medicalCondition: {
		name: string;
		therapy: string;
		donationTarget: string;
		donationName: string;
	};
}

/** Icon set declared in /confs/favicons.toml. */
export interface FaviconsConf {
	ico: string;
	svg: string;
	png16: string;
	png32: string;
	appleTouchIcon: string;
	androidChrome192: string;
	androidChrome512: string;
	mstile150: string;
	browserXml: string;
	manifest: string;
	tileColor: string;
	tileImage: string;
	themeColorLight: string;
	themeColorDark: string;
	maskIconColor: string;
	links: { rel: string; type?: string; sizes?: string; href: string; color?: string }[];
	meta: { name?: string; content: string; media?: string }[];
}

/** Watermark treatment declared in /confs/watermark.toml. */
export interface WatermarkConf {
	assetSrc: string;
	altText: string;
	sizes: { halo: string; ring: string; mark: string };
	styles: { container: string; halo: string; ring: string; mark: string; markFilter: string };
	animation: { rotationSpeed: number; pulseSpeed: number; pulseAmplitude: number; scrollDriftLimit: number };
}

export interface HeaderNavLink {
  id: string;
  label: string;
  short: string;
  href: string;
  icon?: string;
}

export interface NavbarConf {
  brand: { name: string; badge: string; title: string; homeLabel: string; logoAlt: string };
  app: { label: string; href: string; title: string };
  links: HeaderNavLink[];
  sidebarLinks?: HeaderNavLink[];
  secondaryLinks: { label: string; href: string }[];
  status: { subTitle: string; statusText: string; versionText: string };
  styles: {
    outer?: string;
    inner?: string;
    outerWrapper: string;
    innerPill: string;
    pillHeight: string;
  };
  labels: {
    themeToggle: string;
    themeToLight: string;
    themeToDark: string;
    audioToggle: string;
    audioMute: string;
    audioUnmute: string;
    audioInit: string;
    openMenu: string;
  };
}

/** PROFILE — conf-driven sign-in pill (no auth backend; archetype member). */
export interface ProfileConf {
  member: { name: string; handle: string; plan: string; tier: string; statusLabel: string; online: boolean };
  labels: { signIn: string; profile: string; plan: string; memberStatus: string; version: string; help: string };
  menu: { helpHref: string };
  version: string;
}

export interface LanguageEntry { code: string; label: string }

export interface I18nConf {
  default: string;
  storageKey: string;
  buttonTitle: string;
  menuTitle: string;
  languages: LanguageEntry[];
}

export interface RouteNav { label: string; short: string; order: number; icon?: string }

export interface RouteWaypoint {
  id: string;
  label: string;
  shortLabel: string;
  order: string;
}

export interface RouteRow {
  id: string;
  path: string;
  layout?: 'landing' | 'detail' | 'agency';
  ambient?: boolean;
  schemaType?: 'SoftwareApplication' | 'CreativeWork' | 'WebPage';
  title?: string;
  description?: string;
  /** Screen registry slug override (else the path slug = ui/screens/<slug>/). */
  name?: string;
  /** Ordered list of screen registry slugs for multi-screen routes (e.g. landing). */
  screens?: string[];
  /** Route-specific scroll rail waypoints declared in `confs/routes.edn`. */
  waypoints?: RouteWaypoint[];
  nav?: RouteNav;
}

export interface RoutesConf {
  layouts: Record<'landing' | 'detail' | 'agency', { mainClass: string }>;
  routes: RouteRow[];
}

/** Partial overlay of a conf, as stored in models/data/languages/<code>.edn. */
export type DeepPartial<T> = {
  [K in keyof T]?: T[K] extends (infer U)[] ? U[] : T[K] extends object ? DeepPartial<T[K]> : T[K];
};

export interface StoryConf {
  section: {
    id: string;
    ariaLabel: string;
    totalFrames: number;
    frameDir: string;
    audio: string;
    scrollVh: number;
  };
  controls: { audioTitle: string };
}

export interface HeroConf {
  chip: { label: string };
  headline: { words: string[]; gradientWord: string; underlineWord: string };
  subtitle: { badge: string; body: string };
  cta: {
    primary: { label: string; href: string };
    secondary: { label: string; href: string };
  };
  question: { lead: string; accent: string; body: string; quote: string };
  metrics: { key: 'totalDownloads' | 'synapticPulses' | 'githubStars'; label: string; glyph: string; tone: string }[];
  proof: { items: string[] };
}

export interface PricingConf {
  badge: string;
  title: { lead: string; accent: string };
  subtitle: string;
  billing: { monthly: string; annual: string; annualBadge: string; annualNote: string };
  card: { tierLabel: string; capabilities: string; perMonth: string; joinTemplate: string };
  membership: { baseUrl: string };
}

export interface BannerConf {
  ariaLabel: string;
  desktopPrefix: string;
  desktopMessage: string;
  mobileMessage: string;
  ctaMobileLabel: string;
  ctaDesktopLabel: string;
  dismissLabel: string;
  questions: string[];
}

export interface TransitionConf {
  cols: number;
  rows: number;
  durationMs: number;
  label: string;
  sublabel: string;
  morphPaths: {
    initial: string;
    mid: string;
    final: string;
  };
  palette: {
    cells: string[];
    stroke: string;
    strokeWidth: number;
  };
  grid: {
    cellPadding: number;
    staggerMax: number;
    jitterModulus: number;
    jitterScale: number;
  };
  filter: {
    morphRadius: number;
    turbulenceType: string;
    turbulenceFrequency: number;
    turbulenceOctaves: number;
    displacementScale: number;
    xChannelSelector: string;
    yChannelSelector: string;
  };
  motion: {
    pathDuration: number;
    cellDuration: number;
    badgeDuration: number;
    exitFadeDuration: number;
    navigateDelayMs: number;
    pathEase: [number, number, number, number];
    cellEase: [number, number, number, number];
    badgeEase:
      | 'linear'
      | 'easeIn'
      | 'easeOut'
      | 'easeInOut'
      | 'circIn'
      | 'circOut'
      | 'circInOut'
      | 'backIn'
      | 'backOut'
      | 'backInOut';
  };
  gradient: {
    from: string;
    fromOpacity: number;
    mid: string;
    midOpacity: number;
    to: string;
    toOpacity: number;
  };
}

export interface SectionsConf {
  features: {
    badge: string;
    titleLead: string;
    titleAccent: string;
    subtitle: string;
    useCasesBadge: string;
    useCasesTitleLead: string;
    useCasesTitleAccent: string;
    useCasesSubtitle: string;
  };
  leaders: {
    badge: string;
    titleLead: string;
    titleAccent: string;
    subtitle: string;
  };
  testimonials: {
    badge: string;
    titleLead: string;
    titleAccent: string;
    subtitle: string;
    ctaLabel: string;
    ctaHref: string;
  };
  starNaming: {
    badge: string;
    titleLead: string;
    titleAccent: string;
    subtitle: string;
    submitLabel: string;
    pledgeAmounts: string[];
  };
  faq: {
    badge: string;
    titleLead: string;
    titleAccent: string;
    titleTail: string;
    searchPlaceholder: string;
  };
}




export interface FooterConf {
  brand: { name: string; description: string; watermarkText: string };
  downloads: { id: string; label: string; alertMessage: string }[];
  columns: { title: string; links: { label: string; href: string; isSpecial?: boolean; isExternal?: boolean }[] }[];
  legal: { copyright: string };
  styles: {
    outer?: string;
    inner?: string;
    container: string;
    gradientBackdrop: string;
    glowEffect: string;
    watermarkContainer: string;
  };
}

export interface AudioConf {
  autoplay: {
    rootMarginPx: number;
    fadeInMs: number;
    fadeOutMs: number;
    volume: number;
    unlockEvents: string[];
  };
}
