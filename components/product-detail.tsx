"use client";

import { useEffect, useState } from "react";
import { ShoppingBag, Star, Check } from "lucide-react";
import { useTracking } from "@/hooks/use-tracking";
import * as gtag from "@/lib/analytics/gtag";
import type { Product } from "@/types";

interface Props {
  product: Product;
}

export function ProductDetail({ product }: Props) {
  const { track } = useTracking();
  const [added, setAdded] = useState(false);

  // Fire PRODUCT_VIEW once on mount (intent engine + GA4 view_item)
  useEffect(() => {
    track("PRODUCT_VIEW", {
      productId:   product.id,
      productName: product.name,
      category:    product.category,
      price:       product.price,
    });
    gtag.productView(product.id, product.name, product.category, product.price);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleAddToCart() {
    track("ADD_TO_CART", {
      productId:   product.id,
      productName: product.name,
      category:    product.category,
      price:       product.price,
      quantity:    1,
    });
    gtag.addToCart(product.id, product.name, product.category, product.price);
    setAdded(true);
    setTimeout(() => setAdded(false), 2_500);
  }

  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : null;

  return (
    <div className="flex flex-col gap-6">
      {/* Category + badge row */}
      <div className="flex items-center gap-3">
        <p className="text-[10px] tracking-[0.25em] text-stone-400 uppercase">
          {product.category}
        </p>
        {product.badge && (
          <span className={`text-[9px] font-bold tracking-widest uppercase px-2 py-0.5 ${
            product.badge === "sale"       ? "bg-red-600 text-white" :
            product.badge === "new"        ? "bg-stone-900 text-white" :
            "bg-amber-700 text-white"
          }`}>
            {product.badge === "sale" && discount ? `Sale −${discount}%` : product.badge}
          </span>
        )}
      </div>

      {/* Name */}
      <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-stone-900 leading-tight">
        {product.name}
      </h1>

      {/* Rating */}
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-0.5">
          {Array.from({ length: 5 }).map((_, i) => (
            <Star
              key={i}
              size={13}
              className={i < Math.round(product.rating)
                ? "fill-amber-400 text-amber-400"
                : "text-stone-200 fill-stone-200"}
            />
          ))}
        </div>
        <span className="text-sm text-stone-500">
          {product.rating} ({product.reviewCount} reviews)
        </span>
      </div>

      {/* Price */}
      <div className="flex items-baseline gap-3">
        <span className="text-2xl font-semibold text-stone-900">
          ${product.price.toLocaleString()}
        </span>
        {product.originalPrice && (
          <span className="text-lg text-stone-400 line-through">
            ${product.originalPrice.toLocaleString()}
          </span>
        )}
      </div>

      {/* Divider */}
      <div className="w-12 h-px bg-stone-200" />

      {/* Description */}
      <p className="text-stone-600 leading-relaxed text-[15px]">
        {product.description}
      </p>

      {/* Tags */}
      {product.tags.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {product.tags.map((tag) => (
            <span
              key={tag}
              className="text-[10px] tracking-widest uppercase px-2.5 py-1 bg-stone-100 text-stone-500 rounded-sm"
            >
              {tag}
            </span>
          ))}
        </div>
      )}

      {/* Add to Cart */}
      <button
        onClick={handleAddToCart}
        className={`mt-2 flex items-center justify-center gap-2.5 w-full py-4 text-sm font-medium tracking-wider uppercase transition-all duration-200 ${
          added
            ? "bg-emerald-700 text-white"
            : "bg-stone-900 text-white hover:bg-amber-700"
        }`}
      >
        {added ? (
          <>
            <Check size={15} />
            Added to Cart
          </>
        ) : (
          <>
            <ShoppingBag size={15} />
            Add to Cart
          </>
        )}
      </button>

      {/* Shipping note */}
      <p className="text-[11px] text-stone-400 text-center tracking-wide">
        Free shipping on orders over $500 · 30-day returns
      </p>
    </div>
  );
}
