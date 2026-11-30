"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { CartLine, SavedItem } from "@/lib/types";

type Toast = { id: number; message: string; tone: "success" | "info" | "error"; action?: { label: string; href: string } };
type Drawer = "cart" | "search" | "menu" | null;

type StoreState = {
  ready: boolean;
  cart: CartLine[];
  cartCount: number;
  subtotal: number;
  addToCart: (line: Omit<CartLine, "quantity">, quantity?: number, opts?: { silent?: boolean }) => void;
  updateQuantity: (variantId: string, quantity: number) => void;
  removeFromCart: (variantId: string) => void;
  clearCart: () => void;
  wishlist: SavedItem[];
  isSaved: (handle: string) => boolean;
  toggleSaved: (item: SavedItem) => void;
  removeSaved: (handle: string) => void;
  recentlyViewed: SavedItem[];
  trackViewed: (item: SavedItem) => void;
  drawer: Drawer;
  openDrawer: (d: Exclude<Drawer, null>) => void;
  closeDrawer: () => void;
  toasts: Toast[];
  notify: (message: string, tone?: Toast["tone"], action?: Toast["action"]) => void;
  dismissToast: (id: number) => void;
};

const StoreContext = createContext<StoreState | null>(null);

const KEYS = { cart: "ky.cart.v1", wishlist: "ky.wishlist.v1", recent: "ky.recent.v1" };
const MAX_QTY = 10;

function read<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
function write(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage unavailable (private mode) — state still works for this visit */
  }
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [cart, setCart] = useState<CartLine[]>([]);
  const [wishlist, setWishlist] = useState<SavedItem[]>([]);
  const [recentlyViewed, setRecent] = useState<SavedItem[]>([]);
  const [drawer, setDrawer] = useState<Drawer>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const toastId = useRef(0);

  // Hydrate from localStorage once on the client.
  useEffect(() => {
    // Reading browser storage can only happen after mount, so this setState-in-effect is intentional.
    /* eslint-disable react-hooks/set-state-in-effect */
    setCart(read(KEYS.cart, []));
    setWishlist(read(KEYS.wishlist, []));
    setRecent(read(KEYS.recent, []));
    setReady(true);
    /* eslint-enable react-hooks/set-state-in-effect */
    // Keep tabs in sync.
    const onStorage = (e: StorageEvent) => {
      if (e.key === KEYS.cart) setCart(read(KEYS.cart, []));
      if (e.key === KEYS.wishlist) setWishlist(read(KEYS.wishlist, []));
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    if (ready) write(KEYS.cart, cart);
  }, [cart, ready]);
  useEffect(() => {
    if (ready) write(KEYS.wishlist, wishlist);
  }, [wishlist, ready]);
  useEffect(() => {
    if (ready) write(KEYS.recent, recentlyViewed);
  }, [recentlyViewed, ready]);

  const dismissToast = useCallback((id: number) => setToasts((t) => t.filter((x) => x.id !== id)), []);
  const notify = useCallback<StoreState["notify"]>(
    (message, tone = "success", action) => {
      const id = ++toastId.current;
      setToasts((t) => [...t.slice(-2), { id, message, tone, action }]);
      window.setTimeout(() => dismissToast(id), 4200);
    },
    [dismissToast],
  );

  const addToCart = useCallback<StoreState["addToCart"]>(
    (line, quantity = 1, opts) => {
      setCart((current) => {
        const existing = current.find((l) => l.variantId === line.variantId);
        if (existing) {
          return current.map((l) =>
            l.variantId === line.variantId ? { ...l, quantity: Math.min(MAX_QTY, l.quantity + quantity) } : l,
          );
        }
        return [...current, { ...line, quantity: Math.min(MAX_QTY, quantity) }];
      });
      if (!opts?.silent) setDrawer("cart");
    },
    [],
  );

  const updateQuantity = useCallback((variantId: string, quantity: number) => {
    setCart((current) =>
      quantity <= 0
        ? current.filter((l) => l.variantId !== variantId)
        : current.map((l) => (l.variantId === variantId ? { ...l, quantity: Math.min(MAX_QTY, quantity) } : l)),
    );
  }, []);

  const removeFromCart = useCallback(
    (variantId: string) => {
      const line = cart.find((l) => l.variantId === variantId);
      setCart((current) => current.filter((l) => l.variantId !== variantId));
      if (line) notify(`Removed ${line.title} from your bag`, "info");
    },
    [cart, notify],
  );

  const clearCart = useCallback(() => setCart([]), []);

  const isSaved = useCallback((handle: string) => wishlist.some((w) => w.handle === handle), [wishlist]);
  const toggleSaved = useCallback(
    (item: SavedItem) => {
      if (wishlist.some((w) => w.handle === item.handle)) {
        setWishlist((c) => c.filter((w) => w.handle !== item.handle));
        notify(`Removed ${item.title} from your wishlist`, "info");
      } else {
        setWishlist((c) => [item, ...c.filter((w) => w.handle !== item.handle)]);
        notify(`Saved ${item.title} to your wishlist`, "success", { label: "View", href: "/wishlist" });
      }
    },
    [wishlist, notify],
  );
  const removeSaved = useCallback((handle: string) => setWishlist((c) => c.filter((w) => w.handle !== handle)), []);

  const trackViewed = useCallback((item: SavedItem) => {
    setRecent((current) => [item, ...current.filter((r) => r.handle !== item.handle)].slice(0, 12));
  }, []);

  const openDrawer = useCallback((d: Exclude<Drawer, null>) => setDrawer(d), []);
  const closeDrawer = useCallback(() => setDrawer(null), []);

  const value = useMemo<StoreState>(
    () => ({
      ready,
      cart,
      cartCount: cart.reduce((n, l) => n + l.quantity, 0),
      subtotal: cart.reduce((n, l) => n + l.quantity * l.price, 0),
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      wishlist,
      isSaved,
      toggleSaved,
      removeSaved,
      recentlyViewed,
      trackViewed,
      drawer,
      openDrawer,
      closeDrawer,
      toasts,
      notify,
      dismissToast,
    }),
    [ready, cart, addToCart, updateQuantity, removeFromCart, clearCart, wishlist, isSaved, toggleSaved, removeSaved, recentlyViewed, trackViewed, drawer, openDrawer, closeDrawer, toasts, notify, dismissToast],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside <StoreProvider>");
  return ctx;
}

/** Shopify cart permalink — opens the live kyshmysh.com checkout with these variants. */
export function checkoutUrl(host: string, lines: CartLine[]) {
  if (!lines.length) return `${host}/cart`;
  return `${host}/cart/${lines.map((l) => `${l.variantId}:${l.quantity}`).join(",")}`;
}
