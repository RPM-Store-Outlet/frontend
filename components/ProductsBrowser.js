"use client";

import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import ProductCard from "@/components/ProductCard";
import { BUDGETS, inBudget } from "@/lib/budgets";

function ProductsContent({ products, categories }) {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") || "";
  const [query, setQuery] = useState(initialQuery);
  const [activeCategory, setActiveCategory] = useState(searchParams.get("cat") || "all");
  const [budget, setBudget] = useState(searchParams.get("budget") || "all");
  const [sortBy, setSortBy] = useState("featured");

  const filtered = useMemo(() => {
    let list = [...products];
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          (p.short || "").toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
      );
    }
    if (activeCategory !== "all") list = list.filter((p) => p.category === activeCategory);
    if (budget !== "all") list = list.filter((p) => inBudget(p.price, budget));
    if (sortBy === "price-asc") list.sort((a, b) => a.price - b.price);
    else if (sortBy === "price-desc") list.sort((a, b) => b.price - a.price);
    else if (sortBy === "rating") list.sort((a, b) => b.rating - a.rating);
    return list;
  }, [query, activeCategory, budget, sortBy]);

  const chip = (active) =>
    `shrink-0 px-4 py-2 rounded-full text-sm transition-all ${
      active
        ? "bg-brand-red text-white font-semibold shadow-[0_8px_24px_-8px_rgba(227,6,19,0.9)]"
        : "glass text-white/80 hover:border-white/30"
    }`;

  return (
    <div>
      <section className="relative overflow-hidden border-b border-white/10">
        <div className="absolute -right-24 -top-24 w-96 h-96 rounded-full bg-brand-red/25 blur-[110px]" />
        <div className="container-page relative py-12 sm:py-16">
          <span className="eyebrow">The full locker room</span>
          <h1 className="section-title text-5xl sm:text-7xl mt-3">
            <span className="text-gradient">Shop</span> <span className="text-red-gradient">All Gear</span>
          </h1>
          <p className="text-white/50 mt-3 text-sm">{filtered.length} products found</p>
        </div>
      </section>

      <div className="container-page py-8">
        {/* Toolbar */}
        <div className="space-y-3">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40 text-sm">🔍</span>
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search bats, rackets, shoes..."
                className="input !pl-10"
              />
            </div>
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="input sm:!w-56">
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Top Rated</option>
            </select>
          </div>
          <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 sm:flex-wrap">
            <button onClick={() => setActiveCategory("all")} className={chip(activeCategory === "all")}>
              All
            </button>
            {categories.map((c) => (
              <button key={c.slug} onClick={() => setActiveCategory(c.slug)} className={chip(activeCategory === c.slug)}>
                {c.icon} {c.name}
              </button>
            ))}
          </div>
          <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 sm:flex-wrap items-center">
            <span className="shrink-0 text-xs uppercase tracking-wider text-white/40 mr-1">Budget</span>
            <button onClick={() => setBudget("all")} className={chip(budget === "all")}>Any price</button>
            {BUDGETS.map((b) => (
              <button key={b.slug} onClick={() => setBudget(b.slug)} className={chip(budget === b.slug)}>
                {b.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6">
          {filtered.length === 0 ? (
            <div className="text-center py-24 text-white/50">
              <p className="text-5xl mb-4">🔍</p>
              <p>No products matched your search. Try another keyword.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-6">
              {filtered.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ProductsBrowser({ products, categories }) {
  return (
    <Suspense fallback={<div className="container-page py-24 text-center text-white/50">Loading…</div>}>
      <ProductsContent products={products} categories={categories} />
    </Suspense>
  );
}
