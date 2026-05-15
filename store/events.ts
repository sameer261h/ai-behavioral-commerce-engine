// ─────────────────────────────────────────────────────────────────────────────
// In-Memory Event Emitter
//
// Event flow:
//   track()  →  writeEvent()  (localStorage — durable across refreshes)
//            →  emit()        (this module  — instant, in-memory only)
//
// Why two layers?
//   localStorage requires polling or page-reload to observe new events.
//   This emitter lets any hook receive events synchronously in the same tick.
//
// Future intent inference:
//   Subscribe here and maintain a rolling window — no polling, no re-reads.
//
// No React, no Next.js — this module is framework-agnostic.
// ─────────────────────────────────────────────────────────────────────────────

import type { AnyTrackingEvent } from "@/lib/tracking/types";

type EventListener = (event: AnyTrackingEvent) => void;
type VoidListener  = () => void;

// ── Singletons ────────────────────────────────────────────────────────────────
// Backed by globalThis so the SAME Set is used regardless of how many times
// this module is evaluated. Next.js App Router splits the client bundle into
// per-route chunks; without globalThis, store/events.ts can land in two chunks
// that both get loaded, creating separate listeners Sets. subscribe() would add
// to one Set while emit() iterates another — subscriber never fires.

type GlobalStore = {
  __maisonListeners?:      Set<EventListener>;
  __maisonClearListeners?: Set<VoidListener>;
  __maisonBuffer?:         AnyTrackingEvent[];
};

const g = globalThis as typeof globalThis & GlobalStore;

const listeners      = (g.__maisonListeners      ??= new Set<EventListener>());
const clearListeners = (g.__maisonClearListeners ??= new Set<VoidListener>());
const buffer         = (g.__maisonBuffer         ??= [] as AnyTrackingEvent[]);

/** Maximum number of events kept in the in-memory buffer. */
const MAX_BUFFER = 100;

// ── Emit ──────────────────────────────────────────────────────────────────────

/**
 * Appends an event to the rolling buffer (capped at MAX_BUFFER) and notifies
 * all active subscribers.  Called by tracker.ts — not by components directly.
 */
export function emit(event: AnyTrackingEvent): void {
  // Trim oldest when at capacity to maintain a bounded sliding window
  if (buffer.length >= MAX_BUFFER) buffer.shift();
  buffer.push(event);
  listeners.forEach((fn) => fn(event));
}

// ── Subscribe to events ───────────────────────────────────────────────────────

/**
 * Subscribes to every future event.  Returns a cleanup / unsubscribe function.
 *
 *   useEffect(() => {
 *     const off = subscribe(e => console.log(e));
 *     return off;           // unsubscribes on unmount
 *   }, []);
 */
export function subscribe(fn: EventListener): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

// ── Clear notifications ───────────────────────────────────────────────────────
// Components that hold event state (e.g. useTrackingHistory) need to know
// when events are cleared so they can reset their local state.

/**
 * Broadcasts a "store cleared" signal to all clear-subscribers.
 * Call this after clearEvents() (localStorage) and clearBuffer() (here).
 */
export function notifyCleared(): void {
  clearListeners.forEach((fn) => fn());
}

/** Subscribe to clear events. Returns cleanup. */
export function subscribeToClears(fn: VoidListener): () => void {
  clearListeners.add(fn);
  return () => clearListeners.delete(fn);
}

// ── Read / reset buffer ───────────────────────────────────────────────────────

/** Read-only snapshot of the in-memory buffer. Resets on hard refresh. */
export function getBuffer(): readonly AnyTrackingEvent[] {
  return buffer;
}

/** Empties the in-memory buffer.  Does NOT notify subscribers. */
export function clearBuffer(): void {
  buffer.length = 0;
}
