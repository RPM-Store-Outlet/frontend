import Link from "next/link";
import { notFound } from "next/navigation";
import ProductMedia from "@/components/ProductMedia";
import ProductCard from "@/components/ProductCard";
import AddToCartButton from "@/components/AddToCartButton";
import TiltCard from "@/components/TiltCard";
import Reveal from "@/components/Reveal";
import { formatPrice } from "@/lib/site-config";
import { getCatalog, getProductPage } from "@/lib/store-data";

export const revalidate = 60;
export const dynamicParams = true; // products added later in the admin panel still work

export async function generateStaticParams() {
  const { products } = await getCatalog();
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }) {
  const data = await getProductPage(params.slug);
  if (!data) return {};
  return {
    title: `${data.product.name} — RPM Sports Outlet`,
    description: data.product.short,
  };
}

export default async function ProductDetailPage({ params }) {
  const data = await getProductPage(params.slug);
  if (!data) notFound();

  const { product, related } = data;
  const category = { name: product.categoryName, slug: product.category };
  const discount = product.mrp ? Math.round(((product.mrp - product.price) / product.mrp) * 100) : 0;

  return (
    <div className="relative">
      <div className="absolute -left-40 top-20 w-[500px] h-[500px] rounded-full bg-brand-red/15 blur-[120px] pointer-events-none" />

      <div className="container-page relative py-6 sm:py-10">
        <nav className="text-xs sm:text-sm text-white/40 mb-6 sm:mb-8 flex gap-2 flex-wrap items-center">
          <Link href="/" className="hover:text-white">Home</Link>
          <span>/</span>
          <Link href={`/category/${product.category}`} className="hover:text-white">
            {category?.name}
          </Link>
          <span>/</span>
          <span className="text-white/80 line-clamp-1">{product.name}</span>
        </nav>

        <div className="grid lg:grid-cols-2 gap-8 lg:gap-14 items-start">
          {/* Showcase */}
          <div className="scene lg:sticky lg:top-28">
            <TiltCard className="relative rounded-[2rem]" max={10}>
              <div className="absolute -inset-3 rounded-[2.3rem] bg-gradient-to-br from-brand-red/40 via-transparent to-brand-red/10 blur-2xl" />
              <div className="relative rounded-[2rem] p-2 bg-gradient-to-br from-white/15 to-white/[0.02] border border-white/10 shadow-[0_50px_100px_-40px_rgba(227,6,19,0.6)]">
                <ProductMedia
                  product={product}
                  className="aspect-square sm:aspect-[5/4] w-full rounded-[1.6rem]"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  priority
                />
              </div>
              <div className="absolute top-6 left-6 flex gap-2 depth-2">
                {product.badge && <span className="badge-dark">{product.badge}</span>}
                {discount > 0 && <span className="badge-sale">-{discount}%</span>}
              </div>
              <div className="absolute -bottom-5 right-6 w-16 h-16 sm:w-20 sm:h-20 rounded-2xl glass bg-black/60 flex items-center justify-center text-3xl sm:text-4xl depth-3 shadow-2xl">
                {product.icon}
              </div>
            </TiltCard>
          </div>

          {/* Details */}
          <div className="space-y-6 pt-4 lg:pt-0">
            <Reveal>
              <span className="eyebrow">{category?.name}</span>
              <h1 className="section-title text-4xl sm:text-5xl lg:text-6xl mt-3 text-gradient">{product.name}</h1>
              <div className="flex items-center gap-3 text-sm mt-4">
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/10 border border-amber-400/30 text-amber-300 px-2.5 py-1 font-semibold">
                  ★ {product.rating}
                </span>
                <span className="text-white/50">{product.reviews} reviews</span>
              </div>
            </Reveal>

            <Reveal delay={80}>
              <div className="card p-5 sm:p-6">
                <div className="flex flex-wrap items-end gap-3">
                  <span className="font-heading text-5xl leading-none">{formatPrice(product.price)}</span>
                  {product.mrp && (
                    <>
                      <span className="text-lg text-white/40 line-through">{formatPrice(product.mrp)}</span>
                      <span className="text-sm font-bold text-emerald-400">
                        You save {formatPrice(product.mrp - product.price)}
                      </span>
                    </>
                  )}
                </div>
                <p className="text-xs text-white/40 mt-2">Inclusive of all taxes</p>

                <p className="text-sm font-semibold mt-4">
                  {product.stock > 10 ? (
                    <span className="text-emerald-400">● In stock — ready to ship</span>
                  ) : product.stock > 0 ? (
                    <span className="text-amber-400">● Hurry, only {product.stock} left</span>
                  ) : (
                    <span className="text-white/50">● Out of stock</span>
                  )}
                </p>

                <div className="mt-5">
                  <AddToCartButton product={product} />
                </div>
              </div>
            </Reveal>

            <Reveal delay={160}>
              <p className="text-white/70 leading-relaxed">{product.description}</p>
            </Reveal>

            {product.specs?.length > 0 && (
              <Reveal delay={220}>
                <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-white/40 mb-3">Highlights</h3>
                <ul className="grid sm:grid-cols-2 gap-2">
                  {product.specs.map((s) => (
                    <li key={s} className="glass rounded-xl px-4 py-3 text-sm flex gap-3 items-start">
                      <span className="text-brand-red mt-0.5">✦</span> {s}
                    </li>
                  ))}
                </ul>
              </Reveal>
            )}

            <Reveal delay={280}>
              <div className="grid grid-cols-3 gap-2 text-center">
                {[
                  ["🚚", "Fast delivery"],
                  ["💵", "Cash on delivery"],
                  ["🔄", "Easy exchange"],
                ].map(([i, t]) => (
                  <div key={t} className="rounded-xl border border-white/10 py-3 px-2">
                    <p className="text-xl">{i}</p>
                    <p className="text-[11px] text-white/60 mt-1">{t}</p>
                  </div>
                ))}
              </div>
            </Reveal>
          </div>
        </div>

        {related.length > 0 && (
          <section className="mt-20 sm:mt-28">
            <Reveal>
              <span className="eyebrow">Complete your kit</span>
              <h2 className="section-title text-4xl sm:text-5xl mt-3 mb-8">
                You may <span className="text-red-gradient">also like</span>
              </h2>
            </Reveal>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
              {related.map((p, i) => (
                <Reveal key={p.id} delay={i * 80}>
                  <ProductCard product={p} />
                </Reveal>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
