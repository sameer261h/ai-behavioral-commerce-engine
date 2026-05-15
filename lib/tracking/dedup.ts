// ─────────────────────────────────────────────────────────────────────────────
// Event Deduplication
//
// Prevents high-frequency events from being recorded multiple times within
// a short time window.  Two common sources of duplicate fires:
//
//   1. ProductCard onClick  fires PRODUCT_VIEW, then
//      ProductDetail mount  fires PRODUCT_VIEW again (~500 ms later).
//
//   2. React StrictMode (dev only) double-invokes effects, causing a second
//      PRODUCT_VIEW to fire within milliseconds of the first.
//
// The dedup map is module-level (lives for the browser session) so it resets
// on hard-refresh but survives React re-renders and route navigations.
// ─────────────────────────────────────────────────────────────────────────────

import type { EventName } from "./types";

/** How long (ms) to suppress repeated events with the same dedup key. */
const WINDOWS: Partial<Record<EventName, number>> = {
  PRODUCT_VIEW:  30_000, // 30 s — covers card-click → page-mount round-trip
  CATEGORY_VIEW: 60_000, // 60 s — one category impression per minute
};

// Map: "EVENT_NAME:dedupKey" → timestamp of last accepted event
const lastAccepted = new Map<string, number>();

/**
 * Returns true if this event should be suppressed.
 *
 * Side-effect: when NOT suppressed, records the current timestamp so the next
 * identical event within the window will be suppressed.
 *
 * @param name     - The event name (used to look up the window)
 * @param dedupKey - A stable identifier for this specific event instance
 *                   (e.g. productId for PRODUCT_VIEW)
 */
export function isDuplicate(name: EventName, dedupKey: string): boolean {
  const window = WINDOWS[name];
  if (window === undefined) return false;

  const key  = `${name}:${dedupKey}`;
  const last = lastAccepted.get(key);
  const now  = Date.now();

  if (last !== undefined && now - last < window) return true;

  lastAccepted.set(key, now);
  return false;
}

/**
 * Clears all dedup state.
 * Call this alongside clearEvents() so a manual "clear" resets everything.
 */
export function clearDedup(): void {
  lastAccepted.clear();
}
