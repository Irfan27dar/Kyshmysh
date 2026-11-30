"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { btn, container, eyebrow } from "@/components/ui/styles";
import { ArrowRight, Bloom } from "@/components/ui/Icons";
import { cn } from "@/lib/format";

const ease = [0.22, 1, 0.36, 1] as const;

export function Hero() {
  const reduce = useReducedMotion();
  const fade = (delay: number) =>
    reduce
      ? {}
      : { initial: { opacity: 0, y: 22 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.8, delay, ease } };

  return (
    <section className="relative overflow-hidden">
      <div className={`${container} grid items-center gap-10 pb-14 pt-8 lg:grid-cols-[1fr_1.05fr] lg:gap-16 lg:pb-20 lg:pt-12`}>
        <div className="relative z-10 order-2 lg:order-1">
          <motion.p {...fade(0.1)} className={`${eyebrow} flex items-center gap-2`}>
            <Bloom width={20} height={20} className="text-gold" /> Be bold · Be boho · Be you
          </motion.p>
          <motion.h1
            {...fade(0.2)}
            className="mt-5 font-display text-[3.1rem] font-medium leading-[0.95] tracking-[-0.015em] text-ink sm:text-[4.4rem] xl:text-[5.6rem]"
          >
            Colour that
            <br />
            feels like <em className="font-normal italic text-rose">you</em>
          </motion.h1>
          <motion.p {...fade(0.32)} className="mt-6 max-w-md text-[1.08rem] leading-relaxed text-ink-soft">
            Easy silhouettes and bold, hand block-printed cotton — kaftans, dresses, kimonos and sets made in small batches for everyday Dubai moments.
          </motion.p>
          <motion.div {...fade(0.42)} className="mt-9 flex flex-wrap items-center gap-3">
            <Link href="/collections/all?sort=newest" className={cn(btn.base, btn.primary)}>
              Shop new in <ArrowRight width={16} height={16} />
            </Link>
            <Link href="/collections/kaftan" className={cn(btn.base, btn.outline)}>
              Explore kaftans
            </Link>
          </motion.div>
          <motion.dl {...fade(0.52)} className="mt-12 grid max-w-md grid-cols-3 gap-4 border-t border-line pt-6 text-[0.8rem] text-ink-soft">
            <div>
              <dt className="font-display text-[1.35rem] text-ink">Cotton</dt>
              <dd>breathable &amp; light</dd>
            </div>
            <div>
              <dt className="font-display text-[1.35rem] text-ink">Small batch</dt>
              <dd>made with craftspeople</dd>
            </div>
            <div>
              <dt className="font-display text-[1.35rem] text-ink">AED 400+</dt>
              <dd>free UAE delivery</dd>
            </div>
          </motion.dl>
        </div>

        <div className="relative order-1 lg:order-2">
          <motion.div
            initial={reduce ? false : { opacity: 0, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.2, ease }}
            className="relative ml-auto aspect-[4/5] w-full overflow-hidden rounded-t-[999px] rounded-b-[6px] bg-sand sm:aspect-[5/6] lg:aspect-[4/5] lg:w-[88%]"
          >
            <Image
              src="/images/hero-creek-skirt-set.webp"
              alt="Model in a lime and blue block-printed Kyshmysh skirt set by Dubai Creek at golden hour"
              fill
              priority
              quality={90}
              sizes="(min-width: 1024px) 48vw, 100vw"
              className="object-cover object-[50%_62%]"
            />
          </motion.div>
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.45, ease }}
            className="absolute -bottom-6 left-0 hidden w-[34%] overflow-hidden rounded-[6px] border-[6px] border-cream shadow-[0_24px_50px_-24px_rgba(35,35,35,0.45)] sm:block"
          >
            <Link href="/collections/kimonos" aria-label="Shop kimonos" className="group block">
              <div className="relative aspect-[3/4]">
                <Image
                  src="/images/kimono-doorway-2.webp"
                  alt="Pink block-printed Kyshmysh kimono worn in a sandstone doorway"
                  fill
                  sizes="(min-width: 1024px) 16vw, 34vw"
                  className="object-cover object-[50%_40%] transition-transform duration-700 group-hover:scale-105"
                />
              </div>
            </Link>
          </motion.div>
          <motion.span
            initial={reduce ? false : { opacity: 0, rotate: -20 }}
            animate={{ opacity: 1, rotate: 0 }}
            transition={{ duration: 1.1, delay: 0.6, ease }}
            className="absolute right-3 top-6 hidden size-28 place-items-center rounded-full bg-rose text-center font-display text-[1.05rem] italic leading-tight text-white shadow-lg sm:grid lg:-right-4"
          >
            Shot in
            <br />
            Al Seef,
            <br />
            Dubai
          </motion.span>
        </div>
      </div>
    </section>
  );
}
