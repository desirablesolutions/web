/**
 * @logos-os/conf — Application Surface API
 * ---------------------------------------
 * Binds Model (data adapters), View (EDN-first `{:props :schema :data}` IR),
 * and Controller (`#[namespace::action]` registry) into a single surface API.
 */
import { createActionRegistry, extractBoundActions, type ActionRegistry } from './actions';
import { normalizeToIR } from './adapter';
import type {
  ActionHandler,
  ConfDataBlock,
  ConfSchema,
  DataAdapter,
  ResolvedView,
  ViewConfIR,
} from './types';

export interface ConfSurfaceOptions {
  adapters?: DataAdapter[];
  actions?: Record<string, Record<string, ActionHandler>>;
}

export interface ConfSurface {
  /** Register an additional data-source adapter (highest priority first when prepend=true). */
  useAdapter(adapter: DataAdapter, prepend?: boolean): void;
  /** Controller action registry (`#[namespace::action]`). */
  readonly actions: ActionRegistry;
  /** Register one controller action verb. */
  registerAction(namespace: string, action: string, handler: ActionHandler): void;
  /** Invoke a controller action verb by `#[namespace::action]` or `namespace::action`. */
  invoke<TResult = unknown>(refOrKey: string, ...args: unknown[]): TResult;
  /** Read raw IR (`{ props, schema, data }`) for a module id from the first matching adapter. */
  getIR<
    TProps extends object = Record<string, unknown>,
    TSchema extends ConfSchema = ConfSchema,
    TData extends ConfDataBlock = ConfDataBlock,
  >(id: string): ViewConfIR<TProps, TSchema, TData>;
  /** Resolve a view id into props + schema + data + bound action handlers. */
  resolveView<
    TProps extends object = Record<string, unknown>,
    TSchema extends ConfSchema = ConfSchema,
    TData extends ConfDataBlock = ConfDataBlock,
  >(id: string): ResolvedView<TProps, TSchema, TData>;
  /** Convenience shorthand returning just the resolved `props` for a view id. */
  getProps<TProps extends object = Record<string, unknown>>(id: string): TProps;
  /** List all available conf ids across all registered adapters. */
  listIds(): string[];
}

/** Create a standalone, data-source-agnostic application conf surface. */
export function createConfSurface(options: ConfSurfaceOptions = {}): ConfSurface {
  const adapters: DataAdapter[] = [...(options.adapters ?? [])];
  const actions = createActionRegistry(options.actions);

  const findAdapter = (id: string): DataAdapter => {
    const hit = adapters.find((a) => a.has(id));
    if (!hit) {
      throw new Error(
        `[conf:surface] No adapter provides conf "${id}" (checked: ${adapters.map((a) => a.name).join(', ') || 'none'})`,
      );
    }
    return hit;
  };

  const getIR = <
    TProps extends object = Record<string, unknown>,
    TSchema extends ConfSchema = ConfSchema,
    TData extends ConfDataBlock = ConfDataBlock,
  >(id: string): ViewConfIR<TProps, TSchema, TData> => {
    const raw = findAdapter(id).read(id);
    return normalizeToIR<TProps, TSchema, TData>(raw);
  };

  const resolveView = <
    TProps extends object = Record<string, unknown>,
    TSchema extends ConfSchema = ConfSchema,
    TData extends ConfDataBlock = ConfDataBlock,
  >(id: string): ResolvedView<TProps, TSchema, TData> => {
    const ir = getIR<TProps, TSchema, TData>(id);
    const bound = extractBoundActions(ir.props, actions);
    return {
      id,
      props: ir.props,
      schema: ir.schema,
      data: ir.data,
      actions: bound,
    };
  };

  return {
    useAdapter(adapter, prepend = false) {
      if (prepend) adapters.unshift(adapter);
      else adapters.push(adapter);
    },
    actions,
    registerAction: (ns, action, handler) => actions.register(ns, action, handler),
    invoke: (refOrKey, ...args) => actions.invoke(refOrKey, ...args),
    getIR,
    resolveView,
    getProps: <TProps extends object = Record<string, unknown>>(id: string) =>
      getIR<TProps>(id).props,
    listIds: () => Array.from(new Set(adapters.flatMap((a) => a.keys()))),
  };
}
