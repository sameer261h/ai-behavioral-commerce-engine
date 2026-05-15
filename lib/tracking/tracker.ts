import { writeEvent } from "./store";
import { emit } from "@/store/events";
import { isDuplicate } from "./dedup";
import type { EventName, EventPayloadMap, AnyTrackingEvent } from "./types";

const SESSION_KEY = "maison_session_id";

function getOrCreateSessionId(): string {
  if (typeof window === "undefined") return "ssr";
  try {
    const existing = sessionStorage.getItem(SESSION_KEY);
    if (existing) return existing;
    const id = crypto.randomUUID();
    sessionStorage.setItem(SESSION_KEY, id);
    return id;
  } catch {
    return "unknown";
  }
}

/**
 * Extracts the stable key used for deduplication from the event payload.
 * Returns null for event types that are never deduplicated.
 */
function dedupKey<N extends keyof EventPayloadMap>(
  name: N,
  payload: EventPayloadMap[N],
): string | null {
  if (name === "PRODUCT_VIEW")
    return (payload as EventPayloadMap["PRODUCT_VIEW"]).productId;
  if (name === "CATEGORY_VIEW")
    return (payload as EventPayloadMap["CATEGORY_VIEW"]).categoryId;
  return null;
}

/**
 * Records a tracking event.
 *
 * Duplicate suppression: PRODUCT_VIEW and CATEGORY_VIEW are silently dropped
 * if an identical event was accepted within the last 30 s / 60 s respectively.
 * This prevents card-click + page-mount double-fires and React StrictMode
 * double-effect fires from inflating intent signals.
 */
export function track<N extends keyof EventPayloadMap>(
  name: N,
  payload: EventPayloadMap[N],
): void {
  const key = dedupKey(name, payload);
  if (key !== null && isDuplicate(name as EventName, key)) return;

  const event = {
    id:        crypto.randomUUID(),
    name,
    timestamp: Date.now(),
    sessionId: getOrCreateSessionId(),
    payload,
  } as AnyTrackingEvent;

  writeEvent(event);
  emit(event);
}
