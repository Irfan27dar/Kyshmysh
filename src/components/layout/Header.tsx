"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { useStore } from "@/components/store/StoreProvider";
import { megaMenu, primaryNav, site } from "@/lib/site";
import { BagIcon, ChevronDown, HeartIcon, MenuIcon, SearchIcon, UserIcon } from "@/components/ui/Icons";
import { container } from "@/components/ui/styles";
import { cn } from "@/lib/format";

const announcements = [
  `Free UAE delivery on orders over AED ${site.freeShippingThreshold}`,
  "UAE orders delivered within 2 days — usually next day",
  "Small-batch prints, hand block printed in cotton",
];

function AnnouncementBar() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduce = useReducedMotion();
  useEffect(() => {
    if (paused || reduce) return;
    const t = window.setInterval(() => setI((n) => (n + 1) % announcements.length), 5000);
    return () => window.clearInterval(t);
  }, [paused, reduce]);
  return (
    <div
      className="bg-ink text-cream"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className={`${container} flex h-9 items-center justify-center text-center text-[0.66rem] uppercase tracking-[0.1em] sm:text-[0.72rem] sm:tracking-[0.2em]`}>
        <p aria-live="off" className="relative h-4 w-full overflow-hidden">
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={i}
              className="absolute inset-0 truncate"
              initial={reduce ? { opacity: 0 } : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: -8 }}
              transition={{ duration: 0.35 }}
            >
              <Link href="/pages/shipping-policy" className="hover:text-gold-soft">
                {announcements[i]}
              </Link>
            </motion.span>
          </AnimatePresence>
        </p>
      </div>
    </div>
  );
}

function CountBadge({ n, label }: { n: number; label: string }) {
  if (!n) return null;
  return (
    <motion.span
      key={n}
      initial={{ scale: 0.5 }}
      animate={{ scale: 1 }}
      transition={{ type: "spring", stiffness: 600, damping: 20 }}
      className="absolute -right-0.5 -top-0.5 grid min-w-[18px] place-items-center rounded-full bg-rose px-1 text-[0.65rem] font-semibold leading-[18px] text-white"
      aria-label={label}
    >
      {n}
    </motion.span>
  );
}

