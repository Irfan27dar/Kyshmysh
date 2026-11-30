"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import type { QuickProduct } from "@/lib/types";
import type { LookDef } from "@/lib/looks";
import { ProductForm } from "@/components/product/ProductForm";
import { ArrowRight, ChevronLeft, ChevronRight, CloseIcon } from "@/components/ui/Icons";
import { cn, formatPrice } from "@/lib/format";
import { RESET_HERO_EVENT } from "@/components/layout/HomeLink";

export type HeroLook = LookDef & { product: QuickProduct };

const ease = [0.22, 1, 0.36, 1] as const;
/** Symmetric ease for the looping glide: no lurch at the start, no hard stop at the end. */
const glide = [0.65, 0, 0.35, 1] as const;
const GLIDE_S = 1.1;
const AUTO_MS = 2000;
const WORDS = ["Zero", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve"];

/** Two camera targets on each look: the cut of the dress, then the print up close. */
const SPOTS = [
  { label: "The dress", x: 50, y: 22, zoom: 1.3 },
  { label: "The print up close", x: 46, y: 70, zoom: 2.4 },
];

function useSpacing() {
  // Distance between looks, in vw. Wider spacing on phones so three looks fit.
  const [vw, setVw] = useState(14);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const set = () => setVw(mq.matches ? 34 : window.innerWidth < 1200 ? 17 : 14);
    set();
    mq.addEventListener("change", set);
    window.addEventListener("resize", set);
    return () => {
      mq.removeEventListener("change", set);
      window.removeEventListener("resize", set);
    };
  }, []);
  return vw;
}

/**
 * Reference: "Nine looks, one floor." A lineup of cut-out looks glides across a soft floor.
 * The centred look is sharp; neighbours shrink and fall out of focus. The background and a
 * giant colour word re-tint to the centred look. Tapping it zooms in and opens "In this look".
 */
