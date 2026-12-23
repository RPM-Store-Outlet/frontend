"use client";

import Link from "next/link";
import { useCart } from "@/lib/cart-context";
import { formatPrice, getShipping } from "@/lib/site-config";
import { useStore } from "@/components/StoreProvider";
import CheckoutSteps from "@/components/CheckoutSteps";
import CartThumb from "@/components/CartThumb";
import QtyStepper from "@/components/QtyStepper";

export default function CartPage() {
  const { items, isLoaded, updateQuantity, removeItem, subtotal, clearCart, error, clearError, hasProblems, busy } = useCart();
  const { settings } = useStore();
  const shipping = getShipping(subtotal, "home", settings);
  const savings = items.filter((i) => !i.problem).reduce((s, i) => s + ((i.mrp || i.price) - i.price) * i.quantity, 0);
  const remaining = settings.freeShippingThreshold - subtotal;

  if (!isLoaded) return <div className="container-page py-24 text-center text-white/50">Loading…</div>;

  if (items.length === 0) {
    return (
      <div className="container-page py-24 text-center">
        <p className="text-6xl mb-4">🛒</p>
        <h1 className="section-title text-5xl">Your cart is empty</h1>
        <p className="text-white/50 mt-3 mb-8">Looks like you haven&apos;t added any gear yet.</p>
        <Link href="/products" className="btn-primary">Start Shopping →</Link>
      </div>
    );
  }

  return (
    <div className="container-page py-8 sm:py-12">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8">
        <h1 className="section-title text-5xl">Your Cart</h1>
        <CheckoutSteps current={0} />
      </div>

      {error && (
        <div className="mb-6 flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          <span className="flex-1">{error}</span>
          <button onClick={clearError} aria-label="Dismiss">✕</button>
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-6 lg:gap-8 items-start">
        <div className={`lg:col-span-2 card divide-y divide-white/5 ${busy ? "opacity-70" : ""}`}>
          {items.map((item) => (
            <div key={item.id} className="p-4 flex gap-4">
              <Link href={`/products/${item.slug}`}>
                <CartThumb item={item} size={88} />
              </Link>
              <div className="flex-1 min-w-0 flex flex-col">
                <div className="flex justify-between gap-2">
                  <Link href={`/products/${item.slug}`} className="font-semibold text-sm sm:text-base hover:text-brand-red line-clamp-2">
                    {item.name}
                  </Link>
                  <button onClick={() => removeItem(item.id)} className="text-white/40 hover:text-brand-red text-sm shrink-0" aria-label="Remove item">
                    ✕
                  </button>
                </div>
                <p className="text-xs text-white/40">{formatPrice(item.price)} each</p>
                {item.problem && <p className="text-xs text-amber-400 mt-1">⚠ {item.problem}</p>}
                <div className="mt-auto pt-2 flex items-center justify-between gap-2">
                  <QtyStepper value={item.quantity} max={Math.min(item.stock ?? 20, 20)} onChange={(q) => updateQuantity(item.id, q)} />
                  <span className="font-bold">{formatPrice(item.price * item.quantity)}</span>
                </div>
              </div>
            </div>
          ))}
          <div className="p-4 flex justify-between text-sm">
            <Link href="/products" className="text-white/60 hover:text-white">← Continue shopping</Link>
            <button onClick={clearCart} className="text-white/40 hover:text-brand-red">Clear cart</button>
          </div>
        </div>

        <div className="card p-6 space-y-4 lg:sticky lg:top-24">
          <h2 className="font-bold text-lg">Price details</h2>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between text-white/70">
              <span>Subtotal</span>
              <span>{formatPrice(subtotal)}</span>
            </div>
            <div className="flex justify-between text-white/70">
              <span>Home delivery</span>
              <span>{shipping === 0 ? <span className="text-emerald-400 font-semibold">FREE</span> : formatPrice(shipping)}</span>
            </div>
            {remaining > 0 && (
              <p className="text-xs text-white/50">
                Add {formatPrice(remaining)} more for free delivery, or choose free store pickup at checkout.
              </p>
            )}
          </div>
          <div className="border-t border-white/10 pt-4 flex justify-between items-end">
            <span className="font-semibold">Total</span>
            <span className="font-heading text-3xl">{formatPrice(subtotal + shipping)}</span>
          </div>
          {savings > 0 && <p className="text-sm text-emerald-400 font-semibold">You save {formatPrice(savings)} on this order 🎉</p>}
          {hasProblems ? (
            <p className="text-sm text-amber-400">Some items are unavailable in that quantity. Update or remove the items marked ⚠ to continue.</p>
          ) : (
            <Link href="/checkout" className="btn-primary w-full text-base">
              Proceed to Checkout →
            </Link>
          )}
          <p className="text-xs text-white/40 text-center">Cash on Delivery & UPI available</p>
        </div>
      </div>
    </div>
  );
}
