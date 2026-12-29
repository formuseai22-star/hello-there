import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { toast } from "sonner";

import { translate, type TKey } from "./i18n";
import { loadSession, localRepository, saveSession } from "./repository";
import { seedData } from "./seed";
import type { CartItem, Lang, LText, Order, StoreData } from "./types";

interface StoreContextValue {
  data: StoreData;
  hydrated: boolean;
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (key: TKey) => string;
  lt: (text: LText) => string;
  update: (fn: (data: StoreData) => StoreData) => void;
  resetDemo: () => void;
  cart: CartItem[];
  cartCount: number;
  addToCart: (item: Omit<CartItem, "key">) => void;
  setQty: (key: string, qty: number) => void;
  removeFromCart: (key: string) => void;
  clearCart: () => void;
  wishlist: string[];
  toggleWish: (productId: string) => void;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  activeProductId: string | null;
  openProduct: (productId: string | null) => void;
  placeOrder: (order: Order) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

function readableOn(hex: string): string {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m || !m[1]) return "#ffffff";
  const n = parseInt(m[1], 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  return lum > 0.62 ? "#231a1f" : "#ffffff";
}

export function StoreProvider({
  children,
  initialData,
  persistCatalog = true,
}: {
  children: ReactNode;
  initialData?: StoreData;
  persistCatalog?: boolean;
}) {
  const [data, setData] = useState<StoreData>(initialData ?? seedData);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [langChoice, setLangChoice] = useState<Lang | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [activeProductId, openProduct] = useState<string | null>(null);

  useEffect(() => {
    const stored = persistCatalog ? localRepository.load() : initialData;
    if (stored) setData(stored);
    const session = loadSession();
    if (session) {
      setCart(session.cart);
      setWishlist(session.wishlist);
      setLangChoice(session.lang);
    }
    setHydrated(true);
  }, [initialData, persistCatalog]);

  useEffect(() => {
    if (!hydrated || !persistCatalog) return;
    if (!localRepository.save(data)) {
      toast.error(translate(langChoice ?? data.settings.defaultLang, "storageFull"));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, hydrated, persistCatalog]);

  useEffect(() => {
    if (hydrated) saveSession({ cart, wishlist, lang: langChoice });
  }, [cart, wishlist, langChoice, hydrated]);

  const lang: Lang = langChoice ?? data.settings.defaultLang;
  const { primaryColor, accentColor } = data.settings;

  useEffect(() => {
    const root = document.documentElement;
    root.lang = lang;
    root.style.setProperty("--primary", primaryColor);
    root.style.setProperty("--primary-foreground", readableOn(primaryColor));
    root.style.setProperty("--ink", accentColor);
    root.style.setProperty("--ink-foreground", readableOn(accentColor));
  }, [lang, primaryColor, accentColor]);

  const t = useCallback((key: TKey) => translate(lang, key), [lang]);
  const lt = useCallback((text: LText) => text[lang] || text.en || text.bn, [lang]);
  const update = useCallback((fn: (d: StoreData) => StoreData) => setData((d) => fn(d)), []);

  const resetDemo = useCallback(() => {
    localRepository.clear();
    setData(seedData);
    setCart([]);
    setWishlist([]);
    setLangChoice(null);
  }, []);

  const addToCart = useCallback((item: Omit<CartItem, "key">) => {
    const key = `${item.productId}|${item.variantId}|${item.size}`;
    setCart((prev) => {
      const existing = prev.find((c) => c.key === key);
      if (existing) {
        return prev.map((c) => (c.key === key ? { ...c, qty: c.qty + item.qty } : c));
      }
      return [...prev, { ...item, key }];
    });
  }, []);

  const setQty = useCallback((key: string, qty: number) => {
    setCart((prev) => prev.map((c) => (c.key === key ? { ...c, qty: Math.max(1, qty) } : c)));
  }, []);
  const removeFromCart = useCallback((key: string) => {
    setCart((prev) => prev.filter((c) => c.key !== key));
  }, []);
  const clearCart = useCallback(() => setCart([]), []);
  const toggleWish = useCallback((id: string) => {
    setWishlist((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }, []);
  const placeOrder = useCallback((order: Order) => {
    setData((d) => ({ ...d, orders: [order, ...d.orders].slice(0, 50) }));
  }, []);

  const liveCart = useMemo(
    () => cart.filter((c) => data.products.some((p) => p.id === c.productId)),
    [cart, data.products],
  );
  const cartCount = liveCart.reduce((n, c) => n + c.qty, 0);

  const value: StoreContextValue = {
    data,
    hydrated,
    lang,
    setLang: setLangChoice,
    t,
    lt,
    update,
    resetDemo,
    cart: liveCart,
    cartCount,
    addToCart,
    setQty,
    removeFromCart,
    clearCart,
    wishlist,
    toggleWish,
    cartOpen,
    setCartOpen,
    activeProductId,
    openProduct,
    placeOrder,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
