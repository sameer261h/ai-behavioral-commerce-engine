// ─────────────────────────────────────────────────────────────────────────────
// Public API — always import from "@/lib/tracking", never from sub-modules.
//
// Components:
//   import { track, EVENT_NAMES }       from "@/lib/tracking";
//   import { useTracking }              from "@/hooks/use-tracking";
//   import { useTrackingHistory }       from "@/hooks/use-tracking-history";
//
// Analytics / intent:
//   import { inferIntent }              from "@/lib/tracking";
//   import { readEvents, getRecentEvents } from "@/lib/tracking";
// ─────────────────────────────────────────────────────────────────────────────

// ── Core tracker ──────────────────────────────────────────────────────────────
export { track } from "./tracker";

// ── Storage helpers ───────────────────────────────────────────────────────────
export { readEvents, getRecentEvents, clearEvents } from "./store";

// ── Deduplication ─────────────────────────────────────────────────────────────
export { clearDedup } from "./dedup";

// ── Normalization ─────────────────────────────────────────────────────────────
export { normalizeEvents, weightedScore } from "./normalize";
export type { NormalizedSession, ProductSummary } from "./normalize";

// ── Intent inference + archetypes ────────────────────────────────────────────
export { inferIntent, inferArchetype } from "./intent";
export type { BehavioralArchetype } from "./intent";

// ── Constants ─────────────────────────────────────────────────────────────────
export { EVENT_NAMES } from "./types";

// ── Types ─────────────────────────────────────────────────────────────────────
export type {
  EventName,
  AnyTrackingEvent,
  TrackingEvent,
  EventPayloadMap,
  ProductViewPayload,
  CategoryViewPayload,
  RoomViewPayload,
  DimensionViewPayload,
  AddToCartPayload,
  SearchPayload,
  FilterApplyPayload,
  BundleViewPayload,
} from "./types";

export type { IntentSignal } from "./intent";
