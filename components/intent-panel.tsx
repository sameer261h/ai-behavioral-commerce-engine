"use client";

// ─────────────────────────────────────────────────────────────────────────────
// IntentPanel — live behavioural tracking overlay
//
// A floating developer/analytics panel fixed to the bottom-right of the page.
// Toggle it open to see:
//   • Inferred intent signals (computed by inferIntent in lib/tracking/intent.ts)
//   • A live feed of the last 20 tracked events
//
// Interactions:
//   • Click the pill button at bottom-right to open/close
//   • Trash icon clears all stored events and resets the view
//
// Architecture note:
//   This component owns no tracking logic — it only reads from
//   useTrackingHistory and calls inferIntent().  All inference lives in
//   lib/tracking/intent.ts so it can be reused server-side or in tests.
// ─────────────────────────────────────────────────────────────────────────────

import { useEffect, useState } from "react";
import { ChevronUp, Trash2, X } from "lucide-react";
import { useTrackingHistory } from "@/hooks/use-tracking-history";
import { clearEvents } from "@/lib/tracking/store";
import { clearDedup } from "@/lib/tracking/dedup";
import { clearBuffer, notifyCleared } from "@/store/events";
import { inferIntent } from "@/lib/tracking/intent";
import type { AnyTrackingEvent, IntentSignal } from "@/lib/tracking/index";

// ── Display helpers ───────────────────────────────────────────────────────────

/** Converts a ms timestamp to a human-readable "time ago" string. */
function timeAgo(ts: number): string {
  const d = Date.now() - ts;
  if (d < 3_000)        return "just now";
  if (d < 60_000)       return `${Math.floor(d / 1_000)}s ago`;
  if (d < 3_600_000)    return `${Math.floor(d / 60_000)}m ago`;
  return `${Math.floor(d / 3_600_000)}h ago`;
}

/** Returns a one-line summary of an event's payload, for the feed. */
function eventSummary(e: AnyTrackingEvent): string {
  switch (e.name) {
    case "PRODUCT_VIEW":   return e.payload.productName;
    case "ADD_TO_CART":    return `+ ${e.payload.productName}`;
    case "CATEGORY_VIEW":  return e.payload.categoryName;
    case "ROOM_VIEW":      return e.payload.roomName;
    case "SEARCH":         return `"${e.payload.query}"`;
    case "FILTER_APPLY":   return `${e.payload.filterKey}: ${e.payload.filterValue}`;
    case "DIMENSION_VIEW": return `${e.payload.dimension} — ${e.payload.value}`;
    case "BUNDLE_VIEW":    return e.payload.bundleName;
  }
}

// ── Styling maps ──────────────────────────────────────────────────────────────

const EVENT_BADGE: Record<string, string> = {
  PRODUCT_VIEW:   "bg-blue-500/15 text-blue-400",
  ADD_TO_CART:    "bg-emerald-500/15 text-emerald-400",
  CATEGORY_VIEW:  "bg-violet-500/15 text-violet-400",
  ROOM_VIEW:      "bg-amber-500/15 text-amber-400",
  SEARCH:         "bg-cyan-500/15 text-cyan-400",
  FILTER_APPLY:   "bg-pink-500/15 text-pink-400",
  DIMENSION_VIEW: "bg-orange-500/15 text-orange-400",
  BUNDLE_VIEW:    "bg-teal-500/15 text-teal-400",
};

// Short labels used in the narrow badge pill
const EVENT_LABEL: Record<string, string> = {
  PRODUCT_VIEW:   "VIEW",
  ADD_TO_CART:    "CART",
  CATEGORY_VIEW:  "CAT",
  ROOM_VIEW:      "ROOM",
  SEARCH:         "SRCH",
  FILTER_APPLY:   "FLTR",
  DIMENSION_VIEW: "DIM",
  BUNDLE_VIEW:    "BNDL",
};

const CONFIDENCE_CHIP: Record<IntentSignal["confidence"], string> = {
  low:    "bg-yellow-400/10 text-yellow-400",
  medium: "bg-amber-400/10 text-amber-400",
  high:   "bg-emerald-400/10 text-emerald-400",
};

// ── Component ─────────────────────────────────────────────────────────────────

