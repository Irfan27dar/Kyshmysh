import { NextResponse } from "next/server";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Newsletter sign-up. Set NEWSLETTER_WEBHOOK_URL (Klaviyo, Shopify Flow, Zapier…) to store sign-ups.
 * Without it the request is validated and the client is told nothing was saved.
 */
export async function POST(request: Request) {
  let email = "";
  try {
    email = String((await request.json()).email ?? "").trim();
  } catch {
    return NextResponse.json({ error: "invalid_body" }, { status: 400 });
  }
  if (!EMAIL.test(email) || email.length > 200) return NextResponse.json({ error: "invalid_email" }, { status: 422 });

  const hook = process.env.NEWSLETTER_WEBHOOK_URL;
  if (!hook) return NextResponse.json({ stored: false, reason: "not_configured" });

  const r = await fetch(hook, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, source: "website" }) });
  if (!r.ok) return NextResponse.json({ error: "provider_failed" }, { status: 502 });
  return NextResponse.json({ stored: true });
}
