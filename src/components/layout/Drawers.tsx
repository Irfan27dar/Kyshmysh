"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useId, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useStore } from "@/components/store/StoreProvider";
import { Drawer } from "@/components/ui/Drawer";
import { ArrowRight, ChevronDown, InstagramIcon, SearchIcon } from "@/components/ui/Icons";
import { btn } from "@/components/ui/styles";
import { formatPrice, cn } from "@/lib/format";
import { megaMenu, site } from "@/lib/site";
import type { ProductSummary } from "@/lib/types";
import { QuantityStepper } from "@/components/product/QuantityStepper";
import { FreeShippingMeter } from "@/components/product/FreeShippingMeter";

export function Drawers() {
  const { drawer, closeDrawer } = useStore();
  const pathname = usePathname();
  // Close any drawer after navigation.
  useEffect(() => {
    closeDrawer();
  }, [pathname, closeDrawer]);
  return (
    <>
      <MenuDrawer open={drawer === "menu"} onClose={closeDrawer} />
      <SearchDrawer open={drawer === "search"} onClose={closeDrawer} />
      <CartDrawer open={drawer === "cart"} onClose={closeDrawer} />
    </>
  );
}

function MenuDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [expanded, setExpanded] = useState<string | null>(megaMenu[0].title);
  const id = useId();
  return (
    <Drawer open={open} onClose={onClose} title="Menu" side="left" widthClass="w-[88vw] max-w-[400px]" labelId={`${id}-menu`}>
      <nav aria-label="Mobile" className="px-5 py-4">
        <Link href="/collections/all?sort=newest" className="block border-b border-line py-4 font-display text-[1.5rem]" data-autofocus>
          New in
        </Link>
        {megaMenu.map((group) => {
          const isOpen = expanded === group.title;
          const panelId = `${id}-${group.title.replace(/\W/g, "")}`;
          return (
            <div key={group.title} className="border-b border-line">
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setExpanded(isOpen ? null : group.title)}
                className="flex w-full items-center justify-between py-4 text-left font-display text-[1.5rem]"
              >
                {group.title}
                <ChevronDown className={cn("transition-transform duration-300", isOpen && "rotate-180")} />
              </button>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.ul
                    id={panelId}
                    key="panel"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                    className="grid gap-3 overflow-hidden pl-1"
                  >
                    {group.links.map((l) => (
                      <li key={l.href}>
                        <Link href={l.href} className="text-[1rem] text-ink-soft hover:text-rose-deep">
                          {l.label}
                        </Link>
                      </li>
                    ))}
                    <li aria-hidden className="h-2" />
                  </motion.ul>
                )}
              </AnimatePresence>
            </div>
          );
        })}
        <ul className="mt-6 grid gap-3 text-[0.95rem]">
          {[
            ["Journal", "/blogs/news"],
            ["About us", "/pages/about-us"],
            ["My account", "/account"],
            ["Wishlist", "/wishlist"],
            ["Contact us", "/pages/contact-us"],
          ].map(([label, href]) => (
            <li key={href}>
              <Link href={href} className="text-ink hover:text-rose-deep">
                {label}
              </Link>
            </li>
          ))}
        </ul>
        <a
          href={site.instagram.url}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-8 inline-flex items-center gap-2 text-[0.85rem] text-ink-soft hover:text-rose-deep"
        >
          <InstagramIcon width={18} height={18} /> {site.instagram.handle}
        </a>
      </nav>
    </Drawer>
  );
}

type SearchResult = { products: ProductSummary[]; collections: { handle: string; title: string; count: number }[]; total: number };
const popular = ["Kaftan", "Kimono", "Maxi dress", "Pyjamas", "Tote bag", "Earrings"];

function SearchDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [fetchState, setState] = useState<"loading" | "done" | "error">("loading");
  const [res, setRes] = useState<SearchResult | null>(null);
  const id = useId();
  const tooShort = q.trim().length < 2;
  const state = tooShort ? "idle" : fetchState;

  const onQuery = (value: string) => {
    setQ(value);
    if (value.trim().length >= 2) setState("loading");
    else setRes(null);
  };

  useEffect(() => {
    const term = q.trim();
    if (term.length < 2) return;
    const ctrl = new AbortController();
    const t = window.setTimeout(async () => {
      try {
        const r = await fetch(`/api/search?q=${encodeURIComponent(term)}`, { signal: ctrl.signal });
        if (!r.ok) throw new Error(String(r.status));
        setRes(await r.json());
        setState("done");
      } catch (e) {
        if ((e as Error).name !== "AbortError") setState("error");
      }
    }, 180);
    return () => {
      ctrl.abort();
      window.clearTimeout(t);
    };
  }, [q]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const term = q.trim();
    if (term) router.push(`/search?q=${encodeURIComponent(term)}`);
  };

  return (
    <Drawer open={open} onClose={onClose} title="Search" side="top" labelId={`${id}-search`}>
      <div className="mx-auto w-full max-w-4xl px-5 py-6 sm:px-6">
        <form role="search" onSubmit={submit} className="relative">
          <label htmlFor={`${id}-q`} className="sr-only">
            Search products
          </label>
          <SearchIcon className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
          <input
            id={`${id}-q`}
            data-autofocus
            type="search"
            value={q}
            onChange={(e) => onQuery(e.target.value)}
            placeholder="Search kaftans, kimonos, prints…"
            autoComplete="off"
            aria-describedby={`${id}-status`}
            className="w-full rounded-full border border-line bg-white py-4 pl-12 pr-28 text-[1.05rem] focus:border-ink focus:outline-none [&::-webkit-search-cancel-button]:hidden"
          />
          <button type="submit" className={cn(btn.base, btn.primary, "absolute right-1.5 top-1/2 -translate-y-1/2 !px-5 !py-2.5")}>
            Search
          </button>
        </form>
        <p id={`${id}-status`} className="sr-only" aria-live="polite">
          {state === "done" && res ? `${res.total} products found` : state === "loading" ? "Searching" : ""}
        </p>

        {state === "idle" && (
          <div className="mt-6">
            <p className="text-[0.72rem] uppercase tracking-[0.2em] text-muted">Popular searches</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {popular.map((p) => (
                <button key={p} type="button" onClick={() => onQuery(p)} className="rounded-full border border-line px-4 py-2 text-[0.88rem] hover:border-ink">
                  {p}
                </button>
              ))}
            </div>
          </div>
        )}
        {state === "loading" && !res && <p className="mt-6 text-muted">Searching…</p>}
        {state === "error" && <p className="mt-6 text-error">Search is unavailable right now. Please try again.</p>}
        {res && state !== "error" && state !== "idle" && (
          <div className={cn("mt-6 transition-opacity", state === "loading" && "opacity-60")}>
            {res.collections.length > 0 && (
              <div className="mb-5 flex flex-wrap gap-2">
                {res.collections.map((c) => (
                  <Link key={c.handle} href={`/collections/${c.handle}`} className="rounded-full bg-sand px-4 py-2 text-[0.88rem] hover:bg-linen">
                    {c.title} <span className="text-muted">({c.count})</span>
                  </Link>
                ))}
              </div>
            )}
            {res.products.length ? (
              <>
                <ul className="grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-3 md:grid-cols-6">
                  {res.products.map((p) => (
                    <li key={p.handle}>
                      <Link href={`/products/${p.handle}`} className="group block">
                        <div className="relative aspect-[3/4] overflow-hidden rounded-[4px] bg-sand">
                          {p.image && (
                            <Image src={p.image.src} alt={p.image.alt} fill sizes="160px" className="object-cover transition-transform duration-500 group-hover:scale-105" />
                          )}
                        </div>
                        <p className="mt-2 font-display text-[1.02rem] leading-tight group-hover:underline">{p.title}</p>
                        <p className="text-[0.82rem] text-ink-soft">{formatPrice(p.price)}</p>
                      </Link>
                    </li>
                  ))}
                </ul>
                <Link href={`/search?q=${encodeURIComponent(q.trim())}`} className={cn(btn.base, btn.outline, "mt-6")}>
                  See all {res.total} results <ArrowRight width={16} height={16} />
                </Link>
              </>
            ) : (
              <p className="text-ink-soft">
                No products match “{q.trim()}”. Try a print name, or browse{" "}
                <Link href="/collections" className="underline underline-offset-4">
                  all collections
                </Link>
                .
              </p>
            )}
          </div>
        )}
      </div>
    </Drawer>
  );
}

function CartDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { cart, subtotal, updateQuantity, removeFromCart, ready } = useStore();
  const id = useId();
  const count = cart.reduce((n, l) => n + l.quantity, 0);
  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={count ? `Your bag (${count})` : "Your bag"}
      labelId={`${id}-cart`}
      footer={
        cart.length ? (
          <div>
            <div className="flex items-baseline justify-between">
              <span className="text-[0.8rem] uppercase tracking-[0.16em]">Subtotal</span>
              <span className="font-display text-[1.6rem]">{formatPrice(subtotal)}</span>
            </div>
            <p className="mt-1 text-[0.82rem] text-muted">Delivery and any discount codes are calculated at checkout.</p>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <Link href="/cart" className={cn(btn.base, btn.outline, "!px-4")}>
                View bag
              </Link>
              <Link href="/checkout" className={cn(btn.base, btn.primary, "!px-4")}>
                Checkout
              </Link>
            </div>
          </div>
        ) : undefined
      }
    >
      {!ready ? (
        <p className="p-6 text-muted">Loading your bag…</p>
      ) : cart.length === 0 ? (
        <div className="flex h-full flex-col items-center justify-center px-8 py-16 text-center">
          <p className="font-display text-[1.8rem]">Your bag is empty</p>
          <p className="mt-2 text-ink-soft">Find a print that feels like you.</p>
          <Link href="/collections/all?sort=newest" className={cn(btn.base, btn.primary, "mt-6")} data-autofocus>
            Shop new in
          </Link>
          <Link href="/wishlist" className="mt-4 text-[0.9rem] underline underline-offset-4">
            View your wishlist
          </Link>
        </div>
      ) : (
        <div className="px-5 py-5 sm:px-6">
          <FreeShippingMeter subtotal={subtotal} />
          <ul className="mt-5 divide-y divide-line">
            {cart.map((line) => (
              <li key={line.variantId} className="flex gap-4 py-4">
                <Link href={`/products/${line.handle}`} className="relative h-[120px] w-[90px] shrink-0 overflow-hidden rounded-[4px] bg-sand">
                  {line.image && <Image src={line.image} alt={line.title} fill sizes="90px" className="object-cover" />}
                </Link>
                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex justify-between gap-3">
                    <Link href={`/products/${line.handle}`} className="font-display text-[1.12rem] leading-tight hover:underline">
                      {line.title}
                    </Link>
                    <span className="shrink-0 text-[0.92rem]">{formatPrice(line.price * line.quantity)}</span>
                  </div>
                  {line.variantTitle && line.variantTitle !== "Default" && (
                    <p className="mt-1 text-[0.82rem] text-muted">{line.variantTitle}</p>
                  )}
                  <div className="mt-auto flex items-center justify-between pt-3">
                    <QuantityStepper
                      value={line.quantity}
                      onChange={(n) => updateQuantity(line.variantId, n)}
                      label={line.title}
                      size="sm"
                    />
                    <button type="button" onClick={() => removeFromCart(line.variantId)} className="text-[0.8rem] text-muted underline underline-offset-4 hover:text-ink">
                      Remove
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Drawer>
  );
}
