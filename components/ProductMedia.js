import Image from "next/image";
import { getCategoryBySlug } from "@/lib/products";

export default function ProductMedia({ product, className = "", sizes = "(max-width: 768px) 50vw, 300px", priority = false }) {
  const category = getCategoryBySlug(product.category);
  const gradient = category?.color || "from-neutral-700 to-neutral-900";
  const photo = product.image || category?.image;

  return (
    <div className={`img-zoom relative overflow-hidden bg-gradient-to-br ${gradient} ${className}`}>
      {photo ? (
        <Image src={photo} alt={product.name} fill sizes={sizes} priority={priority} className="object-cover" />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-6xl drop-shadow-lg select-none">{product.icon}</span>
        </div>
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
    </div>
  );
}
