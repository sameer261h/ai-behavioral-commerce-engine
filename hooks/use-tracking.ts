"use client";

// ─────────────────────────────────────────────────────────────────────────────
// useTracking — the primary hook for recording events from React components
//
// Why a hook instead of calling track() directly?
//   1. useCallback gives a stable function reference so components that
//      receive `track` as a prop don't re-render on every parent render.
//   2. The hook is the right place to add context later: e.g. injecting a
//      user ID, A/B test variant, or page context from React Context.
//   3. It keeps the "how tracking works" details out of UI components.
//
// Usage:
//   const { track } = useTracking();
//   track("PRODUCT_VIEW", { productId: "1", productName: "Nordic Sofa", ... });
// ─────────────────────────────────────────────────────────────────────────────

import { useCallback } from "react";
import { track as coreTrack } from "@/lib/tracking/tracker";
import type { EventPayloadMap } from "@/lib/tracking/types";

export function useTracking() {
  // useCallback with an empty dependency array means this function reference
  // is created once and reused — safe to pass as a prop or effect dependency.
  const track = useCallback(
    <N extends keyof EventPayloadMap>(name: N, payload: EventPayloadMap[N]) => {
      coreTrack(name, payload);
    },
    []
  );

  return { track };
}
