/**
 * @logos-os/conf — Formal Schema & Intermediate Representation (IR) Types
 * ----------------------------------------------------------------------
 * Standalone, data-source-agnostic types for binding Model (data), View (props
 * + schema), and Controller (action verbs via `#[namespace::action]`) into a
 * single application surface API.
 */

/** Parsed representation of an action verb string: `#[namespace::action]`. */
export interface ActionRef {
  readonly raw: string;
  readonly namespace: string;
  readonly action: string;
  readonly key: string;
}

/** Callable controller action handler registered on the surface. */
export type ActionHandler<TArgs extends unknown[] = unknown[], TResult = unknown> = (
  ...args: TArgs
) => TResult;

/** Formal schema field descriptor (mirrors `.love` `@::model:schema` types). */
export interface SchemaField {
  type: 'text' | 'number' | 'boolean' | 'list' | 'object' | 'action' | 'icon' | 'style' | 'source' | 'any';
  required?: boolean;
  items?: SchemaField;
  properties?: Record<string, SchemaField>;
  default?: unknown;
  description?: string;
}

/** Formal schema map for a view or model. */
export type ConfSchema = Record<string, SchemaField | Record<string, unknown>>;

/** Data-source descriptor inside a ViewConfIR `:data` block. */
export interface ConfDataBlock {
  api?: Record<string, unknown>;
  source?: string;
  retrieve?: Record<string, unknown>;
  [key: string]: unknown;
}

/**
 * Canonical Intermediate Representation (IR) for any EDN-first view/module conf:
 *
 *   {:props  { ...view props & #[namespace::action] verbs... }
 *    :schema { ...formal field schema... }
 *    :data   { :api { ... } }}
 */
export interface ViewConfIR<
  TProps extends object = Record<string, unknown>,
  TSchema extends ConfSchema = ConfSchema,
  TData extends ConfDataBlock = ConfDataBlock,
> {
  props: TProps;
  schema: TSchema;
  data: TData;
}

/** Data-source adapter interface — makes the conf library data-source agnostic. */
export interface DataAdapter {
  readonly name: string;
  has(id: string): boolean;
  read(id: string): unknown;
  keys(): string[];
}

/** Resolved view binding returned by the surface API. */
export interface ResolvedView<
  TProps extends object = Record<string, unknown>,
  TSchema extends ConfSchema = ConfSchema,
  TData extends ConfDataBlock = ConfDataBlock,
> {
  readonly id: string;
  readonly props: TProps;
  readonly schema: TSchema;
  readonly data: TData;
  /** Bound action map for every `#[namespace::action]` referenced in `props`. */
  readonly actions: Record<string, ActionHandler>;
}
