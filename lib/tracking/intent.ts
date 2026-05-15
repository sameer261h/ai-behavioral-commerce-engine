// ─────────────────────────────────────────────────────────────────────────────
// Intent Inference + Behavioral Archetypes
//
// Derives qualitative shopping signals AND a behavioral archetype from a
// NormalizedSession.  The archetype and narrative are consumed by prompt.ts
// to produce varied, psychologically-aware concierge responses.
//
// Signal scoring (via weightedScore in normalize.ts):
//   • First view of a product        → 1.0 pt
//   • Each repeat view               → +0.2 pt  (diminishing returns)
//   • In-cart bonus per product      → +2.0 pt  (strong purchase signal)
//
// Archetype priority order (first match wins):
//   decisive_buyer       → cart + minimal pre-browse (< 4 products)
//   luxury_collector     → premium tier exclusively
//   workspace_optimizer  → office/lighting dominant
//   nester               → multi-room + home-category focus
//   curator              → repeat views + low category diversity
//   aesthetic_minimalist → selective + high revisit depth + modern cues
//   explorer             → wide cross-category browsing (default)
// ─────────────────────────────────────────────────────────────────────────────

import type { AnyTrackingEvent } from "./types";
import { normalizeEvents, weightedScore } from "./normalize";
import type { NormalizedSession } from "./normalize";

// ── Types ─────────────────────────────────────────────────────────────────────

export interface IntentSignal {
  id:         string;
  label:      string;
  evidence:   string;
  confidence: "low" | "medium" | "high";
}

export type BehavioralArchetype =
  | "explorer"           // wide, uncommitted cross-category browsing
  | "curator"            // deliberate comparison within one area
  | "decisive_buyer"     // minimal browse, quick cart commitment
  | "aesthetic_minimalist" // selective, style-consistent, high revisit rate
  | "luxury_collector"   // premium tier exclusively, deliberate pace
  | "workspace_optimizer"  // office/lighting functional focus
  | "nester";            // multi-room, whole-home spatial thinking

// ── Constants ─────────────────────────────────────────────────────────────────

const MIN_SCORE = 2;
const PREMIUM_THRESHOLD = 1_500;

// Keywords in product names that signal a modern / Scandinavian / minimal aesthetic
const MODERN_KEYWORDS = [
  "nordic", "platform", "arc", "wishbone", "minimal", "velvet",
  "linen", "travertine", "alabaster", "rattan", "boucle",
];
const MODERN_CATEGORIES    = ["lighting", "office", "home office"];
const WORKSPACE_CATEGORIES = ["Office", "Lighting", "Home Office"];

// ── Helpers ───────────────────────────────────────────────────────────────────

function confidenceFromScore(
  score: number,
  thresholds: [medium: number, high: number] = [3, 5],
): IntentSignal["confidence"] {
  if (score >= thresholds[1]) return "high";
  if (score >= thresholds[0]) return "medium";
  return "low";
}

function nameList(
  products: NormalizedSession["products"],
  max = 3,
): string {
  return products
    .slice(0, max)
    .map((p) => `"${p.productName}"`)
    .join(", ");
}

// ── inferArchetype ────────────────────────────────────────────────────────────

/**
 * Derives a behavioral archetype from a NormalizedSession.
 * Returns a single label that describes the dominant shopping pattern.
 * Evaluated in priority order — first match wins.
 */
