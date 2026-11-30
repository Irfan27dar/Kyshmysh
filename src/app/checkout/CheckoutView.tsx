"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { checkoutUrl, useStore } from "@/components/store/StoreProvider";
import { btn } from "@/components/ui/styles";
import { CheckIcon } from "@/components/ui/Icons";
import { cn, formatPrice } from "@/lib/format";
import { site } from "@/lib/site";

/**
 * Checkout hands the bag to the live Shopify store via a cart permalink
 * (https://www.kyshmysh.com/cart/{variantId}:{qty},…), which opens Shopify's own checkout.
 * This site never collects addresses or payment details, and never marks an order as placed.
 */
export function CheckoutView() {
  const { cart, subtotal, ready } = useStore();
  const [leaving, setLeaving] = useState(false);

  if (!ready) return <p className="py-16 text-center text-muted">Loading your bag…</p>;
  if (!cart.length) {
    return (
      <div className="mx-auto max-w-md py-16 text-center">
        <p className="font-display text-[2rem]">There’s nothing to check out yet</p>
        <p className="mt-2 text-ink-soft">Add a piece to your bag first.</p>
        <Link href="/collections/all?sort=newest" className={cn(btn.base, btn.primary, "mt-7")}>
          Shop new in
        </Link>
      </div>
    );
  }

  const href = checkoutUrl(site.checkoutHost, cart);
  const steps = ["Review your bag", "Delivery details & payment on our secure Shopify checkout", "Confirmation once your order is placed"];

  return (
    <div className="grid gap-12 lg:grid-cols-[1.3fr_1fr] lg:gap-16">
      <section>
        <ol className="space-y-4">
          {steps.map((s, i) => (
            <li key={s} className="flex items-start gap-4">
              <span className={cn("grid size-8 shrink-0 place-items-center rounded-full text-[0.85rem]", i === 0 ? "bg-ink text-cream" : "border border-line text-ink-soft")}>
                {i === 0 ? <CheckIcon width={16} height={16} /> : i + 1}
              </span>
              <span className={cn("pt-1", i === 0 ? "text-ink" : "text-ink-soft")}>{s}</span>
            </li>
          ))}
        </ol>

        <div className="mt-10 rounded-[8px] border border-line bg-white/60 p-6">
          <h2 className="font-display text-[1.6rem]">Secure payment on kyshmysh.com</h2>
          <p className="mt-3 leading-relaxed text-ink-soft">
            You’ll continue to the Kyshmysh store’s Shopify checkout with the items below already in your bag. Delivery address, delivery charge and payment are
            completed there — this page doesn’t ask for or store any payment details. Your order is only placed once you complete it on the checkout.
          </p>
          <ul className="mt-5 space-y-2 text-[0.92rem] text-ink-soft">
            <li>• Free UAE delivery on orders over {formatPrice(site.freeShippingThreshold)}; otherwise from {formatPrice(16)} depending on the emirate.</li>
            <li>• International delivery: please contact us before ordering so we can confirm shipping charges.</li>
            <li>• Have a discount code? Enter it on the checkout.</li>
          </ul>
          <a
            href={href}
            onClick={() => setLeaving(true)}
            className={cn(btn.base, btn.primary, "mt-7 w-full py-4 sm:w-auto")}
            aria-describedby="checkout-note"
          >
            {leaving ? "Opening secure checkout…" : `Continue to secure checkout · ${formatPrice(subtotal)}`}
          </a>
          <p id="checkout-note" className="mt-3 text-[0.8rem] text-muted">
            Opens the Kyshmysh Shopify checkout in this tab. Your bag here stays saved until you clear it.
          </p>
        </div>
        <p className="mt-6 text-[0.9rem] text-ink-soft">
          Questions before you order? Email{" "}
          <a href={`mailto:${site.email}`} className="underline underline-offset-4">
            {site.email}
          </a>{" "}
          or call{" "}
          <a href={`tel:${site.phone}`} className="underline underline-offset-4">
            {site.phoneDisplay}
          </a>
          .
        </p>
      </section>

      <aside aria-labelledby="co-summary" className="h-fit rounded-[8px] bg-sand/60 p-6 lg:sticky lg:top-28">
        <div className="flex items-baseline justify-between">
          <h2 id="co-summary" className="font-display text-[1.6rem]">
            Your order
          </h2>
          <Link href="/cart" className="text-[0.85rem] underline underline-offset-4">
            Edit bag
          </Link>
        </div>
        <ul className="mt-5 divide-y divide-line">
          {cart.map((l) => (
            <li key={l.variantId} className="flex gap-4 py-4">
              <div className="relative h-[84px] w-[64px] shrink-0 overflow-hidden rounded-[4px] bg-linen">
                {l.image && <Image src={l.image} alt={l.title} fill sizes="64px" className="object-cover" />}
                <span className="absolute -right-0 -top-0 grid min-w-5 place-items-center rounded-bl-md bg-ink px-1 text-[0.7rem] leading-5 text-cream">{l.quantity}</span>
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-display text-[1.1rem] leading-tight">{l.title}</p>
                {l.variantTitle && <p className="text-[0.82rem] text-muted">{l.variantTitle}</p>}
              </div>
              <p className="text-[0.92rem]">{formatPrice(l.price * l.quantity)}</p>
            </li>
          ))}
        </ul>
        <dl className="mt-4 space-y-2 border-t border-line pt-4 text-[0.95rem]">
          <div className="flex justify-between">
            <dt>Subtotal</dt>
            <dd>{formatPrice(subtotal)}</dd>
          </div>
          <div className="flex justify-between text-ink-soft">
            <dt>Delivery</dt>
            <dd>{subtotal > site.freeShippingThreshold ? "Free (UAE)" : "Calculated at checkout"}</dd>
          </div>
        </dl>
      </aside>
    </div>
  );
}
