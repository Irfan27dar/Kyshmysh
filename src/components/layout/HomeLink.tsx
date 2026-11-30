"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export const RESET_HERO_EVENT = "ky:reset-hero";

/**
 * The logo link. From any other page it navigates home (the new page starts at the hero).
 * On the homepage itself it scrolls back to the top and tells the hero to reset to its first look.
 */
export function HomeLink({ className, children }: { className?: string; children: React.ReactNode }) {
  const pathname = usePathname();
  return (
    <Link
      href="/"
      aria-label="Kyshmysh — home"
      className={className}
      onClick={(e) => {
        if (pathname !== "/") return;
        e.preventDefault();
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
        if (window.location.hash) window.history.replaceState(null, "", "/");
        window.dispatchEvent(new Event(RESET_HERO_EVENT));
      }}
    >
      {children}
    </Link>
  );
}
