import Image from "next/image";
import Link from "next/link";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Reveal } from "@/components/ui/Reveal";
import { Bloom } from "@/components/ui/Icons";
import { btn, container, displayH2, eyebrow } from "@/components/ui/styles";
import { cn } from "@/lib/format";
import { values } from "@/lib/site";
import { getCollectionProducts } from "@/lib/catalog";

export const metadata = {
  title: "About us",
  description: "Kyshmysh began with pyjamas. Meet Rosh, the founder behind the Dubai label of bold, boho, hand block-printed cotton.",
  alternates: { canonical: "/pages/about-us" },
};

/** Copy is based on the live kyshmysh.com/pages/about-us text. */
export default function AboutPage() {
  const pj = getCollectionProducts("loungewear").find((p) => p.available && p.images.length);
  return (
    <>
      <section className={`${container} pt-6`}>
        <Breadcrumbs items={[{ label: "About us" }]} />
        <div className="mt-8 grid items-end gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
          <div>
            <p className={`${eyebrow} flex items-center gap-2`}>
              <Bloom width={18} height={18} className="text-gold" /> Our story
            </p>
            <h1 className="mt-4 font-display text-[3rem] font-medium leading-[0.98] sm:text-[4.4rem]">
              A party
              <br />
              you <em className="font-normal italic text-rose">wear</em>
            </h1>
            <p className="mt-6 max-w-lg text-[1.1rem] leading-relaxed text-ink-soft">
              Kyshmysh is the colourful brainchild of Myglamgypsy — a fashion and beauty lover obsessed with making custom clothes, especially pyjamas that
              scream “me!”
            </p>
          </div>
          <div className="relative aspect-[4/5] overflow-hidden rounded-t-[999px] rounded-b-[6px] bg-sand lg:aspect-[5/6]">
            <Image
              src="/images/kimono-doorway-2.webp"
              alt="Model in a pink Kyshmysh block-printed kimono dress in Al Seef, Dubai"
              fill
              priority
              sizes="(min-width: 1024px) 45vw, 100vw"
              className="object-cover object-[50%_35%]"
            />
          </div>
        </div>
      </section>

      <section className={`${container} grid gap-12 py-20 lg:grid-cols-[1fr_1.3fr] lg:gap-20 lg:py-28`}>
        <Reveal>
          <h2 className={displayH2}>It started with pyjamas</h2>
        </Reveal>
        <Reveal delay={0.08} className="space-y-5 text-[1.08rem] leading-relaxed text-ink-soft">
          <p>
            With an eye for fabrics and prints, Myglamgypsy began designing one-of-a-kind pieces for herself. Her friends couldn’t get enough of them — they
            wished they could have a slice of her style. And that’s how Kyshmysh came to be.
          </p>
          <p>
            Every piece is sewn with love from high-grade materials sourced from craftspeople, who set fair prices for their work. The result is clothing that
            feels like a burst of joy in everyday life: comfortable, chic, and with a splash of pizzazz.
          </p>
        </Reveal>
      </section>

      <section className="bg-blush/45">
        <div className={`${container} grid items-center gap-12 py-20 lg:grid-cols-2 lg:gap-20`}>
          <Reveal className="relative aspect-[4/5] overflow-hidden rounded-[6px]">
            {pj && (
              <Link href={`/products/${pj.handle}`} aria-label={`Shop ${pj.title}`}>
                <Image src={pj.images[0].src} alt={`${pj.title} — printed cotton pyjamas by Kyshmysh`} fill sizes="(min-width: 1024px) 45vw, 100vw" className="object-cover" />
              </Link>
            )}
          </Reveal>
          <Reveal delay={0.08}>
            <p className={eyebrow}>Meet the founder</p>
            <blockquote className="mt-4 font-display text-[1.9rem] leading-snug text-ink sm:text-[2.3rem]">
              “I’m all about rocking bold, boho vibes and diving into the wonderful world of handcrafted fashion.”
            </blockquote>
            <p className="mt-5 text-[0.85rem] uppercase tracking-[0.18em] text-muted">Rosh, founder of Kyshmysh</p>
            <p className="mt-6 text-[1.05rem] leading-relaxed text-ink-soft">
              It all started with friends admiring Rosh’s pyjamas. If you love comfy, stylish pieces with a side of “that’s so me”, Kyshmysh is here to add colour
              and personality to your wardrobe.
            </p>
          </Reveal>
        </div>
      </section>

      <section className={`${container} py-20 lg:py-28`}>
        <div className="text-center">
          <p className={eyebrow}>What we care about</p>
          <h2 className={`${displayH2} mt-2`}>Three big things</h2>
        </div>
        <ul className="mt-12 grid gap-6 md:grid-cols-3">
          {[
            { t: "Responsible sourcing", d: "Materials are sourced responsibly and handpicked from craftspeople." },
            { t: "Top-notch quality", d: "High-grade fabrics, hand block and screen printed, with the small variations that make each piece unique." },
            { t: "Happy craftspeople", d: "The makers we work with set the fair prices for their craft." },
          ].map((v, i) => (
            <Reveal as="li" key={v.t} delay={i * 0.06} className="rounded-[8px] border border-line bg-white/60 p-7">
              <span className="font-display text-[2.6rem] leading-none text-rose">0{i + 1}</span>
              <p className="mt-4 font-display text-[1.6rem]">{v.t}</p>
              <p className="mt-2 text-ink-soft">{v.d}</p>
            </Reveal>
          ))}
        </ul>
        <ul className="mt-14 flex flex-wrap justify-center gap-x-8 gap-y-3 text-[0.8rem] uppercase tracking-[0.2em] text-muted">
          {values.map((v) => (
            <li key={v.title} className="flex items-center gap-2">
              <Bloom width={16} height={16} className="text-gold" />
              {v.title}
            </li>
          ))}
        </ul>
        <div className="mt-14 flex flex-wrap justify-center gap-3">
          <Link href="/collections/all?sort=newest" className={cn(btn.base, btn.primary)}>
            Shop new in
          </Link>
          <Link href="/pages/contact-us" className={cn(btn.base, btn.outline)}>
            Say hello
          </Link>
        </div>
      </section>
    </>
  );
}
