"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { ProductImage } from "@/lib/types";
import { ChevronLeft, ChevronRight } from "@/components/ui/Icons";
import { cn } from "@/lib/format";

/** Mobile: swipeable scroll-snap strip with dots. Desktop: thumbnails + large image. */
export function Gallery({ images, title }: { images: ProductImage[]; title: string }) {
  const [active, setActive] = useState(0);
  const strip = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = strip.current;
    if (!el) return;
    const onScroll = () => setActive(Math.round(el.scrollLeft / el.clientWidth));
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, []);

  const go = (i: number) => {
    const n = (i + images.length) % images.length;
    setActive(n);
    strip.current?.scrollTo({ left: n * strip.current.clientWidth, behavior: "smooth" });
  };

  if (!images.length) return <div className="aspect-[3/4] rounded-[6px] bg-sand" />;

  return (
    <div className="lg:grid lg:grid-cols-[84px_1fr] lg:gap-4" aria-roledescription="carousel" aria-label={`${title} images`}>
      {/* Thumbnails (desktop) */}
      <ul className="no-scrollbar hidden max-h-[calc(100vh-180px)] flex-col gap-3 overflow-y-auto lg:flex">
        {images.map((img, i) => (
          <li key={img.src}>
            <button
              type="button"
              onClick={() => go(i)}
              aria-label={`Show image ${i + 1} of ${images.length}`}
              aria-current={i === active}
              className={cn(
                "relative block aspect-[3/4] w-full overflow-hidden rounded-[4px] bg-sand ring-offset-2 ring-offset-cream transition",
                i === active ? "ring-2 ring-ink" : "opacity-70 hover:opacity-100",
              )}
            >
              <Image src={img.src} alt="" fill sizes="84px" className="object-cover" />
            </button>
          </li>
        ))}
      </ul>

      <div className="relative">
        <div ref={strip} className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto rounded-[6px] bg-sand" tabIndex={0} aria-live="polite">
          {images.map((img, i) => (
            <div
              key={img.src}
              className="relative aspect-[3/4] w-full shrink-0 snap-center"
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${images.length}`}
            >
              <Image
                src={img.src}
                alt={img.alt}
                fill
                priority={i === 0}
                quality={90}
                sizes="(min-width: 1024px) 52vw, 100vw"
                className="object-cover"
              />
            </div>
          ))}
        </div>
        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => go(active - 1)}
              aria-label="Previous image"
              className="absolute left-3 top-1/2 hidden size-11 -translate-y-1/2 place-items-center rounded-full bg-cream/90 shadow-sm transition hover:bg-cream sm:grid"
            >
              <ChevronLeft />
            </button>
            <button
              type="button"
              onClick={() => go(active + 1)}
              aria-label="Next image"
              className="absolute right-3 top-1/2 hidden size-11 -translate-y-1/2 place-items-center rounded-full bg-cream/90 shadow-sm transition hover:bg-cream sm:grid"
            >
              <ChevronRight />
            </button>
            <div className="mt-3 flex justify-center gap-1.5 lg:hidden">
              {images.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => go(i)}
                  aria-label={`Show image ${i + 1}`}
                  className="grid size-6 place-items-center"
                >
                  <span className={cn("block h-1.5 rounded-full transition-all", i === active ? "w-5 bg-ink" : "w-1.5 bg-ink/25")} />
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
