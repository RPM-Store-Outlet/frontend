import Link from "next/link";

export default function CategoryNotFound() {
  return (
    <div className="container-page py-28 text-center">
      <p className="text-5xl mb-5">📦</p>
      <h1 className="section-title text-4xl">Product not available</h1>
      <p className="text-white/50 mt-3 mb-8">
        This category is currently unavailable. Browse our other products instead.
      </p>
      <Link href="/products" className="btn-primary">
        Browse products
      </Link>
    </div>
  );
}
