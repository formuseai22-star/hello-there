import { seedData } from "./seed";
import type { CartItem, Lang, StoreData } from "./types";

/**
 * Data layer boundary. The app only talks to a StoreRepository, so moving from
 * browser storage to a hosted database later means writing one new implementation.
 */
export interface StoreRepository {
  load(): StoreData | null;
  /** Returns false when the data could not be saved (for example, storage is full). */
  save(data: StoreData): boolean;
  clear(): void;
}

const DATA_KEY = "bankokmart:data:v1";
const SESSION_KEY = "bankokmart:session:v1";

export const localRepository: StoreRepository = {
  load() {
    try {
      const raw = window.localStorage.getItem(DATA_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as Partial<StoreData>;
      return {
        settings: { ...seedData.settings, ...(parsed.settings ?? {}) },
        products: parsed.products ?? seedData.products,
        categories: parsed.categories ?? seedData.categories,
        heroSlides: parsed.heroSlides ?? seedData.heroSlides,
        promos: parsed.promos ?? seedData.promos,
        orders: parsed.orders ?? [],
      };
    } catch {
      return null;
    }
  },
  save(data) {
    try {
      window.localStorage.setItem(DATA_KEY, JSON.stringify(data));
      return true;
    } catch {
      return false;
    }
  },
  clear() {
    try {
      window.localStorage.removeItem(DATA_KEY);
    } catch {
      /* ignore */
    }
  },
};

export interface ShopperSession {
  cart: CartItem[];
  wishlist: string[];
  lang: Lang | null;
}

export function loadSession(): ShopperSession | null {
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const p = JSON.parse(raw) as Partial<ShopperSession>;
    return {
      cart: p.cart ?? [],
      wishlist: p.wishlist ?? [],
      lang: p.lang === "bn" || p.lang === "en" ? p.lang : null,
    };
  } catch {
    return null;
  }
}

export function saveSession(session: ShopperSession): void {
  try {
    window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } catch {
    /* ignore */
  }
}
