import { NextResponse } from "next/server";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Contact form. Set CONTACT_WEBHOOK_URL (e.g. a Formspree/Zapier/Resend endpoint) to deliver messages.
 * Without it, the request is validated and the client falls back to a pre-filled email.
 */
export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid_body" }, { status: 400 });
  }
  const email = String(body.email ?? "").trim();
  const message = String(body.message ?? "").trim();
  if (!EMAIL.test(email) || message.length < 10 || message.length > 5000) {
    return NextResponse.json({ error: "invalid_fields" }, { status: 422 });
  }
  const hook = process.env.CONTACT_WEBHOOK_URL;
  if (!hook) return NextResponse.json({ delivered: false, reason: "not_configured" });

  const r = await fetch(hook, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: String(body.name ?? "").slice(0, 120),
      phone: String(body.phone ?? "").slice(0, 40),
      email,
      message,
    }),
  });
  if (!r.ok) return NextResponse.json({ error: "provider_failed" }, { status: 502 });
  return NextResponse.json({ delivered: true });
}
