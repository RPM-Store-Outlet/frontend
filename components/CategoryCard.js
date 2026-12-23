import Link from "next/link";
import Image from "next/image";
import TiltCard from "./TiltCard";

export default function CategoryCard({ category, size = "normal" }) {
  const count = category.productCount ?? 0;

  return (
    <TiltCard className="group rounded-2xl h-full" max={9}>
      <Link
        href={`/category/${category.slug}`}
        className={`relative block overflow-hidden rounded-2xl border border-white/10 ${
          size === "hero"
            ? "h-64 sm:h-72 md:h-full"
            : size === "tall"
            ? "h-44 sm:h-56 md:h-full"
            : "h-44 sm:h-56"
        }`}
        style={{ transformStyle: "preserve-3d" }}
      >
        {category.image && (
          <Image
            src={category.image}
            alt={category.name}
            fill
            sizes="(max-width: 768px) 50vw, 33vw"
            className="object-cover transition-transform duration-700 group-hover:scale-110"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-black/5" />
        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-gradient-to-t from-brand-red/50 via-transparent to-transparent" />

        <span className="absolute top-3 right-3 badge-dark depth-2">{count} items</span>

        <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 depth-3">
          <span className="text-3xl sm:text-4xl drop-shadow-lg inline-block transition-transform duration-500 group-hover:-translate-y-1">
            {category.icon}
          </span>
          <h3 className="font-heading text-2xl sm:text-3xl leading-none mt-1">{category.name}</h3>
          <p className="text-[11px] sm:text-xs text-white/70 line-clamp-1 mt-1">{category.description}</p>
          <span className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-white/0 group-hover:text-white transition-colors">
            Shop now <span className="transition-transform group-hover:translate-x-1">→</span>
          </span>
        </div>
      </Link>
    </TiltCard>
  );
}
