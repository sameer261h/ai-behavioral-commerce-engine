"use client";

import { useEffect, useRef, useState } from "react";
import { Clock, RefreshCw, Sparkles, WifiOff, X } from "lucide-react";
import { useTrackingHistory } from "@/hooks/use-tracking-history";
import { inferIntent } from "@/lib/tracking/intent";

// ── Constants ─────────────────────────────────────────────────────────────────
const DEBOUNCE_MS  = 2_000;
const TIMEOUT_MS   = 10_000;
const FALLBACK_MSG =
  "Welcome to MAISON. I'm here to help you discover pieces that feel like home — " +
  "explore our collections and I'll guide you toward something special.";

// ── Types ─────────────────────────────────────────────────────────────────────
type ErrorKind = "quota" | "timeout" | "generic" | false;

// ── Logging ───────────────────────────────────────────────────────────────────
// Gated on NODE_ENV so the calls are tree-shaken out of production bundles.
function log(label: string, ...rest: unknown[]) {
  if (process.env.NODE_ENV !== "production") {
    console.log(`[concierge] ${label}`, ...rest);
  }
}

// ── Component ─────────────────────────────────────────────────────────────────

export function AiConcierge() {
  const [open, setOpen]       = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState<ErrorKind>(false);

  const events  = useTrackingHistory({ limit: 30 });
  const intents = inferIntent(events);

  // Refs so timer + async callbacks always read the latest values.
  const eventsRef  = useRef(events);
  const intentsRef = useRef(intents);
  eventsRef.current  = events;
  intentsRef.current = intents;

  const timerRef       = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastFetchCount = useRef(0);
  // Tracks the AbortController for the single in-flight request (null when idle).
  const abortCtrlRef   = useRef<AbortController | null>(null);

  const hasActivity = events.length >= 2;

  // Cleanup on unmount: abort any pending request and cancel debounce timer.
  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      if (abortCtrlRef.current) {
        log("unmounting — aborting in-flight request");
        abortCtrlRef.current.abort();
      }
    };
  }, []);

  // Debounce: 2s after the last new event before calling the API.
  useEffect(() => {
    if (!hasActivity) return;
    if (events.length === lastFetchCount.current) return;

    if (timerRef.current) clearTimeout(timerRef.current);
    log("debounce reset — events:", events.length);

    timerRef.current = setTimeout(() => {
      lastFetchCount.current = eventsRef.current.length;
      call();
    }, DEBOUNCE_MS);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [events.length, hasActivity]);

  async function call() {
    // ── Cancel any in-flight request first ───────────────────────────────────
    if (abortCtrlRef.current) {
      log("cancelling in-flight request");
      abortCtrlRef.current.abort();
    }

    const ctrl = new AbortController();
    abortCtrlRef.current = ctrl;
    let timedOut = false;

    // Hard client-side timeout.
    const timeoutId = setTimeout(() => {
      timedOut = true;
      log("timeout — aborting after", TIMEOUT_MS / 1_000, "s");
      ctrl.abort();
    }, TIMEOUT_MS);

    const snapshot       = eventsRef.current;
    const intentSnapshot = intentsRef.current;
    log("request start — events:", snapshot.length, "intents:", intentSnapshot.length);

    setLoading(true);
    setError(false);

    try {
      const res = await fetch("/api/concierge", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ events: snapshot, intents: intentSnapshot }),
        signal:  ctrl.signal,
      });

      log("response received — status:", res.status);

      if (res.status === 402) {
        log("quota exceeded");
        setError("quota");
        return;
      }

      // Server-side OpenAI timeout surfaced as 504.
      if (res.status === 504) {
        log("server-side timeout (504)");
        setError("timeout");
        return;
      }

      if (!res.ok) {
        log("non-ok response:", res.status);
        throw new Error(`HTTP ${res.status}`);
      }

      let data: { message?: string };
      try {
        data = await res.json();
      } catch (parseErr) {
        log("JSON parse failed:", parseErr);
        throw new Error("Malformed response");
      }

      log("parse ok — message:", (data.message ?? "").slice(0, 60) + "…");
      setMessage(data.message ?? FALLBACK_MSG);

    } catch (e) {
      // This request was superseded by a newer call() — don't touch state.
      if (ctrl !== abortCtrlRef.current) {
        log("request superseded — suppressing state update");
        return;
      }

      if (timedOut) {
        log("request timed out");
        setError("timeout");
        return;
      }

      log("request failed:", e);
      setError("generic");

    } finally {
      clearTimeout(timeoutId);
      // Only the active (non-superseded) request clears loading.
      if (abortCtrlRef.current === ctrl) {
        log("request end — clearing loading");
        setLoading(false);
        abortCtrlRef.current = null;
      } else {
        log("request end (superseded) — loading left for active request");
      }
    }
  }

  return (
    <div className="fixed bottom-4 left-4 z-50 flex flex-col items-start gap-2">

      {/* ── Panel ─────────────────────────────────────────────────────────── */}
      {open && (
        <div className="w-[320px] bg-stone-950 border border-stone-800/80 rounded-xl shadow-2xl overflow-hidden">

          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-stone-800/80">
            <div className="flex items-center gap-2">
              <Sparkles size={13} className="text-amber-400" />
              <span className="text-[10px] font-semibold tracking-[0.18em] text-stone-400 uppercase">
                AI Concierge
              </span>
            </div>
            <div className="flex items-center gap-1">
              {hasActivity && !loading && (
                <button
                  onClick={call}
                  title="Refresh"
                  className="p-1.5 rounded text-stone-600 hover:text-stone-300 hover:bg-stone-800/60 transition-colors"
                >
                  <RefreshCw size={12} />
                </button>
              )}
              <button
                onClick={() => setOpen(false)}
                className="p-1.5 rounded text-stone-600 hover:text-stone-300 hover:bg-stone-800/60 transition-colors"
              >
                <X size={14} />
              </button>
            </div>
          </div>

          {/* Body */}
          <div className="px-4 py-4 min-h-[72px]">
            {!hasActivity ? (
              <p className="text-[12px] text-stone-500 italic leading-relaxed">
                Browse a few products or rooms to activate
                your personal shopping concierge…
              </p>

            ) : loading ? (
              <div className="flex items-center gap-2.5 pt-1">
                <span className="w-1.5 h-1.5 bg-amber-400 rounded-full animate-bounce [animation-delay:0ms]" />
                <span className="w-1.5 h-1.5 bg-amber-400 rounded-full animate-bounce [animation-delay:150ms]" />
                <span className="w-1.5 h-1.5 bg-amber-400 rounded-full animate-bounce [animation-delay:300ms]" />
                <span className="text-[11px] text-stone-500 ml-0.5">Analysing your session…</span>
              </div>

            ) : error === "quota" ? (
              <p className="text-[12px] text-amber-400/80 leading-relaxed">
                OpenAI quota exceeded — add billing credits at{" "}
                <a
                  href="https://platform.openai.com/settings/organization/billing"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline underline-offset-2 hover:text-amber-300 transition-colors"
                >
                  platform.openai.com
                </a>
              </p>

            ) : error === "timeout" ? (
              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-1.5">
                  <Clock size={11} className="text-rose-400/70 shrink-0" />
                  <span className="text-[11px] text-rose-400/70">
                    Request timed out after {TIMEOUT_MS / 1_000} s.
                  </span>
                </div>
                <p className="text-[12px] text-stone-500 italic leading-relaxed">
                  {FALLBACK_MSG}
                </p>
                <button
                  onClick={call}
                  className="self-start flex items-center gap-1.5 text-[11px] text-stone-500 hover:text-stone-300 transition-colors"
                >
                  <RefreshCw size={11} />
                  Retry
                </button>
              </div>

            ) : error === "generic" ? (
              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-1.5">
                  <WifiOff size={11} className="text-rose-400/70 shrink-0" />
                  <span className="text-[11px] text-rose-400/70">
                    Connection failed.
                  </span>
                </div>
                <p className="text-[12px] text-stone-500 italic leading-relaxed">
                  {FALLBACK_MSG}
                </p>
                <button
                  onClick={call}
                  className="self-start flex items-center gap-1.5 text-[11px] text-stone-500 hover:text-stone-300 transition-colors"
                >
                  <RefreshCw size={11} />
                  Retry
                </button>
              </div>

            ) : message ? (
              <p className="text-[13px] text-stone-200 leading-[1.65]">
                {message}
              </p>

            ) : (
              <p className="text-[12px] text-stone-500 italic leading-relaxed">
                Keep browsing — your concierge is personalising…
              </p>
            )}
          </div>

          {/* Footer */}
          {message && !loading && !error && (
            <div className="px-4 pb-3 -mt-1">
              <p className="text-[9px] text-stone-700 tracking-widest uppercase">
                Powered by GPT-4.1 Mini · Based on your session
              </p>
            </div>
          )}
        </div>
      )}

      {/* ── Toggle button ─────────────────────────────────────────────────── */}
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 h-9 px-4 bg-stone-900 text-stone-100 text-[11px] font-medium tracking-[0.12em] uppercase rounded-full shadow-xl border border-stone-700/60 hover:bg-stone-800 active:scale-95 transition-all"
      >
        <Sparkles size={13} className="text-amber-400" />
        <span>Concierge</span>
        {loading && (
          <span className="w-2 h-2 bg-amber-400 rounded-full animate-pulse" />
        )}
        {!loading && hasActivity && !message && !error && (
          <span className="w-2 h-2 bg-amber-400/60 rounded-full animate-pulse" />
        )}
        {!loading && !error && message && (
          <span className="w-2 h-2 bg-emerald-400 rounded-full" />
        )}
        {!loading && (error === "timeout" || error === "generic") && (
          <span className="w-2 h-2 bg-rose-400 rounded-full" />
        )}
      </button>
    </div>
  );
}
