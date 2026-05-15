"use client";

import { useEffect } from "react";
import { useAnalyticsSync } from "@/hooks/use-analytics-sync";

// ── TEMP diagnostics ──────────────────────────────────────────────────────────
// Unconditional — fires in any environment without any flag.
// Remove useMountDiagnostics() call and this block once pipeline is verified.

function useMountDiagnostics() {
  useEffect(() => {
    // Irrefutable proof that useEffect ran on the client.
    console.log("[analytics-sync] mounted — pipeline active");

    // Visible badge: appears bottom-right if client JS is executing.
    const badge = document.createElement("div");
    badge.dataset.analyticsBadge = "";
    badge.style.cssText =
      "position:fixed;bottom:8px;right:8px;z-index:9999;" +
      "background:#15803d;color:#fff;font-size:9px;" +
      "padding:3px 8px;border-radius:2px;" +
      "letter-spacing:.08em;font-family:monospace;pointer-events:none;opacity:.9;";
    badge.textContent = "analytics ✓";
    document.body.appendChild(badge);

    return () => {
      badge.remove();
      console.log("[analytics-sync] unmounted");
    };
  }, []);
}

// ─────────────────────────────────────────────────────────────────────────────

export function AnalyticsSync() {
  useAnalyticsSync();
  useMountDiagnostics(); // TEMP: remove after verifying pipeline
  return null;
}
