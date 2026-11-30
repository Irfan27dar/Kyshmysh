"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useStore } from "@/components/store/StoreProvider";
import type { Product } from "@/lib/types";
import { QuantityStepper } from "./QuantityStepper";
import { WishlistButton } from "./WishlistButton";
import { btn } from "@/components/ui/styles";
import { CheckIcon } from "@/components/ui/Icons";
import { cn, formatPrice } from "@/lib/format";

type Props = Pick<Product, "handle" | "title" | "options" | "variants" | "images" | "price" | "available">;

export function ProductForm({ product, onAdded }: { product: Props; onAdded?: () => void }) {
  const { addToCart, trackViewed } = useStore();
  const router = useRouter();
  const reduce = useReducedMotion();
  const id = useId();
  const hasOptions = product.options.length > 0 && product.variants.length > 1;
  const firstAvailable = product.variants.find((v) => v.available) ?? product.variants[0];

  // When there is a real choice, make the shopper pick a size rather than silently defaulting.
  const [selected, setSelected] = useState<string[]>(() => (hasOptions ? product.options.map(() => "") : firstAvailable.options));
  const [qty, setQty] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [added, setAdded] = useState(false);

  const variant = useMemo(
    () => (hasOptions ? product.variants.find((v) => v.options.every((o, i) => o === selected[i])) : firstAvailable),
    [hasOptions, product.variants, selected, firstAvailable],
  );
  const image = product.images[0]?.src ?? null;

  useEffect(() => {
    trackViewed({
      handle: product.handle,
      title: product.title,
      price: product.price,
      image,
      available: product.available,
      defaultVariantId: firstAvailable?.id ?? null,
      variantCount: product.variants.length,
    });
  }, [product.handle, product.title, product.price, image, product.available, firstAvailable?.id, product.variants.length, trackViewed]);

  const price = variant?.price ?? product.price;
  const compareAt = variant?.compareAtPrice ?? null;
  const optionAvailable = (optIndex: number, value: string) =>
    product.variants.some((v) => v.available && v.options[optIndex] === value && v.options.every((o, i) => i === optIndex || !selected[i] || o === selected[i]));

  const commit = (thenCheckout: boolean) => {
    if (!variant) {
      const missing = product.options.find((_, i) => !selected[i]);
      setError(`Please choose a ${missing?.name.toLowerCase() ?? "option"}.`);
      document.getElementById(`${id}-opt-0`)?.focus();
      return;
    }
    if (!variant.available) {
      setError("This option is sold out.");
      return;
    }
    setError(null);
    addToCart(
      {
        variantId: variant.id,
        handle: product.handle,
        title: product.title,
        variantTitle: hasOptions ? variant.title : "",
        price: variant.price,
        image,
      },
      qty,
      { silent: thenCheckout },
    );
    onAdded?.();
    if (thenCheckout) {
      router.push("/checkout");
    } else {
      // The bag drawer opens as confirmation; the button also flips to "Added to bag".
      setAdded(true);
      window.setTimeout(() => setAdded(false), 1800);
    }
  };

  return (
    <div>
      <p className="font-display text-[1.75rem] text-ink" aria-live="polite">
        {compareAt && <s className="mr-3 text-[1.3rem] text-muted">{formatPrice(compareAt)}</s>}
        {formatPrice(price)}
      </p>
      <p className="mt-1 text-[0.82rem] text-muted">Prices in AED. Delivery calculated at checkout.</p>

      {hasOptions &&
        product.options.map((opt, oi) => (
          <fieldset key={opt.name} className="mt-7">
            <legend className="flex w-full items-center justify-between text-[0.78rem] font-medium uppercase tracking-[0.16em]">
              <span>
                {opt.name}
                {selected[oi] && <span className="ml-2 font-normal normal-case tracking-normal text-ink-soft">{selected[oi]}</span>}
              </span>
              {/size/i.test(opt.name) && (
                <a href="#size-fit" className="text-[0.78rem] font-normal normal-case tracking-normal text-ink-soft underline underline-offset-4">
                  Size &amp; fit
                </a>
              )}
            </legend>
            <div className="mt-3 flex flex-wrap gap-2" role="radiogroup" aria-label={opt.name}>
              {opt.values.map((val, vi) => {
                const on = selected[oi] === val;
                const avail = optionAvailable(oi, val);
                return (
                  <button
                    key={val}
                    id={vi === 0 ? `${id}-opt-${oi}` : undefined}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    onClick={() => {
                      setSelected((s) => s.map((x, i) => (i === oi ? val : x)));
                      setError(null);
                    }}
                    className={cn(
                      "relative min-w-[4.5rem] rounded-full border px-5 py-2.5 text-[0.9rem] transition-colors",
                      on ? "border-ink bg-ink text-cream" : "border-line bg-white/60 hover:border-ink",
                      !avail && "text-muted line-through decoration-1",
                    )}
                    aria-label={`${val}${avail ? "" : " (sold out)"}`}
                  >
                    {val}
                  </button>
                );
              })}
            </div>
          </fieldset>
        ))}

      <div className="mt-7">
        <p className="mb-2 text-[0.78rem] font-medium uppercase tracking-[0.16em]">Quantity</p>
        <QuantityStepper value={qty} onChange={setQty} label={product.title} />
      </div>

      <AnimatePresence>
        {error && (
          <motion.p
            role="alert"
            initial={reduce ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-4 text-[0.9rem] text-error"
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>

      {product.available ? (
        <div className="mt-6 grid gap-3">
          <button type="button" onClick={() => commit(false)} className={cn(btn.base, btn.primary, "w-full py-4")}>
            <AnimatePresence mode="wait" initial={false}>
              {added ? (
                <motion.span key="ok" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="inline-flex items-center gap-2">
                  <CheckIcon width={18} height={18} /> Added to bag
                </motion.span>
              ) : (
                <motion.span key="add" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                  Add to bag
                </motion.span>
              )}
            </AnimatePresence>
          </button>
          <button type="button" onClick={() => commit(true)} className={cn(btn.base, btn.rose, "w-full py-4")}>
            Buy it now
          </button>
        </div>
      ) : (
        <div className="mt-6 rounded-lg border border-line bg-sand/60 p-4 text-[0.92rem]">
          <p className="font-medium">Sold out</p>
          <p className="mt-1 text-ink-soft">
            Small batches go quickly. Save it to your wishlist or{" "}
            <Link href="/pages/contact-us" className="underline underline-offset-4">
              ask us about a restock
            </Link>
            .
          </p>
        </div>
      )}

      <WishlistButton
        withLabel
        item={{
          handle: product.handle,
          title: product.title,
          price: product.price,
          image,
          available: product.available,
          defaultVariantId: firstAvailable?.id ?? null,
          variantCount: product.variants.length,
        }}
        className="mt-5 text-[0.82rem] font-medium uppercase tracking-[0.14em]"
      />
    </div>
  );
}
