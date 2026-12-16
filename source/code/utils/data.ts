/**
 * DATA ACCESSORS
 * --------------
 * Schema-agnostic typed accessor layer over the flat EDN collections in `confs/`,
 * flowing through `@/configs/surface` (`@/libs/conf`).
 */
import type { FaqItem, FeatureBlock, NavItem, PricingTier, Testimonial } from '@/types/types';
import type { TelemetryData } from '@/types/telemetry';
import { loadModule } from '@/configs/configs';
import { confSurface } from '@/configs/surface';
import { resolveItems, type MetricMap } from '@/libs/conf';

/* ---- features (confs/features.edn) ------------------------------------ */

export interface SectorUseCase {
  slug?: string;
  sector: string;
  badge: string;
  icon?: string;
  accent?: string;
  title: string;
  desc: string;
  benefit?: string;
}

const featuresProps = confSurface.getProps<{
  coreFeatures: FeatureBlock[];
  useCases?: SectorUseCase[];
}>('features');

export const CORE_FEATURES: FeatureBlock[] = featuresProps.coreFeatures;
export const USE_CASES_DATA: SectorUseCase[] = featuresProps.useCases ?? [];

/* ---- hero production metrics (confs/hero.edn :props :metrics[].value) - */

const heroMetricsList =
  confSurface.getProps<{ metrics?: { key: string; value?: string | number }[] }>('hero').metrics ?? [];

export const PRODUCTION_METRICS: MetricMap = Object.fromEntries(
  heroMetricsList.map((m) => [m.key, m.value ?? '']),
);

/* ---- faqs (confs/faqs.edn) -------------------------------------------- */

export const FAQ_ITEMS: FaqItem[] = resolveItems<FaqItem>(confSurface.getIR('faqs'));

/* ---- telemetry (confs/telemetry.edn) ---------------------------------- */

interface RawTelemetry {
  initialTelemetry: TelemetryData;
  missionStatement: Record<string, unknown>;
}

const rawTelemetry = loadModule<RawTelemetry>('telemetry');

export const INITIAL_TELEMETRY: TelemetryData = rawTelemetry.initialTelemetry as TelemetryData;
export const MISSION_STATEMENT = rawTelemetry.missionStatement;

/* ---- pricing tiers (confs/pricing.edn) -------------------------------- */

export const PRICING_TIERS: PricingTier[] =
  confSurface.getProps<{ tiers: PricingTier[] }>('pricing').tiers;

/* ---- star-witnesses (confs/star-witnesses.edn) ------------------------ */

export const TESTIMONIALS_DATA: Testimonial[] = resolveItems<Testimonial>(
  confSurface.getIR('star-witnesses'),
);

/* ---- shared model types re-exported for convenience ------------------- */

export type { FaqItem, FeatureBlock, NavItem, PricingTier, Testimonial };
