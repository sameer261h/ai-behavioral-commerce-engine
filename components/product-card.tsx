"use client";

// "use client" is needed because this component has two interactive behaviors:
//   1. onClick on the card link  → fires PRODUCT_VIEW
//   2. onClick on "Add to Cart"  → fires ADD_TO_CART
// The parent TrendingProducts can stay a Server Component — Next.js allows
// server components to render client components without any special setup.

import Image from "next/image";
import Link from "next/link";
import { ShoppingBag, Star } from "lucide-react";
import type { Product } from "@/types";
import { useTracking } from "@/hooks/use-tracking";

const badgeStyles: Record<string, string> = {
  new: "bg-stone-900 text-white",
  sale: "bg-red-600 text-white",
  bestseller: "bg-amber-700 text-white",
};

const badgeLabels: Record<string, string> = {
  new: "New",
  sale: "Sale",
  bestseller: "Best Seller",
};

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { track } = useTracking();

  const discount = product.originalPrice
    ? Math.round(
        ((product.originalPrice - product.price) / product.originalPrice) * 100
      )
    : null;

  function handleProductClick() {
    // Fires when the user navigates to the product detail page.
    // On a real site this would fire on the product page itself;
    // here it fires on card click since there is no detail page yet.
    track("PRODUCT_VIEW", {
      productId: product.id,
      productName: product.name,
      category: product.category,
      price: product.price,
    });
  }

  function handleAddToCart(e: React.MouseEvent) {
    // Stop the click from also triggering the parent Link navigation
    e.preventDefault();
    e.stopPropagation();

    track("ADD_TO_CART", {
      productId: product.id,
      productName: product.name,
      category: product.category,
      price: product.price,
      quantity: 1,
    });
  }

  return (
    <div className="group flex flex-col">
      {/* Image container */}
      <Link
        href={`/product/${product.id}`}
        onClick={handleProductClick}
        className="relative block overflow-hidden aspect-[4/5] bg-stone-100"
      >
        <Image
          src={product.image}
          alt={product.name}
          fill
          className="object-cover transition-transform duration-700 group-hover:scale-105"
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
        />

        {/* Badge */}
        {product.badge && (
          <div className="absolute top-3 left-3">
            <span
              className={`text-[10px] font-medium tracking-widest uppercase px-2.5 py-1 ${badgeStyles[product.badge]}`}
            >
              {badgeLabels[product.badge]}
              {product.badge === "sale" && discount ? ` −${discount}%` : ""}
            </span>
          </div>
        )}

        {/* Quick-add overlay — slides up on hover */}
        <div className="absolute inset-x-0 bottom-0 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
          <button
            onClick={handleAddToCart}
            className="w-full flex items-center justify-center gap-2 bg-stone-900 hover:bg-stone-700 text-white text-xs tracking-widest uppercase py-4 transition-colors"
          >
            <ShoppingBag size={14} />
            Add to Cart
          </button>
        </div>
      </Link>

      {/* Info */}
      <div className="pt-4 flex flex-col gap-1.5">
        <p className="text-[10px] text-stone-400 tracking-widest uppercase">
          {product.category}
        </p>
        <Link
          href={`/product/${product.id}`}
          onClick={handleProductClick}
          className="font-medium text-stone-900 hover:text-amber-700 transition-colors leading-snug"
        >
          {product.name}
        </Link>

        {/* Rating */}
        <div className="flex items-center gap-1.5">
          <div className="flex items-center gap-0.5">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                size={11}
                className={
                  i < Math.round(product.rating)
                    ? "fill-amber-400 text-amber-400"
                    : "text-stone-200 fill-stone-200"
                }
              />
            ))}
          </div>
          <span className="text-xs text-stone-400">({product.reviewCount})</span>
        </div>

        {/* Price */}
        <div className="flex items-baseline gap-2 mt-1">
          <span className="text-stone-900 font-semibold">
            ${product.price.toLocaleString()}
          </span>
          {product.originalPrice && (
            <span className="text-stone-400 text-sm line-through">
              ${product.originalPrice.toLocaleString()}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
