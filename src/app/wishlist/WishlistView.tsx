"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useStore } from "@/components/store/StoreProvider";
import { HeartIcon } from "@/components/ui/Icons";
import { btn } from "@/components/ui/styles";
import { cn, formatPrice } from "@/lib/format";

export function WishlistView() {
  const { wishlist, removeSaved, addToCart, ready, notify } = useStore();
  const reduce = useReducedMotion();

  if (!ready) return <p className="py-16 text-center text-muted">Loading your wishlist…</p>;

  if (!wishlist.length) {
    return (
      <div className="mx-auto max-w-md py-16 text-center">
        <span className="mx-auto grid size-16 place-items-center rounded-full bg-blush text-rose">
          <HeartIcon width={28} height={28} />
        </span>
        <p className="mt-6 font-display text-[2rem]">Nothing saved yet</p>
        <p className="mt-2 text-ink-soft">Tap the heart on any piece to keep it here while you decide.</p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link href="/collections/all?sort=newest" className={cn(btn.base, btn.primary)}>
            Shop new in
          </Link>
          <Link href="/collections" className={cn(btn.base, btn.outline)}>
            Browse collections
          </Link>
        </div>
      </div>
    );
  }

  return (
    <>
      <p className="mb-8 text-[0.9rem] text-muted">
        {wishlist.length} saved {wishlist.length === 1 ? "piece" : "pieces"}
      </p>
      <ul className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 md:grid-cols-3 xl:grid-cols-4">
        <AnimatePresence initial={false}>
          {wishlist.map((item) => (
            <motion.li key={item.handle} layout={!reduce} exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.25 }}>
              <Link href={`/products/${item.handle}`} className="group block">
                <div className="relative aspect-[3/4] overflow-hidden rounded-[4px] bg-sand">
                  {item.image && (
                    <Image src={item.image} alt={item.title} fill sizes="(min-width: 1280px) 22vw, (min-width: 768px) 30vw, 46vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.035]" />
                  )}
                  {!item.available && (
                    <span className="absolute left-3 top-3 rounded-full bg-cream/95 px-3 py-1 text-[0.68rem] uppercase tracking-[0.14em]">Sold out</span>
                  )}
                </div>
                <p className="mt-3 font-display text-[1.18rem] leading-snug group-hover:underline">{item.title}</p>
                <p className="text-[0.9rem] text-ink-soft">{formatPrice(item.price)}</p>
              </Link>
              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
                {item.available && item.variantCount === 1 && item.defaultVariantId ? (
                  <button
                    type="button"
                    onClick={() =>
                      addToCart({ variantId: item.defaultVariantId!, handle: item.handle, title: item.title, variantTitle: "", price: item.price, image: item.image })
                    }
                    className={cn(btn.base, btn.primary, btn.small)}
                  >
                    Add to bag
                  </button>
                ) : item.available ? (
                  <Link href={`/products/${item.handle}`} className={cn(btn.base, btn.primary, btn.small)}>
                    Choose size
                  </Link>
                ) : null}
                <button
                  type="button"
                  onClick={() => {
                    removeSaved(item.handle);
                    notify(`Removed ${item.title} from your wishlist`, "info");
                  }}
                  className="text-[0.82rem] text-muted underline underline-offset-4 hover:text-ink"
                >
                  Remove
                </button>
              </div>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </>
  );
}
