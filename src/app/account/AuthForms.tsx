"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { EMAIL_RE, FormField } from "@/components/ui/FormField";
import { btn } from "@/components/ui/styles";
import { cn } from "@/lib/format";
import { site } from "@/lib/site";

/**
 * Customer accounts are not connected to this site yet. Forms validate fully, then explain
 * honestly that nothing was sent and link to the live store's Shopify account pages.
 * To connect: Shopify Customer Account API (or Storefront API customerAccessTokenCreate etc.).
 */
function NotConnected({ action, shopifyPath }: { action: string; shopifyPath: string }) {
  return (
    <div role="status" className="rounded-lg border border-gold/40 bg-gold-soft/30 p-5 text-[0.93rem] leading-relaxed">
      <p className="font-medium text-ink">Online accounts aren’t connected to this new site yet</p>
      <p className="mt-1 text-ink-soft">
        Your details look good, but nothing was sent — so you haven’t been {action}. You can do this on the current Kyshmysh store, where your account and orders
        live.
      </p>
      <a href={`${site.checkoutHost}${shopifyPath}`} className={cn(btn.base, btn.primary, btn.small, "mt-4")}>
        Continue on kyshmysh.com
      </a>
    </div>
  );
}

function useFocusFirstError() {
  const form = useRef<HTMLFormElement>(null);
  return {
    form,
    focus: () => window.setTimeout(() => form.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus(), 0),
  };
}

export function LoginForm() {
  const [values, setValues] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [done, setDone] = useState(false);
  const { form, focus } = useFocusFirstError();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!EMAIL_RE.test(values.email.trim())) next.email = "Enter the email address you registered with.";
    if (!values.password) next.password = "Enter your password.";
    setErrors(next);
    if (Object.keys(next).length) return focus();
    setDone(true);
  };

  return (
    <form ref={form} onSubmit={submit} noValidate className="space-y-5">
      <FormField label="Email" type="email" autoComplete="email" required value={values.email} error={errors.email} onChange={(e) => setValues({ ...values, email: e.target.value })} />
      <FormField
        label="Password"
        type="password"
        autoComplete="current-password"
        required
        value={values.password}
        error={errors.password}
        onChange={(e) => setValues({ ...values, password: e.target.value })}
      />
      <div className="flex justify-end">
        <Link href="/account/forgot-password" className="text-[0.88rem] underline underline-offset-4">
          Forgot your password?
        </Link>
      </div>
      {done && <NotConnected action="signed in" shopifyPath="/account/login" />}
      <button type="submit" className={cn(btn.base, btn.primary, "w-full py-4")}>
        Sign in
      </button>
      <p className="text-center text-[0.92rem] text-ink-soft">
        New to Kyshmysh?{" "}
        <Link href="/account/register" className="text-ink underline underline-offset-4">
          Create an account
        </Link>
      </p>
    </form>
  );
}

export function RegisterForm() {
  const [v, setV] = useState({ first: "", last: "", email: "", password: "", marketing: false });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [done, setDone] = useState(false);
  const { form, focus } = useFocusFirstError();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!v.first.trim()) next.first = "Enter your first name.";
    if (!EMAIL_RE.test(v.email.trim())) next.email = "Enter a valid email address, like name@example.com.";
    if (v.password.length < 8) next.password = "Use at least 8 characters.";
    else if (!/[A-Za-z]/.test(v.password) || !/\d/.test(v.password)) next.password = "Include at least one letter and one number.";
    setErrors(next);
    if (Object.keys(next).length) return focus();
    setDone(true);
  };

  return (
    <form ref={form} onSubmit={submit} noValidate className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField label="First name" autoComplete="given-name" required value={v.first} error={errors.first} onChange={(e) => setV({ ...v, first: e.target.value })} />
        <FormField label="Last name" autoComplete="family-name" value={v.last} onChange={(e) => setV({ ...v, last: e.target.value })} />
      </div>
      <FormField label="Email" type="email" autoComplete="email" required value={v.email} error={errors.email} onChange={(e) => setV({ ...v, email: e.target.value })} />
      <FormField
        label="Password"
        type="password"
        autoComplete="new-password"
        required
        hint="At least 8 characters, with a letter and a number."
        value={v.password}
        error={errors.password}
        onChange={(e) => setV({ ...v, password: e.target.value })}
      />
      <label className="flex items-start gap-3 text-[0.92rem] text-ink-soft">
        <input type="checkbox" checked={v.marketing} onChange={(e) => setV({ ...v, marketing: e.target.checked })} className="mt-1 size-4 accent-[var(--color-rose)]" />
        Email me about new prints and restocks.
      </label>
      {done && <NotConnected action="registered" shopifyPath="/account/register" />}
      <button type="submit" className={cn(btn.base, btn.primary, "w-full py-4")}>
        Create account
      </button>
      <p className="text-center text-[0.92rem] text-ink-soft">
        Already have an account?{" "}
        <Link href="/account/login" className="text-ink underline underline-offset-4">
          Sign in
        </Link>
      </p>
    </form>
  );
}

export function ForgotForm() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const { form, focus } = useFocusFirstError();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!EMAIL_RE.test(email.trim())) {
      setError("Enter the email address on your account.");
      return focus();
    }
    setError(null);
    setDone(true);
  };

  return (
    <form ref={form} onSubmit={submit} noValidate className="space-y-5">
      <FormField label="Email" type="email" autoComplete="email" required value={email} error={error} onChange={(e) => setEmail(e.target.value)} />
      {done && <NotConnected action="sent a reset link" shopifyPath="/account/login#recover" />}
      <button type="submit" className={cn(btn.base, btn.primary, "w-full py-4")}>
        Send reset link
      </button>
      <p className="text-center text-[0.92rem]">
        <Link href="/account/login" className="underline underline-offset-4">
          Back to sign in
        </Link>
      </p>
    </form>
  );
}
