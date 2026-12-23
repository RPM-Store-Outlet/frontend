"use client";

import { useState } from "react";
import { useCart } from "@/lib/cart-context";

// "+ Add" button on product cards (sits inside the card link, so it stops the click).
export default function QuickAddButton({ product }) {
  const { addItem } = useCart();
  const [adding, setAdding] = useState(false);
  const disabled = product.stock <= 0 || adding;

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        setAdding(true);
        addItem(product, 1).finally(() => setAdding(false));
      }}
      className="shrink-0 h-9 px-3 rounded-lg bg-brand-red text-white text-xs font-bold hover:bg-[#ff1f2c] active:scale-95 transition disabled:opacity-40"
      aria-label={`Add ${product.name} to cart`}
    >
      {product.stock <= 0 ? "Sold out" : adding ? "…" : "+ Add"}
    </button>
  );
}
