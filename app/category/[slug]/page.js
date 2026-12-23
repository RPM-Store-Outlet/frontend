import Link from "next/link";
import { notFound } from "next/navigation";
import ProductCard from "@/components/ProductCard";
import PageHero from "@/components/PageHero";
import Reveal from "@/components/Reveal";
import { getCatalog } from "@/lib/store-data";

export const revalidate = 60;
export const dynamicParams = true; // categories added later in the admin panel still work

export async function generateStaticParams() {
  const { categories } = await getCatalog();
  return categories.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }) {
  const { categories } = await getCatalog();
  const category = categories.find((c) => c.slug === params.slug);
  if (!category) return {};
  return {
    title: `${category.name} Gear — RPM Sports Outlet`,
    description: category.description,
  };
}

export default async function CategoryPage({ params }) {
  const { categories, products } = await getCatalog();
  const category = categories.find((c) => c.slug === params.slug);
  if (!category) notFound();

  const categoryProducts = products.filter((p) => p.category === category.slug);

  return (
    <div>
      <PageHero
        eyebrow={`${categoryProducts.length} products`}
        title={category.name}
        subtitle={category.description}
        image={category.image}
        icon={category.icon}
      />

      <div className="container-page py-8 sm:py-12">
        <div className="flex items-center gap-2 text-sm mb-8 overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 sm:flex-wrap">
          <Link href="/products" className="shrink-0 px-4 py-2 rounded-full glass hover:border-white/30 transition-colors">
            All
          </Link>
          {categories.map((c) => (
            <Link
              key={c.slug}
              href={`/category/${c.slug}`}
              className={`shrink-0 px-4 py-2 rounded-full transition-all ${
                c.slug === category.slug
                  ? "bg-brand-red text-white font-semibold shadow-[0_8px_24px_-8px_rgba(227,6,19,0.9)]"
                  : "glass hover:border-white/30"
              }`}
            >
              {c.icon} {c.name}
            </Link>
          ))}
        </div>

        {categoryProducts.length === 0 ? (
          <p className="text-white/50 text-center py-16">
            New {category.name} products are coming soon. Check back shortly!
          </p>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-6">
            {categoryProducts.map((p, i) => (
              <Reveal key={p.id} delay={(i % 4) * 70}>
                <ProductCard product={p} />
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
