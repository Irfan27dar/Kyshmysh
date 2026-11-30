"use client";

import Image from "next/image";
import Link from "next/link";
import { useStore } from "@/components/store/StoreProvider";
import { BagIcon, HeartIcon, UserIcon } from "@/components/ui/Icons";
import { btn } from "@/components/ui/styles";
import { cn, formatPrice } from "@/lib/format";
import { site } from "@/lib/site";

/** Demo account state: shows only what this device knows. Orders and profile need the Shopify Customer Account API. */
export function AccountOverview() {
  const { cartCount, subtotal, wishlist, recentlyViewed, ready } = useStore();
  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_2fr]">
      <aside className="h-fit rounded-[8px] border border-gold/40 bg-gold-soft/25 p-6">
        <span className="grid size-12 place-items-center rounded-full bg-cream">
          <UserIcon />
        </span>
        <h2 className="mt-4 font-display text-[1.6rem]">You’re browsing as a guest</h2>
        <p className="mt-2 text-[0.93rem] leading-relaxed text-ink-soft">
          Sign-in isn’t connected to this new site yet, so profile details and order history aren’t shown here. Your bag and wishlist are saved on this device.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link href="/account/login" className={cn(btn.base, btn.primary, btn.small)}>
            Sign in
          </Link>
          <Link href="/account/register" className={cn(btn.base, btn.outline, btn.small)}>
            Create account
          </Link>
        </div>
        <p className="mt-5 text-[0.85rem] text-ink-soft">
          Looking for an order? Check your confirmation email, view your account on{" "}
          <a href={`${site.checkoutHost}/account`} className="underline underline-offset-4">
            kyshmysh.com
          </a>
          , or email{" "}
          <a href={`mailto:${site.email}`} className="underline underline-offset-4">
            {site.email}
          </a>
          .
        </p>
      </aside>

      <div className="grid gap-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <Link href="/cart" className="group rounded-[8px] border border-line bg-white/60 p-6 transition-colors hover:border-ink">
            <BagIcon />
            <p className="mt-4 font-display text-[1.5rem]">Your bag</p>
            <p className="text-[0.92rem] text-ink-soft">
              {ready ? (cartCount ? `${cartCount} ${cartCount === 1 ? "item" : "items"} · ${formatPrice(subtotal)}` : "Empty") : "…"}
            </p>
          </Link>
          <Link href="/wishlist" className="group rounded-[8px] border border-line bg-white/60 p-6 transition-colors hover:border-ink">
            <HeartIcon />
            <p className="mt-4 font-display text-[1.5rem]">Wishlist</p>
            <p className="text-[0.92rem] text-ink-soft">{ready ? (wishlist.length ? `${wishlist.length} saved` : "Nothing saved yet") : "…"}</p>
          </Link>
        </div>

        <section className="rounded-[8px] border border-line bg-white/60 p-6">
          <h2 className="font-display text-[1.5rem]">Recently viewed</h2>
          {ready && recentlyViewed.length ? (
            <ul className="mt-5 grid grid-cols-3 gap-4 sm:grid-cols-4 md:grid-cols-6">
              {recentlyViewed.slice(0, 6).map((p) => (
                <li key={p.handle}>
                  <Link href={`/products/${p.handle}`} className="group block">
                    <div className="relative aspect-[3/4] overflow-hidden rounded-[4px] bg-sand">
                      {p.image && <Image src={p.image} alt={p.title} fill sizes="120px" className="object-cover" />}
                    </div>
                    <p className="mt-1.5 truncate text-[0.82rem] group-hover:underline">{p.title}</p>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-[0.92rem] text-ink-soft">
              Pieces you look at will appear here.{" "}
              <Link href="/collections" className="underline underline-offset-4">
                Start browsing
              </Link>
            </p>
          )}
        </section>

        <section className="grid gap-3 rounded-[8px] border border-line bg-white/60 p-6 text-[0.92rem] sm:grid-cols-3">
          <Link href="/pages/shipping-policy" className="underline underline-offset-4">
            Shipping policy
          </Link>
          <Link href="/pages/refund-exchange-policy" className="underline underline-offset-4">
            Refunds &amp; exchanges
          </Link>
          <Link href="/pages/contact-us" className="underline underline-offset-4">
            Contact us
          </Link>
        </section>
      </div>
    </div>
  );
}
