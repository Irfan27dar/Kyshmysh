"use client";

import Image from "next/image";
import Link from "next/link";
import { useStore } from "@/components/store/StoreProvider";
import { formatPrice } from "@/lib/format";
import { container, displayH2, eyebrow } from "@/components/ui/styles";

export function RecentlyViewed({ exclude }: { exclude?: string }) {
  const { recentlyViewed, ready } = useStore();
  const items = recentlyViewed.filter((r) => r.handle !== exclude).slice(0, 6);
  if (!ready || items.length === 0) return null;
  return (
    <section className={`${container} pt-20`} aria-labelledby="recent-title">
      <p className={eyebrow}>Pick up where you left off</p>
      <h2 id="recent-title" className={`${displayH2} mt-2`}>
        Recently viewed
      </h2>
      <ul className="no-scrollbar mt-8 flex gap-4 overflow-x-auto pb-2 sm:gap-6">
        {items.map((p) => (
          <li key={p.handle} className="w-[40vw] max-w-[200px] shrink-0">
            <Link href={`/products/${p.handle}`} className="group block">
              <div className="relative aspect-[3/4] overflow-hidden rounded-[4px] bg-sand">
                {p.image && <Image src={p.image} alt={p.title} fill sizes="200px" className="object-cover transition-transform duration-500 group-hover:scale-105" />}
              </div>
              <p className="mt-2 font-display text-[1.05rem] leading-tight group-hover:underline">{p.title}</p>
              <p className="text-[0.85rem] text-ink-soft">{formatPrice(p.price)}</p>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
