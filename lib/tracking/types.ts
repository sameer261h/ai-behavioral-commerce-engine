// ─────────────────────────────────────────────────────────────────────────────
// Tracking Types
//
// Three layers:
//   1. EVENT_NAMES — the exhaustive list of trackable actions (const object)
//   2. *Payload    — per-event data shape
//   3. EventPayloadMap — binds each event name to its payload, powering
//                        the type-safe track<N>() generic
//
// Keeping the const separate from the type lets TypeScript enforce payload
// correctness at call-sites while serialising naturally to plain JSON strings.
// ─────────────────────────────────────────────────────────────────────────────

// ── Event names ───────────────────────────────────────────────────────────────

export const EVENT_NAMES = {
  PRODUCT_VIEW:   "PRODUCT_VIEW",
  CATEGORY_VIEW:  "CATEGORY_VIEW",
  ROOM_VIEW:      "ROOM_VIEW",
  DIMENSION_VIEW: "DIMENSION_VIEW",
  ADD_TO_CART:    "ADD_TO_CART",
  SEARCH:         "SEARCH",
  FILTER_APPLY:   "FILTER_APPLY",
  BUNDLE_VIEW:    "BUNDLE_VIEW",
} as const;

// Union of every valid event-name string, derived from the const above.
// Adding a new event to EVENT_NAMES automatically widens this union.
export type EventName = (typeof EVENT_NAMES)[keyof typeof EVENT_NAMES];

// ── Per-event payloads ────────────────────────────────────────────────────────

export interface ProductViewPayload {
  productId:   string;
  productName: string;
  category:    string;
  price:       number;
}

export interface CategoryViewPayload {
  categoryId:   string;
  categoryName: string;
  slug:         string;
}

export interface RoomViewPayload {
  roomId:   string;
  roomName: string;
}

export interface DimensionViewPayload {
  productId: string;
  dimension: string; // "width" | "height" | "depth"
  value:     string;
}

export interface AddToCartPayload {
  productId:   string;
  productName: string;
  category:    string;
  price:       number;
  quantity:    number;
}

export interface SearchPayload {
  query:       string;
  resultCount?: number;
}

export interface FilterApplyPayload {
  filterKey:   string; // "category" | "material" | "price_range" …
  filterValue: string;
}

export interface BundleViewPayload {
  bundleId:   string;
  bundleName: string;
  productIds: string[];
}

// ── Payload map ───────────────────────────────────────────────────────────────
// The magic behind track<N>(name, payload):
//   track("PRODUCT_VIEW", { productName: "Sofa", ... }) ✓
//   track("PRODUCT_VIEW", { categoryName: "..." })      ✗ compile error
export interface EventPayloadMap {
  PRODUCT_VIEW:   ProductViewPayload;
  CATEGORY_VIEW:  CategoryViewPayload;
  ROOM_VIEW:      RoomViewPayload;
  DIMENSION_VIEW: DimensionViewPayload;
  ADD_TO_CART:    AddToCartPayload;
  SEARCH:         SearchPayload;
  FILTER_APPLY:   FilterApplyPayload;
  BUNDLE_VIEW:    BundleViewPayload;
}

// ── Event shapes ──────────────────────────────────────────────────────────────

export interface BaseEvent {
  id:        string; // crypto.randomUUID()
  name:      EventName;
  timestamp: number; // Date.now()
  /**
   * Identifies all events that happened in the same browser-tab session.
   * Stored in sessionStorage, so it resets on tab close but survives
   * hard-refreshes within the same tab.  Used to group a user's session
   * trajectory for intent inference.
   */
  sessionId: string;
}

// A concrete, fully-typed event — BaseEvent plus a discriminated payload.
export type TrackingEvent<N extends EventName = EventName> = BaseEvent & {
  name:    N;
  payload: EventPayloadMap[N];
};

// Discriminated union of every possible concrete event shape.
// Narrowing on `event.name` gives you the exact payload type.
export type AnyTrackingEvent = {
  [N in EventName]: TrackingEvent<N>;
}[EventName];
