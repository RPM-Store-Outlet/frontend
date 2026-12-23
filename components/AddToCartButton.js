"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/lib/cart-context";
import QtyStepper from "./QtyStepper";

export default function AddToCartButton({ product }) {
  const { addItem } = useCart();
  const router = useRouter();
  const [qty, setQty] = useState(1);
  const outOfStock = product.stock <= 0;

  const [busy, setBusy] = useState(false);

  async function add() {
    setBusy(true);
    await addItem(product, qty);
    setBusy(false);
  }

  async function buyNow() {
    setBusy(true);
    const ok = await addItem(product, qty, { openDrawer: false });
    setBusy(false);
    if (ok) router.push("/checkout");
  }

  if (outOfStock) {
    return <button disabled className="btn-ghost w-full opacity-60">Out of stock</button>;
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <span className="text-sm text-white/60">Quantity</span>
        <QtyStepper value={qty} max={Math.min(product.stock, 20)} size="lg" onChange={(q) => setQty(Math.max(1, q))} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <button onClick={add} disabled={busy} className="btn-ghost disabled:opacity-60">
          🛒 Add to Cart
        </button>
        <button onClick={buyNow} disabled={busy} className="btn-primary disabled:opacity-60">
          Buy Now
        </button>
      </div>
    </div>
  );
}
