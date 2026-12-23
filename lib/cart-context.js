"use client";

// Cart for the whole site.
// - Logged out: kept in this browser (localStorage).
// - Logged in: kept on the server, so it follows the customer across devices.
// When someone logs in, their browser cart is merged into their server cart.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { api } from "./api";
import { useAuth } from "./auth-context";

const CartContext = createContext(null);
const GUEST_KEY = "rpm-sports-outlet-cart";

function readGuest() {
  try {
    return JSON.parse(window.localStorage.getItem(GUEST_KEY) || "[]");
  } catch {
    return [];
  }
}
function writeGuest(items) {
  try {
    window.localStorage.setItem(GUEST_KEY, JSON.stringify(items));
  } catch {
    // ignore
  }
}

// server cart line → the shape the UI uses
function fromServer(cart) {
  return (cart?.items || []).map((i) => ({
    id: i.productId,
    slug: i.slug,
    name: i.name,
    price: i.price,
    mrp: i.mrp,
    icon: i.icon,
    image: i.image,
    category: i.category,
    stock: i.stock,
    quantity: i.quantity,
    problem: i.problem,
  }));
}

function snapshot(product, quantity) {
  return {
    id: product.id,
    slug: product.slug,
    name: product.name,
    price: product.price,
    mrp: product.mrp,
    icon: product.icon,
    image: product.image,
    category: product.category,
    stock: product.stock ?? 99,
    quantity,
    problem: null,
  };
}

export function CartProvider({ children }) {
  const { user, isLoaded: authLoaded } = useAuth();
  const [items, setItems] = useState([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const loadedFor = useRef(undefined); // user id the current cart belongs to (null = guest)

  const isServer = !!user;

  const applyServer = useCallback((cart) => {
    setItems(fromServer(cart));
    return cart;
  }, []);

  const refresh = useCallback(async () => {
    if (!user) return;
    try {
      applyServer(await api("/cart"));
    } catch (err) {
      setError(err.message);
    }
  }, [user, applyServer]);

  // Load the right cart whenever the logged-in user changes.
  useEffect(() => {
    if (!authLoaded) return;
    const key = user ? user.id : null;
    if (loadedFor.current === key) return;
    loadedFor.current = key;

    if (!user) {
      setItems(readGuest());
      setIsLoaded(true);
      return;
    }

    (async () => {
      setIsLoaded(false);
      try {
        const guest = readGuest();
        const cart = guest.length
          ? await api("/cart/merge", {
              method: "POST",
              body: { items: guest.map((i) => ({ productId: i.id, quantity: Math.min(i.quantity, 20) })) },
            })
          : await api("/cart");
        writeGuest([]);
        applyServer(cart);
      } catch (err) {
        setError(err.message);
      } finally {
        setIsLoaded(true);
      }
    })();
  }, [user, authLoaded, applyServer]);

  // Keep the guest cart saved in the browser.
  useEffect(() => {
    if (isLoaded && !isServer && loadedFor.current === null) writeGuest(items);
  }, [items, isLoaded, isServer]);

  const run = useCallback(
    async (fn) => {
      setError("");
      setBusy(true);
      try {
        return await fn();
      } catch (err) {
        setError(err.message); // shown in the cart drawer / cart page
        return undefined;
      } finally {
        setBusy(false);
      }
    },
    []
  );

  const addItem = useCallback(
    async (product, quantity = 1, { openDrawer = true } = {}) => {
      let ok = true;
      if (isServer) {
        const cart = await run(async () =>
          applyServer(await api("/cart/items", { method: "POST", body: { productId: product.id, quantity } }))
        );
        ok = !!cart;
      } else {
        setItems((prev) => {
          const max = Math.min(product.stock ?? 99, 20);
          const existing = prev.find((i) => i.id === product.id);
          if (existing) return prev.map((i) => (i.id === product.id ? { ...i, quantity: Math.min(max, i.quantity + quantity) } : i));
          return [...prev, snapshot(product, Math.min(max, quantity))];
        });
      }
      if (openDrawer || !ok) setDrawerOpen(true); // the drawer shows the error if it failed
      return ok;
    },
    [isServer, run, applyServer]
  );

  const updateQuantity = useCallback(
    async (id, quantity) => {
      if (isServer) {
        return run(async () => applyServer(await api(`/cart/items/${id}`, { method: "PATCH", body: { quantity: Math.max(0, quantity) } })));
      }
      setItems((prev) =>
        quantity <= 0
          ? prev.filter((i) => i.id !== id)
          : prev.map((i) => (i.id === id ? { ...i, quantity: Math.min(i.stock ?? 99, 20, quantity) } : i))
      );
    },
    [isServer, run, applyServer]
  );

  const removeItem = useCallback(
    async (id) => {
      if (isServer) return run(async () => applyServer(await api(`/cart/items/${id}`, { method: "DELETE" })));
      setItems((prev) => prev.filter((i) => i.id !== id));
    },
    [isServer, run, applyServer]
  );

  const clearCart = useCallback(async () => {
    if (isServer) return run(async () => applyServer(await api("/cart", { method: "DELETE" })));
    setItems([]);
  }, [isServer, run, applyServer]);

  // After an order the server empties the cart; mirror that locally.
  const resetAfterOrder = useCallback(() => setItems([]), []);

  const subtotal = useMemo(() => items.filter((i) => !i.problem).reduce((s, i) => s + i.price * i.quantity, 0), [items]);
  const totalCount = useMemo(() => items.reduce((s, i) => s + i.quantity, 0), [items]);
  const hasProblems = items.some((i) => i.problem);

  const value = {
    items,
    isLoaded,
    busy,
    error,
    clearError: () => setError(""),
    addItem,
    removeItem,
    updateQuantity,
    clearCart,
    refresh,
    resetAfterOrder,
    subtotal,
    totalCount,
    hasProblems,
    drawerOpen,
    openDrawer: () => setDrawerOpen(true),
    closeDrawer: () => setDrawerOpen(false),
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within a CartProvider");
  return ctx;
}
