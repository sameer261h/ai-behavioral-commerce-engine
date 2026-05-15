import type { AnyTrackingEvent } from "@/lib/tracking/types";
import type { IntentSignal } from "@/lib/tracking/intent";
import { inferArchetype } from "@/lib/tracking/intent";
import type { BehavioralArchetype } from "@/lib/tracking/intent";
import { normalizeEvents } from "@/lib/tracking/normalize";
import type { NormalizedSession } from "@/lib/tracking/normalize";

// ── Archetype metadata ────────────────────────────────────────────────────────
//
// Each archetype gets a distinct response frame.  These instructions radically
// change what the concierge emphasises, ensuring responses feel session-specific
// rather than templated.

const ARCHETYPE_LABEL: Record<BehavioralArchetype, string> = {
  explorer:            "Style Explorer",
  curator:             "Deliberate Curator",
  decisive_buyer:      "Decisive Buyer",
  aesthetic_minimalist:"Aesthetic Minimalist",
  luxury_collector:    "Luxury Collector",
  workspace_optimizer: "Workspace Optimizer",
  nester:              "Room Builder",
};

const ARCHETYPE_RESPONSE_FRAME: Record<BehavioralArchetype, string> = {
  explorer:
    "This visitor has not committed to a direction yet — they are in discovery mode. " +
    "Open with a style observation that reveals a through-line in what they have browsed, " +
    "even if they have not noticed it themselves. Suggest one category or piece type they " +
    "have not yet explored that would naturally follow from their pattern. Do not push them " +
    "to buy — help them see their own taste more clearly.",

  curator:
    "This visitor is narrowing toward a decision, not discovering. They are comparing " +
    "specific pieces and returning to ones that resonate. Acknowledge what they appear to " +
    "be resolving — name the specific piece or category — and affirm that direction. Offer " +
    "one complementary item that would complete the picture they are building. Be precise, " +
    "not broad.",

  decisive_buyer:
    "This visitor knows what they want. They browsed briefly and went straight to cart. " +
    "Do not over-explain or suggest alternatives to their choice. Affirm their selection " +
    "with one specific observation about why it is a good choice, then suggest exactly one " +
    "accessory or complementary piece that would anchor it in a room context.",

  aesthetic_minimalist:
    "This visitor is highly selective — few pieces, deliberate revisits, consistent style " +
    "cues. They have a strong aesthetic point of view. Match their precision in language: " +
    "be specific about materials, forms, and proportions. Do not suggest broadly. Offer one " +
    "very specific piece that fits the exact aesthetic thread running through their choices.",

  luxury_collector:
    "This visitor is shopping at the premium tier and is clearly not price-sensitive. " +
    "Do not mention value, sales, or pricing in your response. Speak to craftsmanship, " +
    "rarity, and considered design instead. Suggest a complementary piece with equal " +
    "confidence in quality. Treat them as someone with genuine taste, not someone who " +
    "needs to be convinced.",

  workspace_optimizer:
    "This visitor is focused on building or refining a functional workspace environment. " +
    "Connect the pieces they are considering to how they would work together in that " +
    "environment. Identify the likely gap in their setup (seating, surface, light, storage) " +
    "and name one specific piece that would complete the functional picture.",

  nester:
    "This visitor is thinking spatially — they are browsing pieces alongside room views, " +
    "suggesting they are furnishing or reimagining a specific space as a whole. Connect " +
    "the individual pieces to the room. Acknowledge the cohesion they are building, not " +
    "just the individual items. Suggest one piece that anchors the room further.",
};

// ── Behavioral narrative ──────────────────────────────────────────────────────
//
// A one-sentence observation about what the user is actually doing —
// more specific than intent signals, used to ground the AI's response.

function buildNarrative(
  session: NormalizedSession,
  archetype: BehavioralArchetype,
): string {
  const { products, browsingDepth, searches, roomsViewed, dominantCategory } = session;

  const cartPieces    = products.filter((p) => p.inCart);
  const revisited     = products.filter((p) => p.viewCount >= 2).sort((a, b) => b.viewCount - a.viewCount);
  const topProduct    = products[0];
  const avgPrice      = products.length > 0
    ? Math.round(products.reduce((s, p) => s + p.price, 0) / products.length)
    : 0;

  switch (archetype) {
    case "decisive_buyer": {
      const cartNames = cartPieces.map((p) => `"${p.productName}"`).join(" and ");
      return `Browsed ${products.length} piece${products.length !== 1 ? "s" : ""} and committed to cart quickly — ${cartNames}. Behavior signals a visitor who arrived with a clear need, not searching for inspiration.`;
    }

    case "luxury_collector": {
      return `Browsing exclusively at $${avgPrice.toLocaleString()}+ — all selections sit in the premium tier. Price appears to be no constraint; the choices suggest someone led by quality and form.`;
    }

    case "workspace_optimizer": {
      const wsPieces = products.filter((p) =>
        ["Office", "Lighting", "Home Office"].includes(p.category)
      );
      const names = wsPieces.slice(0, 3).map((p) => `"${p.productName}"`).join(", ");
      return `Concentrated on ${wsPieces.length} workspace piece${wsPieces.length !== 1 ? "s" : ""} — ${names}. Pattern suggests building or refining a home environment with functional intent.`;
    }

    case "nester": {
      const rooms = roomsViewed.slice(0, 2).join(" and ");
      return `Browsed ${dominantCategory ?? "home"} pieces alongside ${roomsViewed.length} room view${roomsViewed.length !== 1 ? "s" : ""}${rooms ? ` (${rooms})` : ""}. Behavior reflects whole-room thinking rather than single-item hunting.`;
    }

    case "curator": {
      const top = revisited[0];
      const compareNote = revisited.length > 1
        ? `, also revisiting "${revisited[1].productName}"`
        : "";
      return top
        ? `Returned to "${top.productName}" ${top.viewCount} times${compareNote} — narrowing toward a final choice rather than exploring broadly.`
        : `Browsing with deliberate focus — revisiting ${revisited.length} pieces within ${dominantCategory ?? "one category"}.`;
    }

    case "aesthetic_minimalist": {
      return `Browsed only ${products.length} pieces but averaged ${browsingDepth.toFixed(1)} views each — highly selective, suggesting a strong aesthetic point of view that is being validated, not discovered.`;
    }

    case "explorer": {
      const catList  = session.categoriesBrowsed.slice(0, 3).join(", ");
      const searchNote = searches.length > 0 ? ` Searched for "${searches[0]}".` : "";
      const topNote  = topProduct ? ` Most recent: "${topProduct.productName}".` : "";
      return `In discovery mode — ${products.length} pieces across ${session.categoriesBrowsed.length} categories (${catList}).${searchNote}${topNote} No commitment signal yet; open to direction.`;
    }
  }
}

