import Link from "next/link";
import ProductMedia from "./ProductMedia";
import QuickAddButton from "./QuickAddButton";
import { formatPrice } from "@/lib/site-config";

export default function ProductCard({ product }) {
  const discount = product.mrp ? Math.round(((product.mrp - product.price) / product.mrp) * 100) : 0;

  return (
    <Link
      href={`/products/${product.slug}`}
      className="card group flex flex-col h-full overflow-hidden hover:-translate-y-1 transition-transform duration-300"
    >
      <div className="relative">
        <ProductMedia product={product} className="aspect-[4/3] w-full" />
        <div className="absolute top-3 left-3 right-3 flex justify-between gap-2">
          {product.badge ? <span className="badge-dark">{product.badge}</span> : <span />}
          {discount > 0 && <span className="badge-sale">-{discount}%</span>}
        </div>
      </div>

      <div className="flex flex-col flex-1 p-3 sm:p-4 gap-1">
        <p className="text-[10px] sm:text-[11px] uppercase tracking-[0.16em] text-brand-red font-bold">
          {product.category.replace("-", " ")}
        </p>
        <h3 className="font-semibold text-[13px] sm:text-sm leading-snug line-clamp-2 text-white/90 group-hover:text-white">
          {product.name}
        </h3>
        <p className="text-xs text-white/50">
          <span className="text-amber-400">★</span> {product.rating}{" "}
          <span className="text-white/30">({product.reviews})</span>
        </p>

        <div className="mt-auto pt-3 flex items-center justify-between gap-2">
          <div className="leading-tight">
            <p className="font-extrabold text-base sm:text-lg">{formatPrice(product.price)}</p>
            {product.mrp && <p className="text-[11px] text-white/40 line-through">{formatPrice(product.mrp)}</p>}
          </div>
          <QuickAddButton product={product} />
        </div>
        {product.stock > 0 && product.stock <= 10 && (
          <p className="text-[11px] text-amber-400 font-medium">Only {product.stock} left</p>
        )}
      </div>
    </Link>
  );
}
