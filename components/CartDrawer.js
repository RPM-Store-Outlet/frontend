"use client";

import Link from "next/link";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useCart } from "@/lib/cart-context";
import { formatPrice } from "@/lib/site-config";
import { useStore } from "./StoreProvider";
import CartThumb from "./CartThumb";
import QtyStepper from "./QtyStepper";

export default function CartDrawer() {
  const { items, drawerOpen, closeDrawer, updateQuantity, removeItem, subtotal, totalCount, error, clearError, busy, hasProblems } = useCart();
  const { settings: siteConfig } = useStore();
  const pathname = usePathname();
  const remaining = siteConfig.freeShippingThreshold - subtotal;
  const progress = Math.min(100, Math.round((subtotal / siteConfig.freeShippingThreshold) * 100));

  // close on route change and on Esc
  useEffect(() => {
    closeDrawer();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e) => e.key === "Escape" && closeDrawer();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [drawerOpen]);

  return (
    <div className={`fixed inset-0 z-[60] ${drawerOpen ? "" : "pointer-events-none"}`} aria-hidden={!drawerOpen}>
      <div
        onClick={closeDrawer}
        className={`absolute inset-0 bg-black/70 backdrop-blur-sm transition-opacity duration-300 ${
          drawerOpen ? "opacity-100" : "opacity-0"
        }`}
      />
      <aside
        role="dialog"
        aria-label="Shopping cart"
        className={`absolute right-0 top-0 h-full w-full max-w-md bg-[#0c0c0c] border-l border-white/10 shadow-2xl flex flex-col transition-transform duration-300 ease-out ${
          drawerOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
          <h2 className="font-heading text-2xl">
            Your Cart <span className="text-white/40 text-lg">({totalCount})</span>
          </h2>
          <button onClick={closeDrawer} className="w-9 h-9 rounded-full hover:bg-white/10 text-lg" aria-label="Close cart">
            ✕
          </button>
        </div>

        {error && (
          <div className="mx-5 mt-3 flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">
            <span className="flex-1">{error}</span>
            <button onClick={clearError} className="text-red-300/70 hover:text-white" aria-label="Dismiss">✕</button>
          </div>
        )}

        {items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center px-6">
            <p className="text-5xl mb-4">🛒</p>
            <p className="font-semibold">Your cart is empty</p>
            <p className="text-sm text-white/50 mt-1 mb-6">Add some gear to get started.</p>
            <Link href="/products" className="btn-primary">Browse products</Link>
          </div>
        ) : (
          <>
            <div className="px-5 py-3 border-b border-white/10">
              <p className="text-xs text-white/70">
                {remaining > 0 ? (
                  <>Add <b className="text-white">{formatPrice(remaining)}</b> more for FREE home delivery</>
                ) : (
                  "🎉 You've unlocked FREE home delivery"
                )}
              </p>
              <div className="h-1.5 rounded-full bg-white/10 mt-2 overflow-hidden">
                <div className="h-full bg-brand-red transition-all duration-500" style={{ width: `${progress}%` }} />
              </div>
            </div>

            <ul className="flex-1 overflow-y-auto divide-y divide-white/5 px-5">
              {items.map((item) => (
                <li key={item.id} className="py-4 flex gap-3">
                  <CartThumb item={item} />
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between gap-2">
                      <Link href={`/products/${item.slug}`} className="text-sm font-semibold line-clamp-2 hover:text-brand-red">
                        {item.name}
                      </Link>
                      <button onClick={() => removeItem(item.id)} className="text-white/40 hover:text-brand-red text-sm shrink-0" aria-label="Remove">
                        ✕
                      </button>
                    </div>
                    {item.problem && <p className="text-xs text-amber-400 mt-1">⚠ {item.problem}</p>}
                    <div className="mt-2 flex items-center justify-between">
                      <QtyStepper value={item.quantity} max={item.stock} onChange={(q) => updateQuantity(item.id, q)} />
                      <span className="font-bold text-sm">{formatPrice(item.price * item.quantity)}</span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <div className="border-t border-white/10 p-5 space-y-3 bg-black/40">
              <div className="flex justify-between items-end">
                <span className="text-white/60 text-sm">Subtotal</span>
                <span className="font-heading text-2xl">{formatPrice(subtotal)}</span>
              </div>
              {hasProblems ? (
                <p className="text-xs text-amber-400 text-center">Remove or update the items marked ⚠ to continue.</p>
              ) : (
                <Link href="/checkout" className={`btn-primary w-full ${busy ? "opacity-60 pointer-events-none" : ""}`}>
                  Checkout →
                </Link>
              )}
              <Link href="/cart" className="block text-center text-sm text-white/60 hover:text-white">
                View full cart
              </Link>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
