"use client";

// Thin client leaf that fires a single tracking event on mount.
// Drop this into any server-rendered page that needs page-view tracking.

import { useEffect } from "react";
import { useTracking } from "@/hooks/use-tracking";
import type { EventPayloadMap } from "@/lib/tracking/types";

type TrackerProps<N extends keyof EventPayloadMap> = {
  name: N;
  payload: EventPayloadMap[N];
};

export function PageTracker<N extends keyof EventPayloadMap>({
  name,
  payload,
}: TrackerProps<N>) {
  const { track } = useTracking();

  useEffect(() => {
    track(name, payload);
    // Intentionally run once on mount only
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return null;
}
