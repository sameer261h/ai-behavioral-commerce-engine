import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";
import { buildConciergePrompt } from "@/lib/ai/prompt";
import type { AnyTrackingEvent } from "@/lib/tracking/types";
import type { IntentSignal } from "@/lib/tracking/intent";

export async function POST(req: NextRequest) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "OPENAI_API_KEY is not configured" },
      { status: 500 },
    );
  }

  let events: AnyTrackingEvent[];
  let intents: IntentSignal[];

  try {
    const body = await req.json();
    events  = Array.isArray(body.events)  ? body.events  : [];
    intents = Array.isArray(body.intents) ? body.intents : [];
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  if (events.length === 0) {
    return NextResponse.json({ error: "No events provided" }, { status: 422 });
  }

  // 9 s server-side timeout — fires before the client's 10 s AbortController,
  // giving the client a proper 504 to act on rather than a hung connection.
  const client = new OpenAI({ apiKey, timeout: 9_000 });

  try {
    const completion = await client.chat.completions.create(
      {
        model:       "gpt-4.1-mini",
        messages:    [{ role: "user", content: buildConciergePrompt(events, intents) }],
        max_tokens:  160,
        temperature: 0.7,
      },
      // Propagate client disconnect so the OpenAI call is cancelled if the
      // browser navigates away or the client's AbortController fires first.
      { signal: req.signal },
    );

    const message =
      completion.choices[0]?.message?.content?.trim() ??
      "Welcome to MAISON. I'm here to help you find the perfect pieces for your home.";

    return NextResponse.json({ message });

  } catch (err) {
    // Client disconnected (e.g. navigated away or AbortController fired).
    if (err instanceof OpenAI.APIUserAbortError) {
      return new Response(null, { status: 499 });
    }

    // OpenAI SDK-level timeout (9 s limit above).
    if (err instanceof OpenAI.APIConnectionTimeoutError) {
      console.warn("[concierge] OpenAI timeout after 9 s");
      return NextResponse.json({ error: "upstream_timeout" }, { status: 504 });
    }

    console.error("[concierge] OpenAI error:", err);

    const code = (err as { code?: string }).code;
    if (code === "insufficient_quota") {
      return NextResponse.json(
        { error: "quota_exceeded", hint: "Add billing credits at platform.openai.com" },
        { status: 402 },
      );
    }

    return NextResponse.json(
      { error: "Failed to generate response" },
      { status: 502 },
    );
  }
}
