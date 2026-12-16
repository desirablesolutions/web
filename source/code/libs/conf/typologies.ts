/**
 * @logos-os/conf — Schema-Agnostic Typology Helpers
 * ------------------------------------------------
 * Common patterns for recurring UI typologies (metrics, collections, document
 * screens, single-instance includes) so views stay schema-agnostic until their
 * EDN/JSON config loads.
 *
 * Contract:
 *  - `:props`  holds ALL default props & values for the view.
 *  - `:schema` holds the formal schema used at compile time to validate `:props`.
 *  - `:data`   describes ONLY the data-source / loading method (adapter, module, api).
 */
import type { ConfDataBlock, ConfSchema, ViewConfIR } from './types';

/** Descriptor for a single metric slot in `:props.metrics`. */
export interface MetricDescriptor {
  key: string;
  label: string;
  glyph?: string;
  tone?: string;
  value?: string | number;
}

/** Map of metric values living in `:props.metricValues`. */
export type MetricMap = Record<string, string | number>;

/** Resolved metric ready for any metric-strip view. */
export interface ResolvedMetric extends MetricDescriptor {
  resolvedValue: string | number;
}

/** Common masthead / section header typology shared across screens. */
export interface MastheadProps {
  badge?: string;
  titleLead?: string;
  titleAccent?: string;
  titleTail?: string;
  subtitle?: string;
}

/** Collection-backed props (`:props {:items [...]}`). */
export interface CollectionProps<TItem = unknown> {
  items: TItem[];
  [key: string]: unknown;
}

/** Typology 1: Collection-backed view (faqs, leaders, witnesses, scroll, vectorfield, floating-mocks, economy, manifesto). */
export type CollectionViewIR<
  TItem = unknown,
  TProps extends object = Record<string, unknown>,
> = ViewConfIR<TProps & CollectionProps<TItem>, ConfSchema, ConfDataBlock>;

/** Typology 2: Document / detail screen view (hero, about, architecture, journal, story, pricing, features). */
export type DocumentViewIR<
  TProps extends object = Record<string, unknown>,
  TData extends ConfDataBlock = ConfDataBlock,
> = ViewConfIR<TProps, ConfSchema, TData>;

/** Typology 3: Single-instance layout include (banner, header, footer, transition, account-profile, watermark). */
export type IncludeViewIR<
  TProps extends object = Record<string, unknown>,
  TData extends ConfDataBlock = ConfDataBlock,
> = ViewConfIR<TProps, ConfSchema, TData>;

/**
 * Pair `:props.metrics` descriptors with `:props.metricValues` (or an explicit
 * override map / inline `descriptor.value`).
 */
export function resolveMetrics(
  descriptors: MetricDescriptor[] = [],
  metricValues: MetricMap = {},
): ResolvedMetric[] {
  return descriptors.map((d) => ({
    ...d,
    resolvedValue: metricValues[d.key] ?? d.value ?? '',
  }));
}

/**
 * Extract collection items from `:props.items` of any `ViewConfIR` (falling
 * back to legacy raw array normalized into `:props.value`).
 */
export function resolveItems<TItem = unknown>(
  ir: ViewConfIR<object, ConfSchema, ConfDataBlock>,
): TItem[] {
  const props = ir.props as { items?: unknown; value?: unknown };
  if (Array.isArray(props?.items)) return props.items as TItem[];
  if (Array.isArray(props?.value)) return props.value as TItem[];
  return [];
}
