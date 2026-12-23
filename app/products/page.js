import ProductsBrowser from "@/components/ProductsBrowser";
import { getCatalog } from "@/lib/store-data";

export const revalidate = 60;

export const metadata = {
  title: "Shop All Gear — RPM Sports Outlet",
};

export default async function ProductsPage() {
  const { products, categories } = await getCatalog();
  return <ProductsBrowser products={products} categories={categories} />;
}
