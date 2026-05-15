"use client";

// ─────────────────────────────────────────────────────────────────────────────
// GoogleAnalytics
//
// Injects the GA4 gtag.js scripts and fires a pageview on every App Router
// navigation.  Must be rendered inside the root layout so it persists across
// all route changes.
//
// SSR / hydration safety:
//   • Scripts are only injected when NODE_ENV === "production" AND GA_ID is set.
//     The component returns null otherwise, so no markup difference between
//     server render and client hydration in development.
//   • next/script strategy="afterInteractive" defers loading until after
//     hydration, so the script never interferes with the initial render.
//   • All hooks (usePathname, useEffect) are called unconditionally — the
//     production guard lives inside the effect body, not above the hooks.
// ─────────────────────────────────────────────────────────────────────────────

import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { GA_ID, pageview } from "@/lib/analytics/gtag";

export function GoogleAnalytics() {
  const pathname = usePathname();

  // Fire a pageview on every App Router navigation.
  // Hooks must be called unconditionally — the production guard is inside.
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !GA_ID) return;
    pageview(pathname);
  }, [pathname]);

  // No script tags in development or when the ID is not configured.
  if (process.env.NODE_ENV !== "production" || !GA_ID) return null;

  return (
    <>
      {/* Load the gtag.js library asynchronously after page hydration */}
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
        strategy="afterInteractive"
      />
      {/* Initialise the data layer and configure the property */}
      <Script id="gtag-init" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', '${GA_ID}', { send_page_view: false });
        `}
      </Script>
    </>
  );
}
