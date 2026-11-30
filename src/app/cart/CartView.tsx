"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useStore } from "@/components/store/StoreProvider";
import { QuantityStepper } from "@/components/product/QuantityStepper";
import { FreeShippingMeter } from "@/components/product/FreeShippingMeter";
import { BagIcon } from "@/components/ui/Icons";
import { btn } from "@/components/ui/styles";
import { cn, formatPrice } from "@/lib/format";
import { site } from "@/lib/site";

export function CartView() {
  const { cart, subtotal, updateQuantity, removeFromCart, ready } = useStore();
  const reduce = useReducedMotion();

  if (!ready) return <p className="py-16 text-center text-muted">Loading your bag…</p>;

  if (!cart.length) {
    return (
      <div className="mx-auto max-w-md py-16 text-center">
        <span className="mx-auto grid size-16 place-items-center rounded-full bg-sand">
          <BagIcon width={28} height={28} />
        </span>
        <p className="mt-6 font-display text-[2rem]">Your bag is empty</p>
        <p className="mt-2 text-ink-soft">Bold prints and easy cotton shapes are waiting.</p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link href="/collections/all?sort=newest" className={cn(btn.base, btn.primary)}>
            Shop new in
          </Link>
          <Link href="/wishlist" className={cn(btn.base, btn.outline)}>
            Your wishlist
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-12 lg:grid-cols-[1.6fr_1fr] lg:gap-16">
      <section aria-labelledby="bag-items">
        <h2 id="bag-items" className="sr-only">
          Items in your bag
        </h2>
        <div className="hidden grid-cols-[1fr_140px_100px] border-b border-line pb-3 text-[0.72rem] uppercase tracking-[0.18em] text-muted sm:grid">
          <span>Product</span>
          <span>Quantity</span>
          <span className="text-right">Total</span>
        </div>
        <ul className="divide-y divide-line">
          <AnimatePresence initial={false}>
            {cart.map((line) => (
              <motion.li
                key={line.variantId}
                layout={!reduce}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.25 }}
                className="grid grid-cols-[96px_1fr] gap-4 py-6 sm:grid-cols-[1fr_140px_100px] sm:items-center"
              >
                <div className="flex gap-4 sm:items-center">
                  <Link href={`/products/${line.handle}`} className="relative h-[128px] w-[96px] shrink-0 overflow-hidden rounded-[4px] bg-sand">
                    {line.image && <Image src={line.image} alt={line.title} fill sizes="96px" className="object-cover" />}
                  </Link>
                  <div className="hidden sm:block">
                    <Link href={`/products/${line.handle}`} className="font-display text-[1.3rem] leading-tight hover:underline">
                      {line.title}
                    </Link>
                    {line.variantTitle && <p className="mt-1 text-[0.85rem] text-muted">{line.variantTitle}</p>}
                    <p className="mt-1 text-[0.85rem] text-ink-soft">{formatPrice(line.price)}</p>
                    <button type="button" onClick={() => removeFromCart(line.variantId)} className="mt-2 text-[0.8rem] text-muted underline underline-offset-4 hover:text-ink">
                      Remove
                    </button>
                  </div>
                </div>
                <div className="flex flex-col gap-3 sm:contents">
                  <div className="sm:hidden">
                    <Link href={`/products/${line.handle}`} className="font-display text-[1.2rem] leading-tight">
                      {line.title}
                    </Link>
                    {line.variantTitle && <p className="text-[0.85rem] text-muted">{line.variantTitle}</p>}
                    <p className="text-[0.9rem]">{formatPrice(line.price * line.quantity)}</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <QuantityStepper value={line.quantity} onChange={(n) => updateQuantity(line.variantId, n)} label={line.title} size="sm" />
                    <button type="button" onClick={() => removeFromCart(line.variantId)} className="text-[0.8rem] text-muted underline underline-offset-4 sm:hidden">
                      Remove
                    </button>
                  </div>
                  <p className="hidden text-right text-[0.95rem] sm:block">{formatPrice(line.price * line.quantity)}</p>
                </div>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
        <Link href="/collections" className="mt-6 inline-block text-[0.9rem] underline underline-offset-4">
          ← Continue shopping
        </Link>
      </section>

      <aside aria-labelledby="summary-title" className="h-fit rounded-[8px] border border-line bg-white/60 p-6 lg:sticky lg:top-28">
        <h2 id="summary-title" className="font-display text-[1.7rem]">
          Order summary
        </h2>
        <div className="mt-5">
          <FreeShippingMeter subtotal={subtotal} />
        </div>
        <dl className="mt-6 space-y-3 text-[0.95rem]">
          <div className="flex justify-between">
            <dt>Subtotal</dt>
            <dd>{formatPrice(subtotal)}</dd>
          </div>
          <div className="flex justify-between text-ink-soft">
            <dt>UAE delivery</dt>
            <dd>{subtotal > site.freeShippingThreshold ? "Free" : `From ${formatPrice(16)}`}</dd>
          </div>
        </dl>
        <p className="mt-4 text-[0.82rem] leading-relaxed text-muted">
          Exact delivery is calculated at checkout by emirate. Discount codes, if you have one, are entered at checkout.
        </p>
        <Link href="/checkout" className={cn(btn.base, btn.primary, "mt-6 w-full py-4")}>
          Checkout · {formatPrice(subtotal)}
        </Link>
        <p className="mt-4 text-center text-[0.78rem] text-muted">
          <Link href="/pages/shipping-policy" className="underline underline-offset-2">
            Shipping
          </Link>{" "}
          ·{" "}
          <Link href="/pages/refund-exchange-policy" className="underline underline-offset-2">
            Exchanges
          </Link>
        </p>
      </aside>
    </div>
  );
}
