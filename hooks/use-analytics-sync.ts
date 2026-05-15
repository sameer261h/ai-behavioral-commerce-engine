import { useEffect } from "react";
import { subscribe, getBuffer } from "@/store/events";
import { sendEventToSheets } from "@/lib/analytics/sheets";

export function useAnalyticsSync(): void {
  useEffect(() => {
    // Drain events already in the buffer before subscribing. React fires
    // effects bottom-up, so ProductDetail's PRODUCT_VIEW fires before this
    // layout-level effect runs. Without the drain, that first event is lost.
    getBuffer().forEach(sendEventToSheets);

    return subscribe(sendEventToSheets);
  }, []);
}
