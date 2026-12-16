/**
 * @logos-os/conf — Action Verb Grammar (`#[namespace::action]`)
 * ------------------------------------------------------------
 * Parses and binds action verbs embedded in EDN/JSON conf strings into
 * callable controller handlers registered on the application surface.
 */
import type { ActionHandler, ActionRef } from './types';

/** Exact grammar for a standalone action verb string: `#[namespace::action]`. */
const ACTION_REF_RE = /^#\[([a-zA-Z0-9_-]+)::([a-zA-Z0-9_.-]+)\]$/;

/** True when `value` is a `#[namespace::action]` action verb string. */
export function isActionRef(value: unknown): value is string {
  return typeof value === 'string' && ACTION_REF_RE.test(value.trim());
}

/** Parse a `#[namespace::action]` string into a structured `ActionRef`, or `null`. */
export function parseActionRef(value: unknown): ActionRef | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  const match = ACTION_REF_RE.exec(trimmed);
  if (!match) return null;
  const [, namespace, action] = match;
  return {
    raw: trimmed,
    namespace,
    action,
    key: `${namespace}::${action}`,
  };
}

export interface ActionRegistry {
  register(namespace: string, action: string, handler: ActionHandler): void;
  registerNamespace(namespace: string, handlers: Record<string, ActionHandler>): void;
  has(refOrKey: string): boolean;
  get(refOrKey: string): ActionHandler | undefined;
  invoke<TResult = unknown>(refOrKey: string, ...args: unknown[]): TResult;
  list(): string[];
}

function normalizeKey(refOrKey: string): string {
  const parsed = parseActionRef(refOrKey);
  return parsed ? parsed.key : refOrKey.trim();
}

/** Create an isolated controller action registry keyed by `namespace::action`. */
export function createActionRegistry(
  initial: Record<string, Record<string, ActionHandler>> = {},
): ActionRegistry {
  const map = new Map<string, ActionHandler>();

  const register = (namespace: string, action: string, handler: ActionHandler) => {
    map.set(`${namespace}::${action}`, handler);
  };

  const registerNamespace = (namespace: string, handlers: Record<string, ActionHandler>) => {
    for (const [action, handler] of Object.entries(handlers)) {
      register(namespace, action, handler);
    }
  };

  for (const [ns, handlers] of Object.entries(initial)) {
    registerNamespace(ns, handlers);
  }

  return {
    register,
    registerNamespace,
    has: (refOrKey) => map.has(normalizeKey(refOrKey)),
    get: (refOrKey) => map.get(normalizeKey(refOrKey)),
    invoke: <TResult = unknown>(refOrKey: string, ...args: unknown[]): TResult => {
      const key = normalizeKey(refOrKey);
      const fn = map.get(key);
      if (!fn) throw new Error(`[conf:actions] Unknown action "${key}"`);
      return fn(...args) as TResult;
    },
    list: () => Array.from(map.keys()),
  };
}

/**
 * Walk a props tree and collect bound handlers for every `#[namespace::action]`
 * string found. Preserves the original props untouched while returning a flat
 * map of `propPath -> ActionHandler` (and `namespace::action -> ActionHandler`).
 */
export function extractBoundActions(
  value: unknown,
  registry: ActionRegistry,
  prefix = '',
  out: Record<string, ActionHandler> = {},
): Record<string, ActionHandler> {
  if (isActionRef(value)) {
    const ref = parseActionRef(value)!;
    const handler = registry.get(ref.key);
    if (handler) {
      if (prefix) out[prefix] = handler;
      out[ref.key] = handler;
    }
    return out;
  }
  if (Array.isArray(value)) {
    value.forEach((item, idx) =>
      extractBoundActions(item, registry, prefix ? `${prefix}.${idx}` : `${idx}`, out),
    );
    return out;
  }
  if (value && typeof value === 'object') {
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      extractBoundActions(v, registry, prefix ? `${prefix}.${k}` : k, out);
    }
  }
  return out;
}
