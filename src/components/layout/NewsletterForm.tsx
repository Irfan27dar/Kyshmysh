"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { cn } from "@/lib/format";
import { btn } from "@/components/ui/styles";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Posts to /api/newsletter. That route only stores sign-ups once a provider
 * (e.g. Shopify customer marketing or Klaviyo) is configured — the UI reports which happened.
 */
export function NewsletterForm({ tone = "light" }: { tone?: "light" | "dark" }) {
  const id = useId();
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "demo" | "failed">("idle");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!EMAIL.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }
    setError(null);
    setStatus("loading");
    try {
      const r = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = await r.json();
      if (r.ok && data.stored) setStatus("done");
      else if (r.ok) setStatus("demo");
      else throw new Error(data.error);
    } catch {
      setStatus("failed");
    }
  };

  const dark = tone === "dark";
  if (status === "done" || status === "demo") {
    return (
      <div role="status" className={cn("rounded-lg p-4 text-[0.92rem]", dark ? "bg-cream/10 text-cream" : "bg-sand text-ink")}>
        {status === "done" ? (
          <p>Thank you — you’re on the list.</p>
        ) : (
          <p>
            Your email looks good, but newsletter sign-up isn’t connected in this preview yet, so it wasn’t saved. Follow{" "}
            <a className="underline underline-offset-4" href="https://www.instagram.com/kyshmyshdubai/" target="_blank" rel="noopener noreferrer">
              @kyshmyshdubai
            </a>{" "}
            for new drops.
          </p>
        )}
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate aria-describedby={`${id}-note`}>
      <label htmlFor={`${id}-email`} className={cn("block text-[0.78rem] font-medium uppercase tracking-[0.16em]", dark ? "text-gold-soft" : "text-ink-soft")}>
        New prints, first
      </label>
      <div className="mt-3 flex gap-2">
        <input
          id={`${id}-email`}
          type="email"
          inputMode="email"
          autoComplete="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (error) setError(null);
          }}
          placeholder="Your email address"
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-err` : undefined}
          className={cn(
            "min-w-0 flex-1 rounded-full border px-5 py-3 text-[0.95rem] focus:outline-none",
            dark ? "border-cream/25 bg-transparent text-cream placeholder:text-cream/45 focus:border-cream" : "border-line bg-white text-ink focus:border-ink",
            error && "border-error",
          )}
        />
        <button type="submit" disabled={status === "loading"} className={cn(btn.base, dark ? btn.light : btn.primary, "!px-6")}>
          {status === "loading" ? "Joining…" : "Join"}
        </button>
      </div>
      {error && (
        <p id={`${id}-err`} className={cn("mt-2 text-[0.85rem]", dark ? "text-blush" : "text-error")}>
          {error}
        </p>
      )}
      {status === "failed" && (
        <p className={cn("mt-2 text-[0.85rem]", dark ? "text-blush" : "text-error")} role="alert">
          Something went wrong. Please try again.
        </p>
      )}
      <p id={`${id}-note`} className={cn("mt-2 text-[0.78rem]", dark ? "text-cream/50" : "text-muted")}>
        Unsubscribe any time. See our{" "}
        <Link href="/pages/privacy-policy" className="underline underline-offset-2">
          privacy policy
        </Link>
        .
      </p>
    </form>
  );
}
