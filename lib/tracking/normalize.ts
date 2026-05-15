// ─────────────────────────────────────────────────────────────────────────────
// Behavioral Normalization
//
// Converts a raw event stream into a clean, deduplicated session snapshot that
// intent inference and the AI prompt can reason about without overfitting to
// repeated interactions with the same product.
//
// Key transforms applied:
//   • Multiple PRODUCT_VIEW events for the same product → one ProductSummary
//     with a viewCount (repeat views carry diminishing weight in scoring)
//   • ADD_TO_CART signals are surfaced separately and carry a 2-point bonus
//   • Diversity score reflects how varied the session is across categories
//   • Focus level classifies session character (exploratory → focused → intent)
//   • Six behavioral dimensions give intent.ts and prompt.ts richer signal
//
// Behavioral dimensions (new):
//   repeatViewProducts  — how many products were looked at more than once
//   browsingDepth       — avg views per product (1.0 = all first-time, higher = revisits)
//   cartCommitmentRatio — cartCount / products.length (purchase commitment, 0–1)
//   dominantCategory    — the category with the most distinct products
//   priceTier           — budget / mid-range / premium / mixed
//   sessionMomentum     — warming / active / committed
// ─────────────────────────────────────────────────────────────────────────────

import type { AnyTrackingEvent } from "./types";

// ── Types ─────────────────────────────────────────────────────────────────────

export interface ProductSummary {
  productId:   string;
  productName: string;
  category:    string;
  price:       number;
  viewCount:   number;  // how many times this product was viewed
  inCart:      boolean;
  lastSeenAt:  number;  // timestamp of most recent interaction
}

export interface NormalizedSession {
  /** Unique products interacted with, sorted newest-first. */
  products:          ProductSummary[];
  /** Unique category names visited. */
  categoriesBrowsed: string[];
  /** Unique room names visited. */
  roomsViewed:       string[];
  /** Unique search queries. */
  searches:          string[];
  /** Number of distinct products added to cart. */
  cartCount:         number;
  /**
   * 0–1: how varied the session is across categories.
   * 0 = single category, 1 = 3+ different categories.
   */
  diversityScore:    number;
  /**
   * Qualitative character of the session:
   *   exploratory — wide browsing, no cart, low repeat
   *   focused     — narrow category, some repeat views
   *   intent      — cart actions present
   */
  focusLevel:        "exploratory" | "focused" | "intent";

  // ── Behavioral dimensions ─────────────────────────────────────────────────
  /** Number of products viewed more than once (comparison / revisit signal). */
  repeatViewProducts:  number;
  /**
   * Average number of views per uniquely-viewed product.
   * 1.0 = all products seen exactly once; higher = deliberate revisits.
   */
  browsingDepth:       number;
  /**
   * cart items / browsed products.
   * 0 = pure browsing; 1 = every browsed item went to cart.
   */
  cartCommitmentRatio: number;
  /** Category with the most distinct products, or null if no products. */
  dominantCategory:    string | null;
  /** Price sensitivity implied by the browsed items. */
  priceTier:           "budget" | "mid-range" | "premium" | "mixed";
  /**
   * Session progression:
   *   warming   — just getting started (< 3 products, no cart)
   *   active    — meaningful browse underway (3+ products, no cart)
   *   committed — cart action taken
   */
  sessionMomentum:     "warming" | "active" | "committed";
}

// ── Scoring ───────────────────────────────────────────────────────────────────

/**
 * Computes a quality-weighted score for a set of products.
 *
 * Scoring model:
 *   First view of a product        →  1.0 pt
 *   Each additional view (repeat)  → +0.2 pt  (strong diminishing returns)
 *   In-cart bonus                  → +2.0 pt  (strong purchase signal)
 */
export function weightedScore(products: ProductSummary[]): number {
  return products.reduce((sum, p) => {
    const viewPts   = 1 + Math.max(0, p.viewCount - 1) * 0.2;
    const cartBonus = p.inCart ? 2.0 : 0;
    return sum + viewPts + cartBonus;
  }, 0);
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function computePriceTier(
  products: ProductSummary[],
): NormalizedSession["priceTier"] {
  if (products.length === 0) return "mid-range";

  const prices = products.map((p) => p.price);
  const avg    = prices.reduce((s, p) => s + p, 0) / prices.length;
  const spread = Math.max(...prices) - Math.min(...prices);

  // A session spanning budget to premium suggests the visitor is price-agnostic
  // or comparison-shopping across tiers — treat as "mixed".
  if (products.length >= 3 && spread > 1_200) return "mixed";
  if (avg >= 1_500) return "premium";
  if (avg < 600)    return "budget";
  return "mid-range";
}

function computeDominantCategory(products: ProductSummary[]): string | null {
  if (products.length === 0) return null;
  const counts = new Map<string, number>();
  for (const p of products) {
    counts.set(p.category, (counts.get(p.category) ?? 0) + 1);
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1])[0][0];
}

