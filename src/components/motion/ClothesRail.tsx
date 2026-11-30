"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "framer-motion";
import { useCallback, useRef, useState } from "react";
import type { QuickProduct } from "@/lib/types";
import { ProductForm } from "@/components/product/ProductForm";
import { useDialog } from "@/components/ui/useDialog";
import { ArrowRight, ChevronDown, ChevronLeft, ChevronRight, CloseIcon } from "@/components/ui/Icons";
import { cn, formatPrice } from "@/lib/format";

const ease = [0.22, 1, 0.36, 1] as const;

/** Wire hanger hook drawn above each piece. */
function Hanger() {
  return (
    <svg viewBox="0 0 120 46" className="mx-auto -mb-1 block h-[38px] w-[104px] text-ink/70" aria-hidden fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round">
      <path d="M60 2c-5 0-8 3-8 7s3 6 8 7v6" />
      <path d="M60 22 8 42h104L60 22Z" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * Reference: garments hang from hooks on a rail. Hover swings and lifts a piece, dims the rest
 * and swaps the name label under the rail; click zooms it into a focus view to pick a size.
 */
export function ClothesRail({
  products,
  kicker,
  title,
  href,
  cta = "Shop the collection",
}: {
  products: QuickProduct[];
  kicker: string;
  title: string;
  href: string;
  cta?: string;
}) {
  const reduce = useReducedMotion();
  const [hovered, setHovered] = useState<number | null>(null);
  const [focus, setFocus] = useState<number | null>(null);
  const scroller = useRef<HTMLUListElement>(null);
  const shown = hovered ?? 0;
  const label = products[shown];

  const scrollBy = (dir: 1 | -1) => scroller.current?.scrollBy({ left: dir * scroller.current.clientWidth * 0.7, behavior: reduce ? "auto" : "smooth" });
  const close = useCallback(() => setFocus(null), []);

  return (
    <section aria-labelledby="rail-title" className="relative">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[0.72rem] font-medium uppercase tracking-[0.24em] text-rose-deep">{kicker}</p>
          <h2 id="rail-title" className="mt-2 font-display text-[2.1rem] font-medium leading-[1.05] sm:text-[2.7rem]">
            {title}
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => scrollBy(-1)} aria-label="Scroll rail left" className="grid size-11 place-items-center rounded-full border border-line hover:border-ink">
            <ChevronLeft />
          </button>
          <button type="button" onClick={() => scrollBy(1)} aria-label="Scroll rail right" className="grid size-11 place-items-center rounded-full border border-line hover:border-ink">
            <ChevronRight />
          </button>
        </div>
      </div>

      <div className="relative mt-10">
        {/* The rail itself */}
        <div className="absolute inset-x-0 top-[2px] z-10 h-[6px] rounded-full bg-gradient-to-b from-[#d9d2c6] via-[#a79d8f] to-[#7d7468] shadow-[0_2px_4px_rgba(0,0,0,0.15)]" aria-hidden />

        <LayoutGroup>
          <ul
            ref={scroller}
            className="no-scrollbar relative flex snap-x gap-4 overflow-x-auto pb-6 sm:gap-6"
            onMouseLeave={() => setHovered(null)}
          >
            {products.map((p, i) => {
              const dim = hovered !== null && hovered !== i;
              return (
                <li key={p.handle} className="w-[200px] shrink-0 snap-start sm:w-[230px]">
                  <motion.button
                    type="button"
                    onMouseEnter={() => setHovered(i)}
                    onFocus={() => setHovered(i)}
                    onClick={() => setFocus(i)}
                    aria-label={`${p.title}, ${formatPrice(p.price)}. Open quick view`}
                    className="block w-full origin-top cursor-pointer text-left"
                    animate={
                      reduce
                        ? { opacity: dim ? 0.55 : 1 }
                        : hovered === i
                          ? { rotate: [0, 2.2, -1.4, 0.6, 0], y: -6, opacity: 1 }
                          : { rotate: 0, y: 0, opacity: dim ? 0.5 : 1 }
                    }
                    transition={{ rotate: { duration: 1.1, ease: "easeOut" }, y: { duration: 0.4, ease }, opacity: { duration: 0.3 } }}
                  >
                    <Hanger />
                    <motion.div layoutId={`rail-${p.handle}`} className="relative aspect-[3/4] overflow-hidden rounded-[10px] bg-sand shadow-[0_22px_40px_-26px_rgba(35,35,35,0.55)]">
                      {p.images[0] && <Image src={p.images[0].src} alt={p.images[0].alt} fill sizes="230px" className="object-cover object-top" />}
                      {/* Swing tag — only facts we have: new arrival / sold out */}
                      {(p.isNew || !p.available) && (
                        <span
                          className={cn(
                            "absolute left-3 top-3 rotate-[-6deg] rounded-[3px] px-2 py-1 text-[0.62rem] font-semibold uppercase tracking-[0.14em] shadow-sm",
                            p.available ? "bg-ink text-cream" : "bg-cream text-ink",
                          )}
                        >
                          {p.available ? "New" : "Sold out"}
                        </span>
                      )}
                    </motion.div>
                  </motion.button>
                </li>
              );
            })}
          </ul>

          {/* Name label that swaps with the hovered piece */}
          <div className="mt-2 flex flex-col items-center gap-3 text-center">
            <div className="h-[52px]" aria-live="polite">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={label.handle}
                  initial={reduce ? { opacity: 0 } : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduce ? { opacity: 0 } : { opacity: 0, y: -8 }}
                  transition={{ duration: 0.25 }}
                >
                  <p className="font-display text-[1.45rem] leading-tight">{label.title}</p>
                  <p className="text-[0.85rem] text-ink-soft">{formatPrice(label.price)}</p>
                </motion.div>
              </AnimatePresence>
            </div>
            <Link href={href} className="inline-flex items-center gap-2 rounded-full border border-ink/80 px-6 py-3 text-[0.78rem] font-medium uppercase tracking-[0.16em] hover:bg-ink hover:text-cream">
              {cta} <ArrowRight width={15} height={15} />
            </Link>
          </div>

          <AnimatePresence>{focus !== null && <RailFocus product={products[focus]} onClose={close} />}</AnimatePresence>
        </LayoutGroup>
      </div>
    </section>
  );
}

function RailFocus({ product, onClose }: { product: QuickProduct; onClose: () => void }) {
  const panel = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const [scrolled, setScrolled] = useState(false);
  useDialog(true, onClose, panel);
  const extra = product.images.slice(1);
  const extraPhotos = extra.map((img) => (
    <div key={img.src} className="relative aspect-[3/4] overflow-hidden rounded-[10px] bg-sand">
      <Image src={img.src} alt={img.alt} fill sizes="(min-width: 640px) 420px, 90vw" className="object-cover object-top" />
    </div>
  ));
  return (
    <div className="fixed inset-0 z-[75] flex items-center justify-center p-3 sm:p-4">
      <motion.div className="absolute inset-0 bg-cream/90 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} aria-hidden />
      <motion.div
        initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.97, y: 8, transition: { duration: 0.2, ease } }}
        transition={{ duration: 0.35, ease }}
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label={`${product.title} quick view`}
        tabIndex={-1}
        className="relative flex max-h-[min(92vh,860px)] w-full max-w-4xl flex-col overflow-hidden rounded-[12px] bg-cream shadow-[0_40px_80px_-30px_rgba(35,35,35,0.5)] outline-none"
      >
        {/* The panel itself scrolls vertically: photos stack on the left, details stay pinned on the right. */}
        <div
          onScroll={(e) => setScrolled(e.currentTarget.scrollTop > 40)}
          className="grid min-h-0 gap-6 overflow-y-auto overscroll-contain p-5 sm:grid-cols-[1fr_1.1fr] sm:p-8"
        >
          <div className="space-y-3">
            <Hanger />
            <motion.div layoutId={`rail-${product.handle}`} transition={{ duration: reduce ? 0 : 0.55, ease }} className="relative aspect-[3/4] overflow-hidden rounded-[10px] bg-sand">
              {product.images[0] && <Image src={product.images[0].src} alt={product.images[0].alt} fill sizes="(min-width: 640px) 420px, 90vw" className="object-cover object-top" />}
            </motion.div>
            {/* Desktop: the remaining photos stack under the first, beside the pinned details */}
            <div className="hidden space-y-3 sm:block">{extraPhotos}</div>
          </div>
          <motion.div
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4, delay: 0.15 }}
            className="sm:sticky sm:top-0 sm:self-start sm:pt-10"
          >
            {product.category && <p className="text-[0.72rem] uppercase tracking-[0.22em] text-rose-deep">{product.category}</p>}
            <h3 className="mt-2 font-display text-[2.2rem] leading-[1.05]">{product.title}</h3>
            {product.excerpt && <p className="mt-3 line-clamp-3 text-[0.93rem] text-ink-soft">{product.excerpt}</p>}
            <div className="mt-4">
              <ProductForm product={product} onAdded={onClose} />
            </div>
            <Link href={`/products/${product.handle}`} className="mt-5 inline-flex items-center gap-2 text-[0.8rem] font-medium uppercase tracking-[0.16em] hover:underline underline-offset-4">
              Full details <ArrowRight width={15} height={15} />
            </Link>
          </motion.div>
          {/* Phone: details come first, then the remaining photos */}
          {extra.length > 0 && <div className="space-y-3 sm:hidden">{extraPhotos}</div>}
        </div>

        <button
          type="button"
          onClick={onClose}
          data-autofocus
          aria-label="Close quick view"
          className="absolute right-3 top-3 z-10 grid size-10 place-items-center rounded-full bg-cream/90 shadow-sm hover:bg-sand"
        >
          <CloseIcon />
        </button>

        {/* Scroll cue — only when there is more to see, gone once the shopper scrolls */}
        <AnimatePresence>
          {extra.length > 0 && !scrolled && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.3, delay: 0.6 }}
              className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center bg-gradient-to-t from-cream via-cream/80 to-transparent pb-4 pt-12 sm:right-auto sm:w-[47%]"
              aria-hidden
            >
              <span className="inline-flex items-center gap-1.5 rounded-full bg-ink/85 px-3.5 py-1.5 text-[0.7rem] font-medium uppercase tracking-[0.16em] text-cream">
                <ChevronDown width={14} height={14} className={reduce ? "" : "animate-bounce"} />
                Scroll for {extra.length} more {extra.length === 1 ? "photo" : "photos"}
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
