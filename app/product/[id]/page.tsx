import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getProductById, getRelatedProducts, getCategoryMeta } from "@/data";
import { ProductDetail } from "@/components/product-detail";
import { ProductCard }   from "@/components/product-card";

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  const product = getProductById(id);
  if (!product) return { title: "Product — Maison" };
  return { title: `${product.name} — Maison` };
}

export default async function ProductPage({ params }: Props) {
  const { id }    = await params;
  const product   = getProductById(id);

  if (!product) notFound();

  const related  = getRelatedProducts(product, 4);
  const catMeta  = getCategoryMeta(
    product.category.toLowerCase().replace(/\s+/g, "-").replace("home-", "")
  );

  // Derive breadcrumb category slug
  const categorySlug = (() => {
    const map: Record<string, string> = {
      "Living Room": "living-room",
      "Bedroom":     "bedroom",
      "Dining":      "dining",
      "Office":      "office",
      "Lighting":    "lighting",
    };
    return map[product.category] ?? "living-room";
  })();

  return (
    <>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-4">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-[11px] text-stone-400 tracking-wider uppercase">
          <Link href="/" className="hover:text-stone-700 transition-colors">Home</Link>
          <span>/</span>
          <Link href={`/${categorySlug}`} className="hover:text-stone-700 transition-colors">
            {product.category}
          </Link>
          <span>/</span>
          <span className="text-stone-600">{product.name}</span>
        </nav>
      </div>

      {/* ── Main product section ───────────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-[55%_1fr] gap-12 lg:gap-16 items-start">

          {/* Product image */}
          <div className="relative aspect-[4/5] bg-stone-100 overflow-hidden">
            <Image
              src={product.image}
              alt={product.name}
              fill
              priority
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 55vw"
            />
          </div>

          {/* Detail panel (client — handles tracking + add-to-cart) */}
          <div className="lg:sticky lg:top-28">
            <ProductDetail product={product} />
          </div>
        </div>
      </section>

      {/* ── Related products ──────────────────────────────────────────────── */}
      {related.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 border-t border-stone-100">
          <div className="flex items-end justify-between mb-10">
            <div>
              <p className="text-amber-700 text-xs tracking-[0.25em] uppercase font-medium mb-2">
                Complete the Look
              </p>
              <h2 className="font-serif text-2xl font-semibold text-stone-900">
                You May Also Like
              </h2>
            </div>
            <Link
              href={`/${categorySlug}`}
              className="inline-flex items-center gap-1.5 text-xs text-stone-400 tracking-widest uppercase hover:text-stone-700 transition-colors"
            >
              <ArrowLeft size={10} />
              Back to {catMeta?.name ?? product.category}
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-x-5 gap-y-10">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