export function LookbookHero({ looks }: { looks: HeroLook[] }) {
  const reduce = useReducedMotion();
  const spacing = useSpacing();
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { amount: 0.4 });
  const n = looks.length;
  const [index, setIndex] = useState(Math.floor(n / 2));
  const [hovering, setHovering] = useState(false);
  const [open, setOpen] = useState(false);
  const [spot, setSpot] = useState(0);
  const startIndex = Math.floor(n / 2);

  // Logo clicked while already on the homepage: back to the first look, panel closed, camera reset.
  useEffect(() => {
    const reset = () => {
      setOpen(false);
      setSpot(0);
      setIndex(startIndex);
    };
    window.addEventListener(RESET_HERO_EVENT, reset);
    return () => window.removeEventListener(RESET_HERO_EVENT, reset);
  }, [startIndex]);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const shopBtn = useRef<HTMLButtonElement>(null);
  const current = looks[index];
  const tagline = `${WORDS[n] ?? n} ${n === 1 ? "print" : "prints"}, one floor`;

  const go = useCallback((d: number) => setIndex((i) => (i + d + n) % n), [n]);
  const openLook = useCallback(() => {
    setSpot(0);
    setOpen(true);
  }, []);
  const close = useCallback(() => {
    setOpen(false);
    window.setTimeout(() => shopBtn.current?.focus({ preventScroll: true }), 50);
  }, []);

  // Glide on its own while visible; never while the shopper is hovering, shopping a look, or asks for less motion.
  useEffect(() => {
    if (reduce || hovering || open || !inView) return;
    const t = window.setInterval(() => go(1), AUTO_MS);
    return () => window.clearInterval(t);
  }, [reduce, hovering, open, inView, go]);

  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => closeBtn.current?.focus({ preventScroll: true }), 350);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(t);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, close]);

  const offsetOf = (i: number) => {
    let d = i - index;
    if (d > n / 2) d -= n;
    if (d < -n / 2) d += n;
    return d;
  };

  const thumbs = (
    <>
      <button type="button" onClick={() => go(-1)} aria-label="Previous look" className="grid size-8 shrink-0 place-items-center rounded-full text-ink hover:bg-cream/70 md:size-9">
            <ChevronLeft width={18} height={18} />
          </button>
          <ul className="flex items-end gap-1 md:gap-1.5" aria-label="Looks">
            {looks.map((look, i) => (
              <li key={look.key}>
                <button
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-label={`${look.word} look — ${look.product.title}`}
                  aria-current={i === index}
                  className={cn(
                    "relative block h-9 w-[22px] overflow-hidden rounded-[4px] transition-all duration-300 md:h-11 md:w-7 md:rounded-[5px]",
                    i === index ? "bg-cream ring-2 ring-ink" : "bg-cream/40 opacity-70 hover:opacity-100",
                  )}
                >
                  <Image src={look.image.src} alt="" fill sizes="28px" className="object-contain object-bottom" />
                </button>
              </li>
            ))}
          </ul>
          <button type="button" onClick={() => go(1)} aria-label="Next look" className="grid size-8 shrink-0 place-items-center rounded-full text-ink hover:bg-cream/70 md:size-9">
            <ChevronRight width={18} height={18} />
          </button>
    </>
  );

  const s = SPOTS[spot];
  const camera = open
    ? { scale: s.zoom, originX: `${s.x}%`, originY: `${s.y}%` }
    : { scale: 1, originX: "50%", originY: "100%" };

  return (
    <motion.section
      ref={ref}
      aria-roledescription="carousel"
      aria-label={`${tagline} — featured looks`}
      className="relative isolate h-[calc(100svh-104px)] min-h-[600px] max-h-[940px] overflow-clip"
      animate={{ backgroundColor: current.tint }}
      initial={false}
      transition={{ duration: reduce ? 0 : GLIDE_S, ease: glide }}
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      onFocusCapture={() => setHovering(true)}
      onBlurCapture={() => setHovering(false)}
      onKeyDown={(e) => {
        if (open) return;
        if (e.key === "ArrowRight") go(1);
        if (e.key === "ArrowLeft") go(-1);
      }}
    >
      {/* Soft studio floor + light */}
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden>
        <div className="absolute inset-x-0 bottom-0 h-[38%] bg-gradient-to-b from-transparent via-white/25 to-white/55" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_20%,rgba(255,255,255,0.55),transparent_60%)]" />
      </div>

      {/* Giant colour word */}
      <div className="pointer-events-none absolute inset-x-0 top-[10%] -z-10 flex justify-center md:top-[7%]" aria-hidden>
        <AnimatePresence initial={false}>
          <motion.p
            key={current.word}
            className="absolute font-display text-[36vw] font-medium italic leading-[0.8] tracking-[-0.03em] md:text-[27vw] xl:text-[25rem]"
            style={{ color: current.deep }}
            initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.97 }}
            animate={{ opacity: open ? 0.4 : 0.85, scale: 1 }}
            exit={{ opacity: 0, transition: { duration: reduce ? 0 : GLIDE_S * 0.8, ease: glide } }}
            transition={{ duration: reduce ? 0 : GLIDE_S, ease: glide }}
          >
            {current.word}
          </motion.p>
        </AnimatePresence>
      </div>

      {/* The floor of looks */}
      <motion.div
        className="absolute inset-x-0 bottom-[36%] top-[4%] sm:bottom-[30%] md:bottom-[13%] md:top-[6%]"
        animate={{ x: open ? (spacing === 34 ? "0vw" : "-17vw") : "0vw" }}
        transition={{ duration: reduce ? 0 : 0.7, ease }}
      >
        {looks.map((look, i) => {
          const d = offsetOf(i);
          const ad = Math.abs(d);
          const isCentre = d === 0;
          const hidden = ad > 3 || (open && !isCentre);
          return (
            <motion.div
              key={look.key}
              className="absolute bottom-0 left-1/2 h-full"
              style={{ zIndex: 10 - ad }}
              initial={false}
              animate={{
                x: `${d * spacing}vw`,
                scale: isCentre ? 1 : ad === 1 ? 0.8 : ad === 2 ? 0.7 : 0.62,
                opacity: hidden ? 0 : ad === 3 ? 0.45 : 1,
                filter: reduce || isCentre ? "blur(0px)" : `blur(${ad === 1 ? 1.5 : 3}px)`,
              }}
              // Movement glides; the blur steps once per change (animating filter every frame is what stutters).
              transition={reduce ? { duration: 0 } : { duration: GLIDE_S, ease: glide, filter: { duration: 0 } }}
              aria-hidden={!isCentre}
            >
              <div className="relative h-full -translate-x-1/2 origin-bottom" style={{ aspectRatio: `${look.image.width} / ${look.image.height}` }}>
                {/* Contact shadow */}
                <div className="absolute -bottom-2 left-1/2 h-6 w-[90%] -translate-x-1/2 rounded-[50%] bg-ink/25 blur-md" aria-hidden />
                <motion.div className="relative h-full w-full" animate={isCentre ? camera : { scale: 1 }} transition={{ duration: reduce ? 0 : 0.9, ease }}>
                  <button
                    type="button"
                    tabIndex={isCentre && !open ? 0 : -1}
                    disabled={open || hidden}
                    onClick={() => (isCentre ? openLook() : go(d))}
                    aria-label={isCentre ? `Shop the ${look.word} look: ${look.product.title}` : `Show the ${look.word} look`}
                    className="relative block h-full w-full cursor-pointer disabled:cursor-default"
                  >
                    <Image
                      src={look.image.src}
                      alt={`${look.product.title} worn by a model`}
                      fill
                      priority={ad <= 1}
                      sizes="(min-width: 768px) 28vw, 60vw"
                      className="object-contain object-bottom drop-shadow-[0_18px_24px_rgba(35,35,35,0.18)]"
                    />
                  </button>
                  {/* Hotspots — shown while shopping the look */}
                  {isCentre && open && (
                    <div className="absolute inset-0">
                      {SPOTS.map((sp, si) => (
                        <motion.button
                          key={sp.label}
                          type="button"
                          onClick={() => setSpot(si)}
                          initial={{ opacity: 0, scale: 0.6 }}
                          animate={{ opacity: 1, scale: 1 / s.zoom }}
                          transition={{ delay: 0.5 + si * 0.1 }}
                          className="absolute flex -translate-x-1/2 -translate-y-1/2 items-center gap-2"
                          style={{ left: `${sp.x}%`, top: `${sp.y}%` }}
                          aria-label={`Zoom to ${sp.label.toLowerCase()}`}
                        >
                          <span className={cn("relative grid size-8 place-items-center rounded-full text-[0.8rem] font-semibold", si === spot ? "bg-ink text-cream" : "bg-cream text-ink")}>
                            {si === spot && !reduce && <span className="absolute inset-0 animate-ping rounded-full bg-ink/30" />}
                            {si + 1}
                          </span>
                          {si === spot && <span className="whitespace-nowrap rounded-full bg-cream px-3 py-1 text-[0.75rem] text-ink shadow">{sp.label}</span>}
                        </motion.button>
                      ))}
                    </div>
                  )}
                </motion.div>
              </div>
            </motion.div>
          );
        })}
      </motion.div>

      {/* Caption */}
      <AnimatePresence>
        {!open && (
          <motion.div
            className="absolute bottom-4 left-4 right-4 z-20 rounded-[14px] bg-cream/75 p-4 shadow-[0_20px_50px_-30px_rgba(35,35,35,0.4)] backdrop-blur-md sm:left-6 sm:p-5 md:bottom-8 md:right-auto md:max-w-[430px] lg:left-10"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10, transition: { duration: 0.2 } }}
            transition={{ duration: 0.7, delay: 0.2, ease }}
          >
            <p className="text-[0.7rem] font-medium uppercase tracking-[0.24em] text-ink-soft">{tagline}</p>
            <h1 className="mt-1.5 font-display text-[1.85rem] font-medium leading-[0.98] text-ink sm:text-[3rem] lg:text-[3.6rem]">
              Colour that feels like <em className="font-normal italic text-rose">you</em>
            </h1>
            <p className="mt-3 hidden max-w-sm text-[0.95rem] leading-relaxed text-ink-soft sm:block">
              Each one stands in its own colour. Tap a look to shop the piece.
            </p>
            <div className="mt-4 flex gap-2 sm:mt-5 sm:flex-wrap sm:gap-2.5">
              <Link href="/collections/all?sort=newest" className="inline-flex shrink-0 items-center gap-2 rounded-full bg-ink px-4 py-2.5 text-[0.68rem] font-medium uppercase tracking-[0.14em] text-cream hover:bg-rose-deep sm:px-6 sm:py-3 sm:text-[0.75rem] sm:tracking-[0.16em]">
                Shop new in <ArrowRight width={15} height={15} />
              </Link>
              <button
                ref={shopBtn}
                type="button"
                onClick={openLook}
                className="min-w-0 truncate rounded-full border border-ink/70 bg-cream/40 px-4 py-2.5 text-[0.68rem] font-medium uppercase tracking-[0.14em] text-ink backdrop-blur-sm hover:bg-cream sm:px-6 sm:py-3 sm:text-[0.75rem] sm:tracking-[0.16em]"
              >
                <span className="sm:hidden">Shop this look</span>
                <span className="hidden sm:inline">Shop the {current.word} look</span>
              </button>
            </div>
            <div className="mt-3 flex items-center justify-between md:hidden">{thumbs}</div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Thumbnail strip (tablet/desktop) */}
      {!open && <div className="absolute bottom-8 right-6 z-20 hidden items-center gap-2 md:flex lg:right-10">{thumbs}</div>}

      {/* Progress line for the auto-glide */}
      {!open && !reduce && (
        <div className="absolute inset-x-0 top-0 z-20 h-[2px] bg-ink/5" aria-hidden>
          <motion.div
            key={`${index}-${hovering}-${inView}`}
            className="h-full origin-left bg-ink/40"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: hovering || !inView ? 0 : 1 }}
            transition={{ duration: hovering || !inView ? 0 : AUTO_MS / 1000, ease: "linear" }}
          />
        </div>
      )}

      {/* While zoomed on the print, offer a clear way back to the first view of the look */}
      <AnimatePresence>
        {open && spot > 0 && (
          <motion.button
            key="back-to-look"
            type="button"
            onClick={() => setSpot(0)}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, transition: { duration: 0.15 } }}
            transition={{ duration: 0.3, delay: reduce ? 0 : 0.35, ease }}
            className="absolute left-4 top-4 z-30 inline-flex items-center gap-2 rounded-full bg-cream/95 py-2.5 pl-3 pr-5 text-[0.75rem] font-medium uppercase tracking-[0.14em] text-ink shadow-[0_10px_30px_-12px_rgba(35,35,35,0.45)] backdrop-blur-sm transition-colors hover:bg-ink hover:text-cream sm:left-6 sm:top-6 lg:left-10"
          >
            <ChevronLeft width={16} height={16} /> Back to the full look
          </motion.button>
        )}
      </AnimatePresence>

      {/* In this look */}
      <AnimatePresence>
        {open && (
          <motion.aside
            aria-label="In this look"
            className="absolute inset-x-0 bottom-0 z-30 max-h-[78%] overflow-y-auto rounded-t-[16px] bg-cream p-5 shadow-[0_-20px_60px_-30px_rgba(35,35,35,0.5)] md:inset-y-0 md:left-auto md:right-0 md:max-h-none md:w-[440px] md:rounded-none md:p-8"
            initial={reduce ? { opacity: 0 } : { x: "100%" }}
            animate={reduce ? { opacity: 1 } : { x: 0 }}
            exit={reduce ? { opacity: 0 } : { x: "100%" }}
            transition={{ duration: 0.55, ease }}
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="font-display text-[2rem] leading-none">In this look</p>
                <p className="mt-1 text-[0.75rem] uppercase tracking-[0.18em] text-muted">The {current.word} look · 1 piece</p>
              </div>
              <button ref={closeBtn} type="button" onClick={close} aria-label="Close look" className="-mr-2 grid size-10 place-items-center rounded-full hover:bg-sand">
                <CloseIcon />
              </button>
            </div>

            <div className="mt-6 flex gap-4 border-b border-line pb-5">
              <div className="relative h-[104px] w-[78px] shrink-0 overflow-hidden rounded-[6px] bg-sand">
                {current.product.images[0] && <Image src={current.product.images[0].src} alt={current.product.images[0].alt} fill sizes="78px" className="object-cover object-top" />}
              </div>
              <div className="min-w-0">
                {current.product.category && <p className="text-[0.68rem] uppercase tracking-[0.2em] text-rose-deep">{current.product.category}</p>}
                <p className="font-display text-[1.45rem] leading-tight">{current.product.title}</p>
                <p className="text-[0.9rem] text-ink-soft">{formatPrice(current.product.price)}</p>
              </div>
            </div>

            <ol className="mt-4 flex gap-2" aria-label="Look closer">
              {SPOTS.map((sp, si) => (
                <li key={sp.label}>
                  <button
                    type="button"
                    onClick={() => setSpot(si)}
                    aria-pressed={si === spot}
                    className={cn("rounded-full border px-3 py-1.5 text-[0.78rem]", si === spot ? "border-ink bg-ink text-cream" : "border-line hover:border-ink")}
                  >
                    {si + 1} · {sp.label}
                  </button>
                </li>
              ))}
            </ol>
            {spot > 0 && (
              <button
                type="button"
                onClick={() => setSpot(0)}
                className="mt-3 inline-flex items-center gap-1.5 text-[0.82rem] text-ink-soft underline-offset-4 hover:text-ink hover:underline"
              >
                <ChevronLeft width={14} height={14} /> Back to the full look
              </button>
            )}

            <div className="mt-5">
              <ProductForm key={current.product.handle} product={current.product} onAdded={close} />
            </div>
            <Link href={`/products/${current.product.handle}`} className="mt-5 inline-flex items-center gap-2 text-[0.8rem] font-medium uppercase tracking-[0.16em] underline-offset-4 hover:underline">
              Full details <ArrowRight width={15} height={15} />
            </Link>
          </motion.aside>
        )}
      </AnimatePresence>
    </motion.section>
  );
}
