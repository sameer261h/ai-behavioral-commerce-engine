import { readEvents, normalizeEvents, inferArchetype, inferIntent } from "@/lib/tracking";
import type { AnyTrackingEvent } from "@/lib/tracking/types";

// In-session dedup: prevents double-sends if the subscriber fires twice.
const sentIds = new Set<string>();

interface SheetRow {
  timestamp:     string;
  sessionId:     string;
  event:         string;
  product:       string;
  category:      string;
  archetype:     string;
  intentSummary: string;
  payload:       string;
}

export function sendEventToSheets(event: AnyTrackingEvent): void {
  if (sentIds.has(event.id)) return;
  sentIds.add(event.id);

  // TEMP: remove after verifying pipeline
  console.log(`[sheets] → POST /api/events  ${event.name}`);

  const allEvents = readEvents();
  const session   = normalizeEvents(allEvents);
  const archetype = inferArchetype(session);
  const signals   = inferIntent(allEvents);

  const topSignal     = signals[0];
  const intentSummary = topSignal
    ? `${topSignal.label} (${topSignal.confidence})`
    : "none";

  const p        = event.payload as unknown as Record<string, unknown>;
  const product  = typeof p.productName === "string" ? p.productName : "";
  const category = typeof p.category    === "string" ? p.category    : "";

  const row: SheetRow = {
    timestamp:     new Date(event.timestamp).toISOString(),
    sessionId:     event.sessionId,
    event:         event.name,
    product,
    category,
    archetype,
    intentSummary,
    payload:       JSON.stringify(event.payload),
  };

  fetch("/api/events", {
    method:    "POST",
    keepalive: true,
    headers:   { "Content-Type": "application/json" },
    body:      JSON.stringify(row),
  }).catch(() => {});
}
