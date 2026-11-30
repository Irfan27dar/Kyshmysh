"use client";

import Link from "next/link";
import { btn, container } from "@/components/ui/styles";
import { cn } from "@/lib/format";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <section className={`${container} py-24 text-center`}>
      <h1 className="font-display text-[2.6rem]">Something went wrong</h1>
      <p className="mx-auto mt-3 max-w-md text-ink-soft">Sorry — this page didn’t load properly. Your bag and wishlist are safe.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button type="button" onClick={reset} className={cn(btn.base, btn.primary)}>
          Try again
        </button>
        <Link href="/" className={cn(btn.base, btn.outline)}>
          Back to home
        </Link>
      </div>
    </section>
  );
}
