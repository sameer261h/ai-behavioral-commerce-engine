"use client";

// Client component so we can attach an onClick handler to the Link.
// The parent (FeaturedCategories) stays a Server Component —
// Next.js lets server components import and render client components.

import Image from "next/image";
import Link from "next/link";
import type { Category } from "@/types";
import { useTracking } from "@/hooks/use-tracking";

interface CategoryCardProps {
  category: Category;
}

export function CategoryCard({ category }: CategoryCardProps) {
  const { track } = useTracking();

  function handleClick() {
    track("CATEGORY_VIEW", {
      categoryId: category.id,
      categoryName: category.name,
      slug: category.slug,
    });
  }

  return (
    <Link
      href={`/${category.slug}`}
      onClick={handleClick}
      className="group relative overflow-hidden aspect-[3/4] block"
    >
      <Image
        src={category.image}
        alt={category.name}
        fill
        className="object-cover transition-transform duration-700 group-hover:scale-105"
        sizes="(max-width: 640px) 50vw, 25vw"
      />
      {/* Overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />

      {/* Text */}
      <div className="absolute bottom-0 left-0 right-0 p-5">
        <h3 className="font-serif text-white text-xl font-medium mb-1">
          {category.name}
        </h3>
        <p className="text-white/60 text-xs tracking-widest uppercase">
          {category.productCount} pieces
        </p>
      </div>
    </Link>
  );
}
