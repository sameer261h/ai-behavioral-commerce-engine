"use client";

// ─────────────────────────────────────────────────────────────────────────────
// useTrackingHistory
//
// Returns a live, reactive list of tracking events backed by localStorage.
//
// Hydration strategy — useSyncExternalStore
// ─────────────────────────────────────────
// useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot) is the
// React 18 primitive for reading external stores without hydration mismatches.
//
// • getServerSnapshot: returns the stable EMPTY constant
//   → server render and client hydration both start with no events
//   → server HTML and initial client HTML are identical → no mismatch
//   → React calls getServerSnapshot many times; a new [] each call would
//     fail Object.is and emit "getServerSnapshot should be cached" — the
//     EMPTY constant prevents this entirely
//
// • getSnapshot: returns the module-level `snapshot` reference
//   → React compares using Object.is; the reference changes only when the
//      store actually changes, preventing infinite re-render loops
//   → starts as EMPTY so getSnapshot() === getServerSnapshot() on a cold
//      start — no spurious re-render when localStorage is empty
//
// • subscribeStore: called by React after hydration completes
//   → seeds `snapshot` from localStorage (or keeps EMPTY if no events)
//   → React detects the change from EMPTY and schedules one re-render
//
// Usage:
//   const events = useTrackingHistory();              // all persisted events
//   const recent = useTrackingHistory({ limit: 20 }); // last 20
// ─────────────────────────────────────────────────────────────────────────────

import { useSyncExternalStore } from "react";
import { readEvents } from "@/lib/tracking/store";
import { subscribe, subscribeToClears } from "@/store/events";
import type { AnyTrackingEvent } from "@/lib/tracking/types";

interface Options {
  /** Return only the N most recent events. */
  limit?: number;
}

// ── Stable empty reference ────────────────────────────────────────────────────
//
// Both getSnapshot and getServerSnapshot use this constant when there are no
// events.  Using a single reference means:
//   • getServerSnapshot never returns a new [] → no "should be cached" warning
//   • getSnapshot() === getServerSnapshot() on a cold start → no extra render
//   • the clear handler reuses EMPTY instead of allocating a new []

const EMPTY: AnyTrackingEvent[] = [];

// ── Module-level snapshot cache ───────────────────────────────────────────────
//
// useSyncExternalStore uses Object.is to decide whether to re-render.
// We store the current snapshot here and replace the reference only when the
// underlying store actually changes (new event written or store cleared).

let snapshot: AnyTrackingEvent[] = EMPTY;

function subscribeStore(onStoreChange: () => void): () => void {
  // Seed the cache from localStorage immediately after hydration.
  // If localStorage is empty, keep the EMPTY reference so getSnapshot()
  // still equals getServerSnapshot() and React skips the re-render.
  const stored = readEvents();
  snapshot = stored.length > 0 ? stored : EMPTY;

  const unsubEvents = subscribe(() => {
    snapshot = readEvents();
    onStoreChange();
  });

  const unsubClears = subscribeToClears(() => {
    snapshot = EMPTY;   // reuse stable reference — no new []
    onStoreChange();
  });

  return () => {
    unsubEvents();
    unsubClears();
  };
}

const getSnapshot       = (): AnyTrackingEvent[] => snapshot;
const getServerSnapshot = (): AnyTrackingEvent[] => EMPTY;

// ── Hook ─────────────────────────────────────────────────────────────────────

export function useTrackingHistory(options: Options = {}): AnyTrackingEvent[] {
  const events = useSyncExternalStore(
    subscribeStore,
    getSnapshot,
    getServerSnapshot,
  );

  return options.limit !== undefined ? events.slice(-options.limit) : events;
}