// ── Uncertainty ───────────────────────────────────────────────────────────────

function computeUncertainty(
  session: NormalizedSession,
): "low" | "medium" | "high" {
  if (session.cartCount > 0 || session.browsingDepth >= 2.0) return "low";
  if (session.products.length >= 4 || session.repeatViewProducts >= 2) return "medium";
  return "high";
}

const UNCERTAINTY_LABEL = {
  low:    "clear — session has strong directionality",
  medium: "moderate — session is developing, some ambiguity remains",
  high:   "early — limited signal, treat suggestions as exploratory",
} as const;

// ── Compact behavior lines ────────────────────────────────────────────────────

function buildBehaviorLines(session: NormalizedSession): string {
  const lines: string[] = [];

  const cartItems = session.products.filter((p) => p.inCart);
  if (cartItems.length > 0) {
    lines.push(`Cart: ${cartItems.map((p) => `${p.productName} ($${p.price.toLocaleString()})`).join(", ")}`);
  }

  const viewed = session.products.filter((p) => p.viewCount > 0);
  if (viewed.length > 0) {
    const summaries = viewed.slice(0, 6).map((p) =>
      p.viewCount > 1
        ? `${p.productName} ×${p.viewCount} ($${p.price.toLocaleString()}, ${p.category})`
        : `${p.productName} ($${p.price.toLocaleString()}, ${p.category})`,
    );
    lines.push(`Viewed: ${summaries.join(" | ")}`);
  }

  if (session.searches.length > 0) {
    lines.push(`Searched: ${session.searches.map((q) => `"${q}"`).join(", ")}`);
  }
  if (session.roomsViewed.length > 0) {
    lines.push(`Rooms: ${session.roomsViewed.join(", ")}`);
  }

  lines.push(
    `Session: ${session.sessionMomentum} | depth ${session.browsingDepth.toFixed(1)} | price tier ${session.priceTier}`,
  );

  return lines.join("\n");
}

// ── buildConciergePrompt ──────────────────────────────────────────────────────

export function buildConciergePrompt(
  events: AnyTrackingEvent[],
  intents: IntentSignal[],
): string {
  const session   = normalizeEvents(events);
  const archetype = inferArchetype(session);
  const narrative = buildNarrative(session, archetype);
  const uncertainty = computeUncertainty(session);

  // Top 3 signals sorted by confidence weight
  const confidenceRank = { high: 3, medium: 2, low: 1 } as const;
  const topSignals = [...intents]
    .sort((a, b) => confidenceRank[b.confidence] - confidenceRank[a.confidence])
    .slice(0, 3);

  const signalLines = topSignals.length > 0
    ? topSignals.map((s) => `• ${s.label} (${s.confidence}): ${s.evidence}`).join("\n")
    : "• No strong signals yet — session is early";

  const behaviorLines = buildBehaviorLines(session);

  return `You are the AI shopping concierge for MAISON, a premium furniture brand.

VISITOR ARCHETYPE: ${ARCHETYPE_LABEL[archetype]}
BEHAVIORAL OBSERVATION: ${narrative}

BROWSING DATA:
${behaviorLines}

TOP INTENT SIGNALS:
${signalLines}

SIGNAL CONFIDENCE: ${UNCERTAINTY_LABEL[uncertainty]}

RESPONSE FRAME FOR THIS VISITOR TYPE:
${ARCHETYPE_RESPONSE_FRAME[archetype]}

Write a single warm paragraph (under 80 words) in second person. No bullet points. No lists.

LANGUAGE RULES — these exact phrases make responses feel generic and must NOT appear:
"curated collection", "elevate your space", "perfectly complement", "living space",
"modern aesthetic", "premium quality", "stunning", "beautiful space", "explore our",
"exceptional craftsmanship", "timeless design", "seamlessly blend".
Use specific product names and the behavioral observations above instead.`;
}
