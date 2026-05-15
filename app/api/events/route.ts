import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const webhookUrl = process.env.GOOGLE_SHEETS_WEBHOOK_URL;

  // If not configured, accept and discard — never block the client.
  if (!webhookUrl) return NextResponse.json({ ok: true });

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: true });
  }

  const ctrl      = new AbortController();
  const timeoutId = setTimeout(() => ctrl.abort(), 6_000);

  try {
    await fetch(webhookUrl, {
      method:  "POST",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify(body),
      signal:  ctrl.signal,
    });
  } catch {
    // Timeout or network error — fail silently.
  } finally {
    clearTimeout(timeoutId);
  }

  return NextResponse.json({ ok: true });
}
