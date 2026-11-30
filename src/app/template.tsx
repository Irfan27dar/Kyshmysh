"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

// Module state survives between navigations on the client: the very first page (server-rendered)
// shows immediately; every page after that fades and rises in.
let hasMounted = false;

/**
 * Re-mounts on every path change so each new page arrives with a short fade and rise.
 * Pure CSS (see .page-enter in globals.css) so it starts the instant the page is inserted,
 * even while a heavy page is still mounting. Header and footer live in the layout and stay still.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const animateIn = hasMounted;
  useEffect(() => {
    hasMounted = true;
  }, [pathname]);
  return (
    <div key={pathname} className={animateIn ? "page-enter" : undefined}>
      {children}
    </div>
  );
}
