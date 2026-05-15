// ─────────────────────────────────────────────────────────────────────────────
// Persistence Layer — localStorage
//
// This module is the only place that reads/writes localStorage.
// It is plain TypeScript with no React dependency, so it can be safely called
// from hooks, utilities, or server-side contexts that test against the module.
//
// Design notes:
//   - All functions guard against SSR (typeof window === 'undefined')
//   - JSON parse/stringify errors are caught silently so a corrupt store
//     never crashes the app
//   - A MAX_EVENTS cap prevents localStorage from growing unbounded
// ─────────────────────────────────────────────────────────────────────────────

import type { AnyTrackingEvent } from "./types";

const STORAGE_KEY = "maison_events";

/** Maximum number of events kept in localStorage. Oldest are trimmed first. */
const MAX_EVENTS = 500;

// ── Read ──────────────────────────────────────────────────────────────────────

/** Returns all persisted events, newest last. Returns [] on any error. */
export function readEvents(): AnyTrackingEvent[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as AnyTrackingEvent[];
  } catch {
    // Corrupt JSON — return empty rather than crashing
    return [];
  }
}

/**
 * Returns the N most recent events, in chronological order.
 * Useful for intent inference windows: getRecentEvents(10) gives the
 * last 10 actions taken by this user.
 */
export function getRecentEvents(count: number): AnyTrackingEvent[] {
  const all = readEvents();
  return all.slice(-count);
}

// ── Write ─────────────────────────────────────────────────────────────────────

/** Appends one event to localStorage, trimming the oldest if over MAX_EVENTS. */
export function writeEvent(event: AnyTrackingEvent): void {
  if (typeof window === "undefined") return;
  try {
    const existing = readEvents();
    // Keep the newest (MAX_EVENTS - 1) events, then append the new one
    const trimmed = existing.slice(-(MAX_EVENTS - 1));
    trimmed.push(event);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
  } catch {
    // localStorage may be full (QuotaExceededError) or disabled in private
    // browsing on some browsers. Fail silently — tracking is non-critical.
  }
}

// ── Delete ────────────────────────────────────────────────────────────────────

/** Removes all persisted events. Useful for testing or "forget me" flows. */
export function clearEvents(): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}