export function IntentPanel() {
  const [open, setOpen] = useState(false);

  // Guard: false until the first client-side effect fires.
  // All localStorage-backed and tracking-derived UI is gated on this flag so
  // the server-rendered HTML (which has no localStorage access) always matches
  // the initial client render.  Without this guard the event count badge and
  // any signal chips would differ between SSR and hydration → React warning.
  //
  // The setState call is deferred into a setTimeout callback rather than placed
  // directly in the effect body, which satisfies the react-hooks/set-state-in-
  // effect lint rule (the React Compiler plugin blocks synchronous setState
  // directly in an effect body; wrapping in a callback is allowed).
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const id = setTimeout(() => setMounted(true), 0);
    return () => clearTimeout(id);
  }, []);

  // last-20 events (newest last); reversed for display
  const events  = useTrackingHistory({ limit: 20 });
  const signals = inferIntent(events);
  const feed    = [...events].reverse(); // newest first in the panel

  // Tick every second so relative timestamps stay fresh without waiting for
  // a new event to trigger a re-render.
  const [, setTick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 1_000);
    return () => clearInterval(id);
  }, []);

  function handleClear() {
    clearEvents();   // wipes localStorage
    clearBuffer();   // wipes in-memory buffer
    clearDedup();    // resets dedup windows so cleared products can be re-tracked
    notifyCleared(); // tells useTrackingHistory to reset its state
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end gap-2">

      {/* ── Panel ─────────────────────────────────────────────────────────── */}
      {open && (
        <div className="w-[340px] bg-zinc-950 border border-zinc-800/80 rounded-xl shadow-2xl flex flex-col max-h-[540px] overflow-hidden">

          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-800/80 shrink-0">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-semibold tracking-[0.18em] text-zinc-400 uppercase">
                Intent Panel
              </span>
              {mounted && events.length > 0 && (
                <span className="text-[10px] text-zinc-600">
                  {events.length} event{events.length !== 1 ? "s" : ""}
                </span>
              )}
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={handleClear}
                title="Clear all events"
                className="p-1.5 rounded text-zinc-600 hover:text-zinc-300 hover:bg-zinc-800/60 transition-colors"
              >
                <Trash2 size={13} />
              </button>
              <button
                onClick={() => setOpen(false)}
                className="p-1.5 rounded text-zinc-600 hover:text-zinc-300 hover:bg-zinc-800/60 transition-colors"
              >
                <X size={14} />
              </button>
            </div>
          </div>

          {/* ── Intent signals ────────────────────────────────────────────── */}
          <div className="px-4 py-3 border-b border-zinc-800/80 shrink-0">
            <p className="text-[9px] font-semibold tracking-[0.2em] text-zinc-500 uppercase mb-2.5">
              Inferred Intent
            </p>

            {signals.length === 0 ? (
              <p className="text-[11px] text-zinc-600 italic leading-relaxed">
                Browse products, categories, and rooms
                <br />to start detecting intent…
              </p>
            ) : (
              <ul className="flex flex-col gap-3">
                {signals.map((sig) => (
                  <li key={sig.id} className="flex items-start gap-2.5">
                    <span
                      className={`mt-0.5 shrink-0 text-[9px] font-bold tracking-widest uppercase px-1.5 py-0.5 rounded ${CONFIDENCE_CHIP[sig.confidence]}`}
                    >
                      {sig.confidence}
                    </span>
                    <div className="min-w-0">
                      <p className="text-[12px] font-medium text-stone-200 leading-snug">
                        {sig.label}
                      </p>
                      <p className="text-[10px] text-zinc-500 mt-0.5">
                        {sig.evidence}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* ── Event feed ────────────────────────────────────────────────── */}
          <div className="flex flex-col min-h-0 overflow-hidden">
            <p className="shrink-0 text-[9px] font-semibold tracking-[0.2em] text-zinc-500 uppercase px-4 pt-3 pb-2">
              Recent Events
            </p>

            {feed.length === 0 ? (
              <p className="text-[11px] text-zinc-600 italic px-4 pb-4">
                No events recorded yet.
              </p>
            ) : (
              <ul className="overflow-y-auto flex-1 pb-2">
                {feed.map((e) => (
                  <li
                    key={e.id}
                    className="flex items-center gap-2.5 px-4 py-1.5 hover:bg-zinc-900/50 transition-colors"
                  >
                    {/* Event type badge */}
                    <span
                      className={`shrink-0 text-[9px] font-bold tracking-widest uppercase px-1.5 py-0.5 rounded ${EVENT_BADGE[e.name] ?? "bg-zinc-800 text-zinc-400"}`}
                    >
                      {EVENT_LABEL[e.name] ?? e.name.slice(0, 4)}
                    </span>

                    {/* Summary */}
                    <span className="flex-1 text-[11px] text-stone-300 truncate">
                      {eventSummary(e)}
                    </span>

                    {/* Relative time */}
                    <span className="shrink-0 text-[10px] text-zinc-600 tabular-nums">
                      {timeAgo(e.timestamp)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {/* ── Toggle button ─────────────────────────────────────────────────── */}
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 h-9 px-4 bg-stone-900 text-stone-100 text-[11px] font-medium tracking-[0.12em] uppercase rounded-full shadow-xl border border-stone-700/60 hover:bg-stone-800 active:scale-95 transition-all"
      >
        <ChevronUp
          size={13}
          className={`transition-transform duration-200 ${open ? "rotate-180" : ""}`}
        />
        <span>Intent</span>
        {/* Live event count badge — gated on mounted to prevent hydration mismatch */}
        {mounted && events.length > 0 && (
          <span className="flex items-center justify-center min-w-[1rem] h-4 px-1 bg-amber-500 text-black text-[9px] font-bold rounded-full">
            {events.length > 99 ? "99+" : events.length}
          </span>
        )}
      </button>
    </div>
  );
}
