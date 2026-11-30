"use client";

import { useRef, useState } from "react";
import { EMAIL_RE, FormField } from "@/components/ui/FormField";
import { btn } from "@/components/ui/styles";
import { CheckIcon } from "@/components/ui/Icons";
import { cn } from "@/lib/format";
import { site } from "@/lib/site";

type Values = { name: string; phone: string; email: string; message: string };

export function ContactForm() {
  const [v, setV] = useState<Values>({ name: "", phone: "", email: "", message: "" });
  const [errors, setErrors] = useState<Partial<Record<keyof Values, string>>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "fallback" | "error">("idle");
  const form = useRef<HTMLFormElement>(null);

  const set = (k: keyof Values) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setV({ ...v, [k]: e.target.value });
    if (errors[k]) setErrors({ ...errors, [k]: undefined });
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const next: typeof errors = {};
    if (!EMAIL_RE.test(v.email.trim())) next.email = "Enter a valid email so we can reply.";
    if (v.message.trim().length < 10) next.message = "Tell us a little more — at least 10 characters.";
    if (v.phone && !/^[+\d][\d\s()-]{6,}$/.test(v.phone.trim())) next.phone = "Enter a valid phone number, or leave it blank.";
    setErrors(next);
    if (Object.keys(next).length) {
      window.setTimeout(() => form.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus(), 0);
      return;
    }
    setStatus("sending");
    try {
      const r = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(v) });
      const data = await r.json();
      if (r.ok && data.delivered) setStatus("sent");
      else if (r.ok) setStatus("fallback");
      else throw new Error(data.error);
    } catch {
      setStatus("error");
    }
  };

  const mailto = `mailto:${site.email}?subject=${encodeURIComponent(`Website enquiry from ${v.name || v.email}`)}&body=${encodeURIComponent(
    `${v.message}\n\n${v.name}\n${v.phone}\n${v.email}`,
  )}`;

  if (status === "sent") {
    return (
      <div role="status" className="py-8 text-center">
        <span className="mx-auto grid size-14 place-items-center rounded-full bg-success text-white">
          <CheckIcon />
        </span>
        <p className="mt-5 font-display text-[1.8rem]">Thank you — message sent</p>
        <p className="mt-2 text-ink-soft">We’ll reply to {v.email} as soon as we can.</p>
      </div>
    );
  }
  if (status === "fallback") {
    return (
      <div role="status" className="rounded-lg border border-gold/40 bg-gold-soft/30 p-6">
        <p className="font-display text-[1.6rem]">Almost there</p>
        <p className="mt-2 text-ink-soft">
          The contact form isn’t connected to an inbox on this new site yet, so your message hasn’t been sent. Open it in your email app — everything you typed
          is filled in — and press send.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <a href={mailto} className={cn(btn.base, btn.primary)}>
            Email {site.email}
          </a>
          <button type="button" onClick={() => setStatus("idle")} className={cn(btn.base, btn.outline)}>
            Edit message
          </button>
        </div>
      </div>
    );
  }

  return (
    <form ref={form} onSubmit={submit} noValidate className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField label="Name" autoComplete="name" value={v.name} onChange={set("name")} />
        <FormField label="Phone number" type="tel" autoComplete="tel" value={v.phone} error={errors.phone} onChange={set("phone")} />
      </div>
      <FormField label="Email" type="email" autoComplete="email" required value={v.email} error={errors.email} onChange={set("email")} />
      <FormField label="Message" multiline required value={v.message} error={errors.message} onChange={set("message") as never} />
      {status === "error" && (
        <p role="alert" className="text-[0.9rem] text-error">
          Your message couldn’t be sent. Please try again, or email us at {site.email}.
        </p>
      )}
      <button type="submit" disabled={status === "sending"} className={cn(btn.base, btn.primary, "w-full py-4 sm:w-auto")}>
        {status === "sending" ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}
