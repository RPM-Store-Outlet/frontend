import Image from "next/image";
import { getCategoryBySlug } from "@/lib/products";

// Small product photo used in the cart drawer, cart, checkout and orders.
export default function CartThumb({ item, size = 64 }) {
  // Orders may contain an old snapshot with a missing or malformed image.
  // Keep `next/image`'s src limited to a real URL string; Next inspects object
  // sources as static imports and can throw when one of those is null.
  const image = typeof item.image === "string" && item.image.trim()
    ? item.image.trim()
    : getCategoryBySlug(item.category)?.image;
  const img = typeof image === "string" && image.trim() ? image.trim() : null;
  return (
    <span
      className="relative shrink-0 rounded-xl overflow-hidden border border-white/10 bg-white/5"
      style={{ width: size, height: size }}
    >
      {img && <Image src={img} alt={item.name} fill sizes={`${size}px`} className="object-cover" />}
      <span className="absolute bottom-0.5 right-0.5 text-sm leading-none">{item.icon}</span>
    </span>
  );
}
