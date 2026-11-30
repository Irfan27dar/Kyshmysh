"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, LayoutGroup, motion, useReducedMotion, type PanInfo } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import type { QuickProduct } from "@/lib/types";
import { ProductForm } from "@/components/product/ProductForm";
import { ArrowRight, ChevronLeft, ChevronRight, CloseIcon } from "@/components/ui/Icons";
import { cn, formatPrice } from "@/lib/format";

const ease = [0.22, 1, 0.36, 1] as const;

/**
 * Reference: "Not a store. A runway." One spotlit piece in the centre, neighbours smaller and
 * faded, a giant italic name behind, a numbered index on the left. Clicking the centre piece
 * slides it aside and opens size + add-to-bag in place.
 */
export function RunwayCarousel({ products, kicker, title }: { products: QuickProduct[]; kicker: string; title: string }) {
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const n = products.length;
  const go = useCallback((d: number) => setIndex((i) => (i + d + n) % n), [n]);
  const current = products[index];
  const backBtn = useRef<HTMLButtonElement>(null);
  const quickBtn = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);
  // Move focus into the panel when it opens, and back to "Quick shop" when it closes.
  useEffect(() => {
    if (open) window.setTimeout(() => backBtn.current?.focus(), 350);
    else if (wasOpen.current) quickBtn.current?.focus();
    wasOpen.current = open;
  }, [open]);

  const offsetOf = (i: number) => {
    let d = i - index;
    if (d > n / 2) d -= n;
    if (d < -n / 2) d += n;
    return d;
  };

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x < -60) go(1);
    else if (info.offset.x > 60) go(-1);
  };

  return (
    <section
      aria-roledescription="carousel"
      aria-label={title}
      className="relative overflow-hidden rounded-[10px] bg-[#f3ede3]"
      onKeyDown={(e) => {
        if (open) return;
        if (e.key === "ArrowRight") go(1);
        if (e.key === "ArrowLeft") go(-1);
      }}
    >
      <div className="flex items-center justify-between px-5 pt-6 sm:px-10 sm:pt-8">
        <p className="text-[0.72rem] uppercase tracking-[0.24em] text-muted">{kicker}</p>
        <p className="text-[0.72rem] tabular-nums tracking-[0.2em] text-muted" aria-live="polite">
          {String(index + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
        </p>
      </div>
      <h2 className="sr-only">{title}</h2>

      <LayoutGroup>
        <div className={cn("relative grid min-h-[560px] transition-[grid-template-columns] sm:min-h-[620px]", open ? "lg:grid-cols-[1.1fr_1fr]" : "grid-cols-1")}>
          {/* Index list (desktop) */}
          {!open && (
            <ol className="absolute left-10 top-1/2 z-20 hidden -translate-y-1/2 space-y-2 xl:block" aria-label="Pieces on the runway">
              {products.map((p, i) => (
                <li key={p.handle}>
                  <button
                    type="button"
                    onClick={() => setIndex(i)}
                    aria-current={i === index}
                    className={cn(
                      "flex items-baseline gap-3 text-left text-[0.72rem] uppercase tracking-[0.16em] transition-colors",
                      i === index ? "text-ink" : "text-muted hover:text-ink",
                    )}
                  >
                    <span className="tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                    <span className={cn("transition-[letter-spacing]", i === index && "font-medium")}>
                      {i === index ? "— " : ""}
                      {p.title}
                    </span>
                  </button>
                  {i === index && <p className="ml-8 text-[0.72rem] text-muted">{formatPrice(p.price)}</p>}
                </li>
              ))}
            </ol>
          )}

          {/* Stage */}
          <div className={cn("relative flex min-h-[540px] items-center justify-center sm:min-h-[620px]", !open && "pb-32 xl:pl-[240px]")}>
            {/* Giant name behind the piece */}
            {!open && (
              <div className="pointer-events-none absolute inset-x-0 top-[10%] z-0 flex justify-center overflow-hidden px-4" aria-hidden>
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.p
                    key={current.handle}
                    initial={reduce ? { opacity: 0 } : { opacity: 0, y: 24, filter: "blur(8px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    exit={reduce ? { opacity: 0 } : { opacity: 0, y: -24, filter: "blur(8px)" }}
                    transition={{ duration: 0.6, ease }}
                    className="whitespace-nowrap font-display text-[17vw] italic leading-none text-ink/[0.13] sm:text-[11vw] xl:text-[9.5rem]"
                  >
                    {current.title.replace(/ (dress|set|kaftan|kimono.*)$/i, "")}
                  </motion.p>
                </AnimatePresence>
              </div>
            )}

            {products.map((p, i) => {
              const d = offsetOf(i);
              const visible = Math.abs(d) <= 1;
              const isCentre = d === 0;
              if (open && !isCentre) return null;
              return (
                <motion.div
                  key={p.handle}
                  layout
                  className={cn("absolute", isCentre ? "z-10" : "z-[5]", !visible && "pointer-events-none")}
                  initial={false}
                  animate={
                    open
                      ? { x: 0, scale: 1, opacity: 1 }
                      : {
                          x: `${d * (reduce ? 70 : 78)}%`,
                          scale: isCentre ? 1 : 0.74,
                          opacity: visible ? (isCentre ? 1 : 0.55) : 0,
                        }
                  }
                  transition={{ duration: reduce ? 0 : 0.7, ease }}
                  drag={isCentre && !open && !reduce ? "x" : false}
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.25}
                  onDragEnd={onDragEnd}
                  aria-hidden={!isCentre}
                >
                  <button
                    type="button"
                    tabIndex={isCentre && !open ? 0 : -1}
                    onClick={() => (isCentre ? setOpen(true) : go(d))}
                    aria-label={isCentre ? `Open ${p.title} — choose size and add to bag` : `Show ${p.title}`}
                    className="group block cursor-pointer"
                    disabled={open}
                  >
                    <motion.div
                      layoutId={`runway-img-${p.handle}`}
                      className={cn(
                        "relative overflow-hidden rounded-t-[999px] rounded-b-[8px] bg-sand shadow-[0_30px_60px_-30px_rgba(35,35,35,0.45)]",
                        open ? "h-[420px] w-[300px] sm:h-[520px] sm:w-[380px]" : "h-[360px] w-[250px] sm:h-[440px] sm:w-[300px]",
                      )}
                    >
                      {p.images[0] && (
                        <Image
                          src={p.images[0].src}
                          alt={p.images[0].alt}
                          fill
                          sizes="380px"
                          className="object-cover object-top transition-transform duration-700 group-hover:scale-[1.03]"
                        />
                      )}
                    </motion.div>
                  </button>
                </motion.div>
              );
            })}

            {/* Caption + controls under the centre piece */}
            {!open && (
              <div className="absolute inset-x-0 bottom-6 z-20 flex flex-col items-center gap-3">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={current.handle}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.25 }}
                    className="text-center"
                  >
                    <p className="font-display text-[1.3rem] italic">{current.title}</p>
                    <p className="text-[0.85rem] text-ink-soft">{formatPrice(current.price)}</p>
                  </motion.div>
                </AnimatePresence>
                <div className="flex items-center gap-2">
                  <button type="button" onClick={() => go(-1)} aria-label="Previous piece" className="grid size-10 place-items-center rounded-full border border-ink/20 bg-cream hover:border-ink">
                    <ChevronLeft width={18} height={18} />
                  </button>
                  <button
                    ref={quickBtn}
                    type="button"
                    onClick={() => setOpen(true)}
                    className="rounded-full bg-ink px-5 py-2.5 text-[0.75rem] font-medium uppercase tracking-[0.16em] text-cream hover:bg-rose-deep"
                  >
                    Quick shop
                  </button>
                  <button type="button" onClick={() => go(1)} aria-label="Next piece" className="grid size-10 place-items-center rounded-full border border-ink/20 bg-cream hover:border-ink">
                    <ChevronRight width={18} height={18} />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Detail panel — slides in beside the piece */}
          <AnimatePresence>
            {open && (
              <motion.div
                key="detail"
                initial={reduce ? { opacity: 0 } : { opacity: 0, x: 40 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20, transition: { duration: 0.15 } }}
                transition={{ duration: 0.5, delay: 0.15, ease }}
                className="relative px-5 pb-10 sm:px-10 lg:py-14 lg:pr-14"
              >
                <button
                  type="button"
                  ref={backBtn}
                  onClick={() => setOpen(false)}
                  className="mb-6 inline-flex items-center gap-2 text-[0.75rem] uppercase tracking-[0.16em] text-ink-soft hover:text-ink"
                >
                  <CloseIcon width={16} height={16} /> Back to the runway
                </button>
                {current.category && <p className="text-[0.72rem] uppercase tracking-[0.22em] text-rose-deep">{current.category}</p>}
                <h3 className="mt-2 font-display text-[2.4rem] italic leading-[1.02] sm:text-[3rem]">{current.title}</h3>
                {current.excerpt && <p className="mt-3 line-clamp-3 max-w-md text-[0.95rem] text-ink-soft">{current.excerpt}</p>}
                <div className="mt-5 max-w-md">
                  <ProductForm product={current} />
                </div>
                <Link href={`/products/${current.handle}`} className="mt-6 inline-flex items-center gap-2 text-[0.8rem] font-medium uppercase tracking-[0.16em] underline-offset-4 hover:underline">
                  Full details <ArrowRight width={15} height={15} />
                </Link>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </LayoutGroup>
    </section>
  );
}