// ── normalizeEvents ───────────────────────────────────────────────────────────

/**
 * Transforms a raw event array into a NormalizedSession.
 *
 * Safe to call with an empty array (returns an empty session).
 * Does not mutate the input.
 */
export function normalizeEvents(events: AnyTrackingEvent[]): NormalizedSession {
  const productMap = new Map<string, ProductSummary>();
  const categories = new Set<string>();
  const rooms      = new Set<string>();
  const searches   = new Set<string>();

  for (const e of events) {
    switch (e.name) {

      case "PRODUCT_VIEW": {
        const existing = productMap.get(e.payload.productId);
        if (existing) {
          existing.viewCount++;
          existing.lastSeenAt = Math.max(existing.lastSeenAt, e.timestamp);
        } else {
          productMap.set(e.payload.productId, {
            productId:   e.payload.productId,
            productName: e.payload.productName,
            category:    e.payload.category,
            price:       e.payload.price,
            viewCount:   1,
            inCart:      false,
            lastSeenAt:  e.timestamp,
          });
        }
        categories.add(e.payload.category);
        break;
      }

      case "ADD_TO_CART": {
        const existing = productMap.get(e.payload.productId);
        if (existing) {
          existing.inCart     = true;
          existing.lastSeenAt = Math.max(existing.lastSeenAt, e.timestamp);
        } else {
          productMap.set(e.payload.productId, {
            productId:   e.payload.productId,
            productName: e.payload.productName,
            category:    e.payload.category,
            price:       e.payload.price,
            viewCount:   0,
            inCart:      true,
            lastSeenAt:  e.timestamp,
          });
        }
        categories.add(e.payload.category);
        break;
      }

      case "CATEGORY_VIEW":
        categories.add(e.payload.categoryName);
        break;

      case "ROOM_VIEW":
        rooms.add(e.payload.roomName);
        break;

      case "SEARCH":
        searches.add(e.payload.query);
        break;

      case "FILTER_APPLY":
      case "DIMENSION_VIEW":
      case "BUNDLE_VIEW":
        break;
    }
  }

  // Sort products newest-first
  const products = Array.from(productMap.values()).sort(
    (a, b) => b.lastSeenAt - a.lastSeenAt,
  );

  const cartCount        = products.filter((p) => p.inCart).length;
  const uniqueCategories = categories.size;

  // Diversity: 0 at 1 category, 1.0 at 3+ categories
  const diversityScore = Math.min((uniqueCategories - 1) / 2, 1.0);

  let focusLevel: NormalizedSession["focusLevel"];
  if (cartCount > 0) {
    focusLevel = "intent";
  } else if (uniqueCategories <= 2 && products.length >= 2) {
    focusLevel = "focused";
  } else {
    focusLevel = "exploratory";
  }

  // ── Behavioral dimensions ─────────────────────────────────────────────────

  const repeatViewProducts = products.filter((p) => p.viewCount > 1).length;

  // browsingDepth: avg views among products that were actually viewed (viewCount > 0)
  const viewedProducts = products.filter((p) => p.viewCount > 0);
  const totalViews     = viewedProducts.reduce((s, p) => s + p.viewCount, 0);
  const browsingDepth  = viewedProducts.length > 0 ? totalViews / viewedProducts.length : 1.0;

  const cartCommitmentRatio = products.length > 0 ? cartCount / products.length : 0;
  const dominantCategory    = computeDominantCategory(products);
  const priceTier           = computePriceTier(products);

  const sessionMomentum: NormalizedSession["sessionMomentum"] =
    cartCount > 0       ? "committed" :
    products.length >= 3 ? "active"   :
                           "warming";

  return {
    products,
    categoriesBrowsed: [...categories],
    roomsViewed:       [...rooms],
    searches:          [...searches],
    cartCount,
    diversityScore,
    focusLevel,
    repeatViewProducts,
    browsingDepth,
    cartCommitmentRatio,
    dominantCategory,
    priceTier,
    sessionMomentum,
  };
}