export function inferArchetype(session: NormalizedSession): BehavioralArchetype {
  const {
    products, cartCount, repeatViewProducts, browsingDepth,
    diversityScore, priceTier, dominantCategory, roomsViewed,
  } = session;

  // ── Decisive buyer: carted quickly with little pre-browse ────────────────
  if (cartCount > 0 && products.length <= 3) return "decisive_buyer";

  // ── Luxury collector: premium tier across multiple products ──────────────
  if (priceTier === "premium" && products.length >= 2) return "luxury_collector";

  // ── Workspace optimizer: office / lighting is the primary focus ──────────
  if (
    dominantCategory !== null &&
    WORKSPACE_CATEGORIES.includes(dominantCategory) &&
    products.length >= 2
  ) return "workspace_optimizer";

  // ── Nester: browsing multiple rooms + home-category focus ────────────────
  if (
    roomsViewed.length >= 2 &&
    dominantCategory !== null &&
    ["Living Room", "Bedroom"].includes(dominantCategory)
  ) return "nester";

  // ── Curator: revisiting products within a focused category ───────────────
  if (repeatViewProducts >= 2 && diversityScore <= 0.5) return "curator";

  // ── Aesthetic minimalist: selective, high revisit depth, modern cues ─────
  const modernCount = products.filter((p) => {
    const n = p.productName.toLowerCase();
    return MODERN_KEYWORDS.some((kw) => n.includes(kw));
  }).length;

  if (
    products.length >= 2 &&
    browsingDepth >= 1.5 &&
    diversityScore <= 0.4 &&
    cartCount === 0 &&
    modernCount >= Math.floor(products.length * 0.5)
  ) return "aesthetic_minimalist";

  // ── Explorer: wide browsing, no strong commitment ────────────────────────
  return "explorer";
}

// ── inferIntent ───────────────────────────────────────────────────────────────

/**
 * Derives intent signals from a slice of tracking events.
 * Returns up to ~9 signals with specific, named evidence rather than
 * generic category labels.
 */
