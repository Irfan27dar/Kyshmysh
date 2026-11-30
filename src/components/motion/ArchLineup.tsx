"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { ArrowRight } from "@/components/ui/Icons";
import { cn } from "@/lib/format";

export type ArchItem = {
  key: string;
  label: string;
  href: string;
  count?: number;
  image: string | null;
  alt: string;
  /** Section background while this arch is active — taken from the category's print colours. */
  tone: string;
  /** Arch fill behind the photo. */
  fill: string;
};

const ease = [0.22, 1, 0.36, 1] as const;

/**
 * Reference: arch-topped portraits rise in a staggered row and the whole section
 * re-tints to the active arch. Active follows hover/focus; it also advances on its own
 * while the section is on screen (paused on hover, off with reduced motion).
 */
export function ArchLineup({
  items,
  kicker,
  title,
  intro,
  cta,
  headingLevel = "h2",
}: {
  items: ArchItem[];
  kicker: string;
  title: React.ReactNode;
  intro?: string;
  cta?: { label: string; href: string };
  headingLevel?: "h1" | "h2";
}) {
  const Heading = headingLevel === "h1" ? motion.h1 : motion.h2;
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { amount: 0.35 });
  const [active, setActive] = useState(Math.floor(items.length / 2));
  const [paused, setPaused] = useState(false);
  const current = items[active];

  useEffect(() => {
    if (reduce || paused || !inView) return;
    const t = window.setInterval(() => setActive((n) => (n + 1) % items.length), 3200);
    return () => window.clearInterval(t);
  }, [reduce, paused, inView, items.length]);

  return (
    <motion.section
      ref={ref}
      aria-labelledby="arch-title"
      className="relative overflow-hidden"
      animate={{ backgroundColor: current.tone }}
      initial={false}
      transition={{ duration: reduce ? 0 : 0.9, ease }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      {/* Soft diagonal light, as in the reference */}
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(115deg,rgba(255,255,255,0.35)_0%,rgba(255,255,255,0)_45%)]" aria-hidden />

      <div className="relative mx-auto max-w-[1440px] px-4 pt-16 text-center sm:px-6 sm:pt-20 lg:px-10">
        <motion.p
          initial={reduce ? false : { opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease }}
          className="mx-auto inline-flex rounded-full border border-ink/25 px-4 py-1.5 text-[0.72rem] uppercase tracking-[0.2em] text-ink-soft"
        >
          {kicker}
        </motion.p>
        <Heading
          id="arch-title"
          initial={reduce ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay: 0.08, ease }}
          className="mx-auto mt-5 max-w-3xl font-display text-[2.4rem] font-medium leading-[1.02] text-ink sm:text-[3.4rem] lg:text-[4rem]"
        >
          {title}
        </Heading>
        {intro && <p className="mx-auto mt-4 max-w-xl text-[1.02rem] leading-relaxed text-ink-soft">{intro}</p>}
        {cta && (
          <Link
            href={cta.href}
            className="mt-7 inline-flex items-center gap-3 rounded-full bg-cream py-2 pl-5 pr-2 text-[0.8rem] font-medium uppercase tracking-[0.14em] text-ink shadow-sm transition-colors hover:bg-white"
          >
            {cta.label}
            <span className="grid size-8 place-items-center rounded-full bg-ink text-cream">
              <ArrowRight width={15} height={15} />
            </span>
          </Link>
        )}

        {/* Live label for the active arch */}
        <div className="mt-8 h-7" aria-live="polite">
          <AnimatePresence mode="wait" initial={false}>
            <motion.p
              key={current.key}
              initial={reduce ? { opacity: 0 } : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: -8 }}
              transition={{ duration: 0.3 }}
              className="font-display text-[1.35rem] italic text-ink"
            >
              {current.label}
              {current.count ? <span className="ml-2 font-sans text-[0.78rem] not-italic text-ink-soft">{current.count} pieces</span> : null}
            </motion.p>
          </AnimatePresence>
        </div>
      </div>

      {/* The lineup — horizontal scroll on small screens, full row on large */}
      {/* Fixed height = tallest arch + its active lift, so re-sizing arches never shifts the page. */}
      <ul className="no-scrollbar relative mt-6 flex h-[350px] snap-x snap-mandatory items-end gap-3 overflow-x-auto px-4 pb-0 sm:gap-4 sm:px-6 lg:justify-center lg:overflow-visible lg:px-10">
        {items.map((item, i) => {
          const isActive = i === active;
          // Gentle stagger in heights, tallest at the centre — the "skyline" of the reference.
          const centre = (items.length - 1) / 2;
          const dist = Math.abs(i - centre);
          const base = 300 - dist * 26;
          return (
            <motion.li
              key={item.key}
              className="shrink-0 snap-center"
              initial={reduce ? false : { y: 120, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.9, delay: 0.12 + Math.min(dist, 4) * 0.08, ease }}
            >
              <Link
                href={item.href}
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                aria-label={`${item.label}${item.count ? `, ${item.count} pieces` : ""}`}
                className="group block"
              >
                <motion.div
                  animate={{ height: isActive && !reduce ? base + 46 : base }}
                  initial={false}
                  transition={{ duration: 0.55, ease }}
                  className="relative w-[150px] overflow-hidden rounded-t-[999px] sm:w-[170px] xl:w-[190px]"
                  style={{ backgroundColor: item.fill, height: base }}
                >
                  {item.image && (
                    <Image
                      src={item.image}
                      alt={item.alt}
                      fill
                      sizes="190px"
                      className={cn(
                        "object-cover object-top transition-[transform,filter] duration-700 ease-[var(--ease-out-soft)] group-hover:scale-[1.04]",
                        !isActive && "saturate-[0.85]",
                      )}
                    />
                  )}
                  <span
                    className={cn(
                      "absolute inset-x-3 bottom-3 rounded-full bg-cream/95 px-3 py-1.5 text-center text-[0.72rem] font-medium uppercase tracking-[0.14em] text-ink transition-all duration-300",
                      isActive ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100",
                    )}
                    aria-hidden
                  >
                    {item.label}
                  </span>
                </motion.div>
              </Link>
            </motion.li>
          );
        })}
      </ul>
    </motion.section>
  );
}
