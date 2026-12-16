import { create } from 'zustand';

export interface CartItem {
  id: string;
  name: string;
  price: number;
  variant: string;
  qty: number;
}

const STORAGE_KEY = 'logos_cart_v1';

const DEFAULT_SEED_CART: CartItem[] = [
  {
    id: 'triquetra-heavy-hoodie',
    name: 'Triquetra Heavyweight Hoodie',
    price: 78,
    variant: 'L',
    qty: 1,
  },
];

function loadInitialCart(): CartItem[] {
  if (typeof window === 'undefined') return DEFAULT_SEED_CART;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SEED_CART;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : DEFAULT_SEED_CART;
  } catch {
    return DEFAULT_SEED_CART;
  }
}

function persistCart(items: CartItem[]) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {}
}

interface CartStore {
  items: CartItem[];
  addItem: (item: Omit<CartItem, 'qty'>) => void;
  updateQty: (id: string, variant: string, delta: number) => void;
  removeItem: (id: string, variant: string) => void;
  clear: () => void;
}

export const useCartStore = create<CartStore>((set) => ({
  items: loadInitialCart(),
  addItem: (entry) =>
    set((state) => {
      const idx = state.items.findIndex((c) => c.id === entry.id && c.variant === entry.variant);
      const next =
        idx >= 0
          ? state.items.map((c, i) => (i === idx ? { ...c, qty: c.qty + 1 } : c))
          : [...state.items, { ...entry, qty: 1 }];
      persistCart(next);
      return { items: next };
    }),
  updateQty: (id, variant, delta) =>
    set((state) => {
      const next = state.items
        .map((c) => (c.id === id && c.variant === variant ? { ...c, qty: c.qty + delta } : c))
        .filter((c) => c.qty > 0);
      persistCart(next);
      return { items: next };
    }),
  removeItem: (id, variant) =>
    set((state) => {
      const next = state.items.filter((c) => !(c.id === id && c.variant === variant));
      persistCart(next);
      return { items: next };
    }),
  clear: () =>
    set(() => {
      persistCart([]);
      return { items: [] };
    }),
}));

export default useCartStore;
