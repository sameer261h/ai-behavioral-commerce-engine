import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getFeaturedProducts } from "@/data";
import { ProductCard } from "@/components/product-card";

export function TrendingProducts() {
  return (
    <section className="py-24 lg:py-32 bg-stone-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
          <div>
            <p className="text-amber-700 text-xs tracking-[0.25em] uppercase font-medium mb-3">
              Curated Selection
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-stone-900">
              Trending Now
            </h2>
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 text-sm text-stone-500 hover:text-stone-900 tracking-wider uppercase transition-colors group"
          >
            View All
            <ArrowRight
              size={14}
              className="transition-transform group-hover:translate-x-1"
            />
          </Link>
        </div>

        {/* Products grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-10">
          {getFeaturedProducts().map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}
