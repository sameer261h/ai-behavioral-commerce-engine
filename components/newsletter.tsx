"use client";

import { useState } from "react";
import { ArrowRight, CheckCircle2 } from "lucide-react";

export function Newsletter() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email) return;
    setSubmitted(true);
  }

  return (
    <section className="py-24 lg:py-32 bg-stone-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mx-auto text-center">
          <p className="text-amber-700 text-xs tracking-[0.25em] uppercase font-medium mb-4">
            Stay in the Know
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-stone-900 mb-4">
            Design Inspiration &amp; Exclusive Offers
          </h2>
          <p className="text-stone-500 text-base leading-relaxed mb-10">
            Join our community of design enthusiasts. Be first to discover new
            arrivals, private sales, and interior inspiration curated for you.
          </p>

          {submitted ? (
            <div className="flex items-center justify-center gap-3 py-4">
              <CheckCircle2 size={22} className="text-amber-700" />
              <p className="text-stone-900 font-medium">
                You&apos;re on the list — welcome!
              </p>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto"
            >
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your email address"
                required
                className="flex-1 h-12 px-4 bg-white border border-stone-200 text-stone-900 text-sm placeholder:text-stone-400 focus:outline-none focus:border-stone-400 transition-colors"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 h-12 px-6 bg-stone-900 text-white text-xs font-medium tracking-widest uppercase hover:bg-stone-700 transition-colors shrink-0"
              >
                Subscribe
                <ArrowRight size={14} />
              </button>
            </form>
          )}

          <p className="mt-5 text-xs text-stone-400">
            No spam, ever. Unsubscribe at any time.
          </p>
        </div>
      </div>
    </section>
  );
}