export function Header() {
  const { cartCount, wishlist, ready, openDrawer } = useStore();
  const pathname = usePathname();
  const [megaOpen, setMegaOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const closeTimer = useRef<number | undefined>(undefined);
  const reduce = useReducedMotion();

  // Close the mega menu after navigation (adjusting state during render, not in an effect).
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setMegaOpen(false);
  }
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => {
    if (!megaOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMegaOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [megaOpen]);

  const openMega = () => {
    window.clearTimeout(closeTimer.current);
    setMegaOpen(true);
  };
  const closeMegaSoon = () => {
    closeTimer.current = window.setTimeout(() => setMegaOpen(false), 140);
  };

  const iconBtn = "relative grid size-11 place-items-center rounded-full text-ink transition-colors hover:bg-sand";
  const savedCount = ready ? wishlist.length : 0;
  const bagCount = ready ? cartCount : 0;

  return (
    <>
      <AnnouncementBar />
      <header
        className={cn(
          "sticky top-0 z-50 border-b bg-cream/95 backdrop-blur-md transition-[border-color,box-shadow] duration-300",
          scrolled ? "border-line shadow-[0_6px_24px_-18px_rgba(35,35,35,0.35)]" : "border-transparent",
        )}
        onMouseLeave={closeMegaSoon}
      >
        <div className={`${container} grid h-[68px] grid-cols-[1fr_auto_1fr] items-center lg:h-[78px] lg:grid-cols-[auto_1fr_auto] lg:gap-8`}>
          {/* Mobile: menu + search */}
          <div className="flex items-center gap-0.5 lg:hidden">
            <button type="button" className={iconBtn} onClick={() => openDrawer("menu")} aria-label="Open menu">
              <MenuIcon />
            </button>
            <button type="button" className={iconBtn} onClick={() => openDrawer("search")} aria-label="Search">
              <SearchIcon />
            </button>
          </div>

          <Link href="/" className="justify-self-center lg:justify-self-start" aria-label="Kyshmysh — home">
            <Image src="/brand/logo.png" alt="Kyshmysh" width={368} height={137} priority className="h-11 w-auto lg:h-[52px]" />
          </Link>

          {/* Desktop nav */}
          <nav aria-label="Primary" className="hidden justify-center lg:flex">
            <ul className="flex items-center gap-1 xl:gap-2">
              <li>
                <button
                  type="button"
                  aria-expanded={megaOpen}
                  aria-controls="mega-menu"
                  onClick={() => setMegaOpen((o) => !o)}
                  onMouseEnter={openMega}
                  className="inline-flex items-center gap-1 rounded-full px-3 py-2 text-[0.8rem] font-medium uppercase tracking-[0.16em] text-ink hover:text-rose-deep"
                >
                  Shop <ChevronDown width={15} height={15} className={cn("transition-transform", megaOpen && "rotate-180")} />
                </button>
              </li>
              {primaryNav.map((item, idx) => {
                const active = pathname === item.href.split("?")[0];
                return (
                  <li key={item.href} className={idx > 3 ? "hidden xl:list-item" : undefined}>
                    <Link
                      href={item.href}
                      onMouseEnter={closeMegaSoon}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "relative rounded-full px-3 py-2 text-[0.8rem] font-medium uppercase tracking-[0.16em] transition-colors hover:text-rose-deep",
                        active ? "text-rose-deep" : "text-ink",
                      )}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
              <li className="hidden xl:list-item">
                <Link href="/blogs/news" className="rounded-full px-3 py-2 text-[0.8rem] font-medium uppercase tracking-[0.16em] text-ink hover:text-rose-deep">
                  Journal
                </Link>
              </li>
            </ul>
          </nav>

          {/* Actions */}
          <div className="flex items-center justify-end gap-0.5">
            <button type="button" className={cn(iconBtn, "hidden lg:grid")} onClick={() => openDrawer("search")} aria-label="Search">
              <SearchIcon />
            </button>
            <Link href="/account" className={cn(iconBtn, "hidden sm:grid")} aria-label="Account">
              <UserIcon />
            </Link>
            <Link href="/wishlist" className={iconBtn} aria-label={`Wishlist${savedCount ? `, ${savedCount} saved` : ""}`}>
              <HeartIcon />
              <CountBadge n={savedCount} label={`${savedCount} saved`} />
            </Link>
            <button type="button" className={iconBtn} onClick={() => openDrawer("cart")} aria-label={`Bag${bagCount ? `, ${bagCount} items` : ", empty"}`}>
              <BagIcon />
              <CountBadge n={bagCount} label={`${bagCount} in bag`} />
            </button>
          </div>
        </div>

        {/* Mega menu */}
        <AnimatePresence>
          {megaOpen && (
            <motion.div
              id="mega-menu"
              onMouseEnter={openMega}
              onMouseLeave={closeMegaSoon}
              initial={reduce ? { opacity: 0 } : { opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, transition: { duration: 0.15 } }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-x-0 top-full hidden border-b border-line bg-cream lg:block"
            >
              <div className={`${container} grid grid-cols-[repeat(4,1fr)_1.25fr] gap-10 py-10`}>
                {megaMenu.map((group) => (
                  <div key={group.title}>
                    <Link href={group.href} className="font-display text-[1.35rem] text-ink hover:text-rose-deep">
                      {group.title}
                    </Link>
                    <ul className="mt-4 space-y-2.5">
                      {group.links.map((l) => (
                        <li key={l.href}>
                          <Link href={l.href} className="text-[0.92rem] text-ink-soft transition-colors hover:text-rose-deep">
                            {l.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
                <Link href="/collections/kimonos" className="group relative block overflow-hidden rounded-[4px]">
                  <Image
                    src="/images/kimono-doorway.webp"
                    alt="Model in a pink block-printed Kyshmysh kimono dress in Al Seef, Dubai"
                    width={480}
                    height={320}
                    sizes="320px"
                    className="h-[260px] w-full object-cover object-[50%_35%] transition-transform duration-700 group-hover:scale-105"
                  />
                  <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/70 to-transparent p-5 text-cream">
                    <span className="block font-display text-2xl">Kimonos</span>
                    <span className="text-[0.75rem] uppercase tracking-[0.18em]">Shop the edit →</span>
                  </span>
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </>
  );
}