export function inferIntent(events: AnyTrackingEvent[]): IntentSignal[] {
  if (events.length === 0) return [];

  const session = normalizeEvents(events);
  const signals: IntentSignal[] = [];

  const { products, searches } = session;

  // ── 1. Living-room redesign ───────────────────────────────────────────────
  const livingProducts = products.filter((p) =>
    p.category.toLowerCase().includes("living"),
  );
  const livingRoomPts    = session.roomsViewed.filter((r) =>
    r.toLowerCase().includes("living"),
  ).length;
  const livingCategoryPts = session.categoriesBrowsed.filter((c) =>
    c.toLowerCase().includes("living"),
  ).length * 0.5;
  const livingScore = weightedScore(livingProducts) + livingRoomPts + livingCategoryPts;

  if (livingScore >= MIN_SCORE) {
    const cartCount = livingProducts.filter((p) => p.inCart).length;
    const evidence  = cartCount > 0
      ? `browsed ${nameList(livingProducts)} — ${cartCount} in cart`
      : `browsed ${nameList(livingProducts)}`;
    signals.push({
      id:         "living-room-redesign",
      label:      "Living room redesign",
      evidence,
      confidence: confidenceFromScore(livingScore),
    });
  }

  // ── 2. Bedroom refresh ───────────────────────────────────────────────────
  const bedroomProducts = products.filter((p) =>
    p.category.toLowerCase().includes("bedroom"),
  );
  const bedroomScore = weightedScore(bedroomProducts);

  if (bedroomScore >= MIN_SCORE) {
    signals.push({
      id:         "bedroom-refresh",
      label:      "Bedroom refresh",
      evidence:   `browsed ${nameList(bedroomProducts)}`,
      confidence: confidenceFromScore(bedroomScore),
    });
  }

  // ── 3. Dining setup ──────────────────────────────────────────────────────
  const diningProducts = products.filter((p) =>
    p.category.toLowerCase().includes("dining"),
  );
  const diningScore = weightedScore(diningProducts);

  if (diningScore >= MIN_SCORE) {
    signals.push({
      id:         "dining-setup",
      label:      "Dining room setup",
      evidence:   `browsed ${nameList(diningProducts)}`,
      confidence: confidenceFromScore(diningScore),
    });
  }

  // ── 4. Workspace setup ───────────────────────────────────────────────────
  const workspaceProducts = products.filter((p) =>
    WORKSPACE_CATEGORIES.includes(p.category),
  );
  const workspaceCatPts = session.categoriesBrowsed.filter((c) =>
    ["office", "lighting", "home office"].includes(c.toLowerCase()),
  ).length * 0.5;
  const workspaceScore = weightedScore(workspaceProducts) + workspaceCatPts;

  if (workspaceScore >= MIN_SCORE) {
    signals.push({
      id:         "workspace-setup",
      label:      "Workspace setup",
      evidence:   `browsed ${nameList(workspaceProducts)}`,
      confidence: confidenceFromScore(workspaceScore),
    });
  }

  // ── 5. Comparison shopping ───────────────────────────────────────────────
  // 2+ products revisited in the same category signals deliberate comparison.
  const revisitedProducts = products.filter((p) => p.viewCount >= 2);
  if (revisitedProducts.length >= 2) {
    const topTwo   = revisitedProducts.slice(0, 2);
    const catMatch = topTwo[0].category === topTwo[1].category;
    const evidence = catMatch
      ? `comparing ${nameList(topTwo, 2)} in ${topTwo[0].category}`
      : `returned to ${nameList(topTwo, 2)} multiple times`;
    signals.push({
      id:         "comparison-shopping",
      label:      "Comparing pieces",
      evidence,
      confidence: confidenceFromScore(revisitedProducts.length, [2, 4]),
    });
  }

  // ── 6. Statement piece pursuit ───────────────────────────────────────────
  // A single product viewed 3+ times signals a visitor zeroing in.
  const obsessedProduct = products.find((p) => p.viewCount >= 3);
  if (obsessedProduct) {
    signals.push({
      id:         "statement-piece-pursuit",
      label:      "Zeroing in on a piece",
      evidence:   `returned to "${obsessedProduct.productName}" ${obsessedProduct.viewCount} times`,
      confidence: obsessedProduct.viewCount >= 4 ? "high" : "medium",
    });
  }

  // ── 7. Premium sensitivity ───────────────────────────────────────────────
  const premiumProducts = products.filter((p) => p.price >= PREMIUM_THRESHOLD);
  const premiumScore    = weightedScore(premiumProducts);

  if (premiumScore >= MIN_SCORE) {
    const cartCount   = premiumProducts.filter((p) => p.inCart).length;
    const avgPrice    = Math.round(
      premiumProducts.reduce((s, p) => s + p.price, 0) / premiumProducts.length,
    );
    const evidence    = cartCount > 0
      ? `browsed ${nameList(premiumProducts)} (avg $${avgPrice.toLocaleString()}) — ${cartCount} in cart`
      : `browsed ${nameList(premiumProducts)} (avg $${avgPrice.toLocaleString()})`;
    signals.push({
      id:         "high-purchase-intent",
      label:      "Premium tier interest",
      evidence,
      confidence: confidenceFromScore(premiumScore, [3, 5]),
    });
  }

  // ── 8. Cohesive aesthetic ────────────────────────────────────────────────
  // Low diversity + consistent modern keywords signals a clear aesthetic POV.
  const modernProducts = products.filter((p) => {
    const n = p.productName.toLowerCase();
    return MODERN_KEYWORDS.some((kw) => n.includes(kw));
  });
  const modernCategoryPts = session.categoriesBrowsed.filter((c) =>
    MODERN_CATEGORIES.includes(c.toLowerCase()),
  ).length * 0.5;
  const modernScore = weightedScore(modernProducts) + modernCategoryPts;

  if (modernScore >= MIN_SCORE) {
    const styleMatch  = modernProducts.length >= 2
      ? `"${modernProducts[0].productName}" and "${modernProducts[1].productName}" share a minimal/Nordic thread`
      : `"${modernProducts[0]?.productName}" reflects a minimal aesthetic`;
    signals.push({
      id:         "modern-style-preference",
      label:      "Minimal / Nordic aesthetic",
      evidence:   styleMatch,
      confidence: confidenceFromScore(modernScore),
    });
  }

  // ── 9. Search intent ─────────────────────────────────────────────────────
  // Explicit searches are high-intent signals.
  if (searches.length > 0) {
    signals.push({
      id:         "explicit-search-intent",
      label:      "Explicit search intent",
      evidence:   `searched for ${searches.map((q) => `"${q}"`).join(", ")}`,
      confidence: searches.length >= 2 ? "medium" : "low",
    });
  }

  // ── 10. Exploratory browsing ─────────────────────────────────────────────
  if (
    session.diversityScore >= 0.5 &&
    session.cartCount === 0 &&
    products.length >= 4
  ) {
    signals.push({
      id:         "exploratory-browsing",
      label:      "Exploring broadly",
      evidence:   `${session.categoriesBrowsed.length} categories, ${products.length} pieces — no cart commitment yet`,
      confidence: "low",
    });
  }

  return signals;
}
