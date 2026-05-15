import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getCategoryMeta, getProductsByCategory } from "@/data";
import { ProductCard } from "@/components/product-card";
import { PageTracker } from "@/components/page-tracker";

interface Props {
  params: Promise<{ category: string }>;
}

export async function generateMetadata({ params }: Props) {
  const { category } = await params;
  const meta = getCategoryMeta(category);
  if (!meta) return { title: "Category — Maison" };
  return { title: `${meta.name} — Maison` };
}

export default async function CategoryPage({ params }: Props) {
  const { category: slug } = await params;
  const meta     = getCategoryMeta(slug);
  const products = getProductsByCategory(slug);

  if (!meta) notFound();

  return (
    <>
      {/* Fire CATEGORY_VIEW on mount */}
      <PageTracker
        name="CATEGORY_VIEW"
        payload={{ categoryId: slug, categoryName: meta.name, slug }}
      />

      {/* ── Category hero ──────────────────────────────────────────────────── */}
      <section className="relative h-[42vh] min-h-[260px] flex items-end">
        <Image
          src={meta.heroImage}
          alt={meta.name}
          fill
          priority
          className="object-cover"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-black/10" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full pb-10">
          {/* Breadcrumb */}
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-white/60 text-xs tracking-widest uppercase mb-5 hover:text-white/90 transition-colors"
          >
            <ArrowLeft size={11} />
            Home
          </Link>

          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-white mb-2">
            {meta.name}
          </h1>
          <p className="text-white/70 text-sm max-w-lg leading-relaxed">
            {meta.description}
          </p>
        </div>
      </section>

      {/* ── Product grid ───────────────────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Count bar */}
        <div className="flex items-center justify-between mb-10">
          <p className="text-xs text-stone-400 tracking-widest uppercase">
            {products.length} {products.length === 1 ? "piece" : "pieces"}
          </p>
        </div>

        {products.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-5 gap-y-12">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="py-24 text-center">
            <p className="text-stone-400 text-sm">No products in this category yet.</p>
          </div>
        )}
      </section>
    </>
  );
}
