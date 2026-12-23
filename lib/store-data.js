// Server-side loaders for the catalogue and store settings.
// If the backend can't be reached (e.g. during a build without the API
// running), the built-in data in lib/products.js and lib/site-config.js is used.
import { cache } from "react";
import { API_URL } from "./api";
import * as fallback from "./products";
import { siteConfig } from "./site-config";

export const REVALIDATE_SECONDS = 60;
let warned = false;

async function fetchJson(path, { noStore = false } = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    ...(noStore ? { cache: "no-store" } : { next: { revalidate: REVALIDATE_SECONDS } }),
    signal: AbortSignal.timeout(5000),
  });
  if (!res.ok) throw new Error(`${path} → ${res.status}`);
  return res.json();
}

function withCounts(categories, products) {
  return categories.map((c) => ({
    ...c,
    productCount: c.productCount ?? products.filter((p) => p.category === c.slug).length,
  }));
}

export const getCatalog = cache(async () => {
  try {
    // Category changes made in admin should show up in the storefront menu
    // immediately on the next request.
    const data = await fetchJson("/catalog", { noStore: true });
    return { categories: withCounts(data.categories, data.products), products: data.products, source: "api" };
  } catch (err) {
    if (!warned) {
      warned = true;
      console.warn(`[store-data] Backend unreachable (${err.message}) — using the built-in catalogue.`);
    }
    const products = fallback.products.map((p) => ({
      ...p,
      image: p.image || fallback.getCategoryBySlug(p.category)?.image,
      categoryName: fallback.getCategoryBySlug(p.category)?.name,
    }));
    return { categories: withCounts(fallback.categories, products), products, source: "fallback" };
  }
});

export const getStoreSettings = cache(async () => {
  try {
    // Payment and delivery toggles need to reflect admin changes on the next
    // storefront request.
    const res = await fetch(`${API_URL}/settings`, {
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) throw new Error(`/settings → ${res.status}`);
    const s = await res.json();
    return { ...siteConfig, ...s, name: s.storeName || siteConfig.name };
  } catch {
    return siteConfig;
  }
});

export async function getProductPage(slug) {
  const { products } = await getCatalog();
  const product = products.find((p) => p.slug === slug);
  if (!product) return null;
  const related = products
    .filter((p) => p.category === product.category && p.id !== product.id)
    .sort((a, b) => b.rating - a.rating)
    .slice(0, 4);
  return { product, related };
}
