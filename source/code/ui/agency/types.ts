export type LocaleCode = 'en' | 'fr' | 'ht';

export interface AgencyCase {
  id: string;
  caseNum: string;
  title: string;
  sector: 'humanitarian' | 'commercial' | 'hybrid' | string;
  place: string;
  placeId: string;
  year: string;
  shader: 'orbs' | 'dots' | 'waves' | 'pixel' | 'grid' | 'rings' | string;
  palette: string[];
  summary: string;
  outcome: string;
  deliverables: string[];
  metrics: {
    latency: string;
    locales: string;
    status: string;
  };
}

export interface AgencyPlace {
  id: string;
  name: string;
  x: number;
  y: number;
  region: string;
  activeCases: number;
  summary: string;
}

export interface AgencyService {
  id: string;
  title: string;
  lane: string;
  timeline: string;
  pricing: string;
  summary: string;
  deliverables: string[];
}

export interface HumanitarianTier {
  tier: string;
  title: string;
  summary: string;
  bullets: string[];
}

export interface ProcessStop {
  num: string;
  title: string;
  desc: string;
}

export interface PortalMessage {
  author: string;
  role: string;
  time: string;
  text: string;
}

export interface PortalFile {
  name: string;
  size: string;
  tag: string;
}

export interface PortalAccount {
  caseNum: string;
  org: string;
  contact: string;
  place: string;
  status: string;
  progress: number;
  nextMilestone: string;
  files: PortalFile[];
  messages: PortalMessage[];
}

export interface AgencyStudio {
  name: string;
  kicker: string;
  headline: string;
  lead: string;
  ctaPrimary: string;
  ctaSecondary: string;
  slotsOpen: string;
  footerGreeting: string;
  locations: string;
  responseSla: string;
}

export interface MarketComparisonItem {
  id: string;
  service: string;
  marketPrice: string;
  ourPrice: string;
  savings: string;
  turnaround: string;
  includes: string[];
}

export interface PolymathTier {
  tier: string;
  title: string;
  subtitle: string;
  deliverables: string[];
}

export interface LegalClause {
  id: string;
  code: string;
  title: string;
  summary: string;
  terms: string[];
}

export interface WorldNode {
  id: string;
  name: string;
  kind: 'Creator' | 'Client' | 'Resource';
  lat: number;
  lon: number;
  role: string;
}

export interface AgencyProps {
  studio: AgencyStudio;
  marquee: string[];
  cases: AgencyCase[];
  places: AgencyPlace[];
  services: AgencyService[];
  humanitarianTiers: HumanitarianTier[];
  processStops: ProcessStop[];
  portalAccounts: PortalAccount[];
  i18n: Record<LocaleCode, Record<string, string>>;
  marketComparison?: MarketComparisonItem[];
  polymathTiers?: PolymathTier[];
  worldNodes?: WorldNode[];
  legalFramework?: LegalClause[];
}
