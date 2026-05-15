import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { categories } from "@/data";
import { CategoryCard } from "@/components/category-card";

export function FeaturedCategories() {
  return (
    <section className="py-24 lg:py-32 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
          <div>
            <p className="text-amber-700 text-xs tracking-[0.25em] uppercase font-medium mb-3">
              Shop by Category
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-stone-900">
              Find Your Style
            </h2>
          </div>
          <Link
            href="/categories"
            className="inline-flex items-center gap-2 text-sm text-stone-500 hover:text-stone-900 tracking-wider uppercase transition-colors group"
          >
            All Categories
            <ArrowRight
              size={14}
              className="transition-transform group-hover:translate-x-1"
            />
          </Link>
        </div>

        {/* Category grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {categories.map((category) => (
            <CategoryCard key={category.id} category={category} />
          ))}
        </div>
      </div>
    </section>
  );
}
