/**
 * Generic helper for creating Zustand stores with a consistent API.
 * It simply wraps `create` but gives us a single place to add future
 * extensions (e.g., persistence, middleware) without touching each store.
 */
import { create, type StoreApi, type UseBoundStore } from 'zustand';

type SetState<T extends object> = StoreApi<T>['setState'];
type GetState<T extends object> = StoreApi<T>['getState'];
type StoreCreator<T extends object> = (set: SetState<T>, get: GetState<T>) => T;

export function defineStore<T extends object>(creator: StoreCreator<T>): UseBoundStore<StoreApi<T>> {
  return create<T>(creator);
}

export type { StoreCreator };
