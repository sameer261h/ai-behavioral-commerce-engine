// ─────────────────────────────────────────────────────────────────────────────
// Google Analytics 4 — typed gtag wrapper
//
// All functions are no-ops when:
//   • GA_ID is not set (env var missing)
//   • window is undefined (SSR)
//   • NODE_ENV is not "production"
//
// This module is framework-agnostic — import it from any client component.
// The GoogleAnalytics component (components/analytics/) handles script injection.
// ─────────────────────────────────────────────────────────────────────────────

// Extend Window so TypeScript knows gtag exists after the script loads.
declare global {
  interface Window {
    gtag: (
      command: "config" | "event" | "js",
      targetId: string | Date,
      params?: Record<string, unknown>,
    ) => void;
    dataLayer: unknown[];
  }
}

export const GA_ID = process.env.NEXT_PUBLIC_GA_ID ?? "";

function isActive(): boolean {
  return (
    process.env.NODE_ENV === "production" &&
    !!GA_ID &&
    typeof window !== "undefined" &&
    typeof window.gtag === "function"
  );
}

// ── Page view ─────────────────────────────────────────────────────────────────

/** Fire a GA4 page_view for a given URL path. Called on every route change. */
export function pageview(url: string): void {
  if (!isActive()) return;
  window.gtag("config", GA_ID, { page_path: url });
}

// ── Ecommerce events ──────────────────────────────────────────────────────────

/** GA4 view_item — fired when a visitor lands on a product detail page. */
export function productView(
  productId:   string,
  productName: string,
  category:    string,
  price:       number,
): void {
  if (!isActive()) return;
  window.gtag("event", "view_item", {
    currency: "USD",
    value:    price,
    items: [{
      item_id:       productId,
      item_name:     productName,
      item_category: category,
      price,
    }],
  });
}

/** GA4 add_to_cart — fired when a visitor clicks Add to Cart. */
export function addToCart(
  productId:   string,
  productName: string,
  category:    string,
  price:       number,
): void {
  if (!isActive()) return;
  window.gtag("event", "add_to_cart", {
    currency: "USD",
    value:    price,
    items: [{
      item_id:       productId,
      item_name:     productName,
      item_category: category,
      price,
      quantity:      1,
    }],
  });
}
