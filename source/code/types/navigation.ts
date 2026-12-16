export interface NavItem {
  id: string;
  label: string;
  href: string;
  badge?: string;
  isExternal?: boolean;
}

export interface PricingTier {
  id: string;
  name: string;
  termPriceMonthly: number;
  termPriceAnnually: number;
  cadence: string;
  description: string;
  isFeatured?: boolean;
  featureBadge?: string;
  features: string[];
  ctaLabel: string;
  targetRef: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  category: 'getting-started' | 'connected-minds' | 'technical';
}

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  organization: string;
  quote: string;
  avatarUrl?: string;
  metricImpact: string;
}

export interface FeatureBlock {
  id: string;
  title: string;
  tagline: string;
  description: string;
  metric: string;
  iconName: string;
  category: 'perceive' | 'reason' | 'act';
}
