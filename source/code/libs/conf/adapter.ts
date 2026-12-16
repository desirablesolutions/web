/**
 * @logos-os/conf — Data-Source Adapters & IR Normalizer
 * ----------------------------------------------------
 * Adapts any backing store (EDN loader, in-memory map, JSON/API payload) into
 * the canonical `ViewConfIR` (`{:props :schema :data}`).
 */
import type { ConfDataBlock, ConfSchema, DataAdapter, ViewConfIR } from './types';

/**
 * Normalize raw conf data into canonical `ViewConfIR` (`{ props, schema, data }`).
 *
 * - If the raw value already follows the `{ props, schema?, data? }` envelope,
 *   its fields are preserved directly.
 * - Otherwise, legacy flat or single-root objects are wrapped into `props` with
 *   empty `schema` and `data` blocks so existing configs migrate with zero breakage.
 */
export function normalizeToIR<
  TProps extends object = Record<string, unknown>,
  TSchema extends ConfSchema = ConfSchema,
  TData extends ConfDataBlock = ConfDataBlock,
>(raw: unknown): ViewConfIR<TProps, TSchema, TData> {
  if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
    const rec = raw as Record<string, unknown>;
    if ('props' in rec && rec.props && typeof rec.props === 'object') {
      return {
        props: rec.props as TProps,
        schema: ((rec.schema && typeof rec.schema === 'object' ? rec.schema : {}) as TSchema),
        data: ((rec.data && typeof rec.data === 'object' ? rec.data : {}) as TData),
      };
    }
    return {
      props: rec as TProps,
      schema: {} as TSchema,
      data: {} as TData,
    };
  }
  return {
    props: { value: raw } as unknown as TProps,
    schema: {} as TSchema,
    data: {} as TData,
  };
}

/** In-memory adapter (useful for tests, previews, and static snapshots). */
export function createMemoryAdapter(
  records: Record<string, unknown>,
  name = 'memory',
): DataAdapter {
  return {
    name,
    has: (id) => Object.prototype.hasOwnProperty.call(records, id),
    read: (id) => records[id],
    keys: () => Object.keys(records),
  };
}

/** Function-backed adapter (binds any EDN loader, CMS, or DB reader). */
export function createLoaderAdapter(
  opts: {
    name?: string;
    has: (id: string) => boolean;
    load: (id: string) => unknown;
    keys: () => string[];
  },
): DataAdapter {
  return {
    name: opts.name ?? 'loader',
    has: opts.has,
    read: opts.load,
    keys: opts.keys,
  };
}
