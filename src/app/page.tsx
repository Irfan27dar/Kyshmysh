import Image from "next/image";
import Link from "next/link";
import { LookbookHero, type HeroLook } from "@/components/home/LookbookHero";
import { looks } from "@/lib/looks";
import { Reveal } from "@/components/ui/Reveal";
import { ArrowRight, Bloom, InstagramIcon, StarIcon } from "@/components/ui/Icons";
import { btn, container, displayH2, eyebrow } from "@/components/ui/styles";
import { NewsletterForm } from "@/components/layout/NewsletterForm";
import { collectionImage, getAllProducts, getCollectionProducts, getPosts, getProduct, toQuick } from "@/lib/catalog";
import { ArchLineup } from "@/components/motion/ArchLineup";
import { ClothesRail } from "@/components/motion/ClothesRail";
import { RunwayCarousel } from "@/components/motion/RunwayCarousel";
import { categories, site, testimonials, values } from "@/lib/site";
import { cn, formatDate } from "@/lib/format";

export const metadata = {
  title: { absolute: "Kyshmysh — Printed cotton kaftans, dresses & kimonos | Dubai" },
  alternates: { canonical: "/" },
};

const lineupOrder = ["bags", "kimonos", "dresses", "kaftans", "co-ords", "loungewear", "men"];

function SectionHead({ kicker, title, href, cta }: { kicker: string; title: string; href?: string; cta?: string }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className={eyebrow}>{kicker}</p>
        <h2 className={`${displayH2} mt-2`}>{title}</h2>
      </div>
      {href && (
        <Link href={href} className="group inline-flex items-center gap-2 text-[0.8rem] font-medium uppercase tracking-[0.16em] text-ink">
          <span className="underline-offset-4 group-hover:underline">{cta}</span>
          <ArrowRight width={16} height={16} className="transition-transform group-hover:translate-x-1" />
        </Link>
      )}
    </div>
  );
}

export default function HomePage() {
  const heroLooks: HeroLook[] = looks.flatMap((l) => {
    const p = getProduct(l.handle);
    return p && p.available ? [{ ...l, product: toQuick(p) }] : [];
  });
  const newIn = getAllProducts().filter((p) => p.available && p.images.length).slice(0, 12).map(toQuick);
  const runway = getCollectionProducts("featured-products").filter((p) => p.available && p.images.length).slice(0, 6).map(toQuick);
  const arches = lineupOrder.map((k) => {
    const c = categories.find((x) => x.key === k)!;
    const img = collectionImage(c.handle);
    return { key: c.key, label: c.label, href: `/collections/${c.handle}`, count: getCollectionProducts(c.handle).length, image: img.src, alt: img.alt, tone: c.tone, fill: c.fill };
  });
  const posts = getPosts().slice(0, 3);
  const igImages = [
    { src: "/images/blue-dress-creek.webp", alt: "Blue block-printed Kyshmysh dress by the water" },
    { src: "/images/kimono-doorway.webp", alt: "Pink Kyshmysh kimono dress in front of a carved wooden door" },
    { src: "/images/blue-dress-courtyard.webp", alt: "Model twirling in a blue floral Kyshmysh midi dress" },
    { src: "/images/hero-creek-skirt-set.webp", alt: "Lime and blue Kyshmysh skirt set at golden hour" },
  ];

  return (
    <>
      <LookbookHero looks={heroLooks} />

      {/* Values */}
      <section aria-label="What makes Kyshmysh" className="border-y border-line bg-sand/50">
        <ul className={`${container} grid grid-cols-2 gap-x-6 gap-y-8 py-10 lg:grid-cols-4`}>
          {values.map((v, i) => (
            <Reveal as="li" key={v.title} delay={i * 0.06} className="flex gap-3">
              <Bloom width={26} height={26} className="mt-0.5 shrink-0 text-gold" />
              <div>
                <p className="font-display text-[1.3rem] leading-tight">{v.title}</p>
                <p className="mt-1 text-[0.88rem] leading-relaxed text-ink-soft">{v.text}</p>
              </div>
            </Reveal>
          ))}
        </ul>
      </section>

      {/* Shop by category — arch lineup */}
      <div className="mt-20 sm:mt-24">
        <ArchLineup
          items={arches}
          kicker="Shop by category"
          title={
            <>
              Made for every <em className="font-normal italic">kind</em> of you
            </>
          }
          intro="Different prints, different moods, one effortless way to dress."
          cta={{ label: "All collections", href: "/collections" }}
        />
      </div>

      {/* New in — clothes rail */}
      <div className={`${container} pt-20 sm:pt-28`}>
        <ClothesRail products={newIn} kicker="Just landed" title="New on the rail" href="/collections/all?sort=newest" cta="Shop all new" />
      </div>

      {/* Editorial story */}
      <section className="mt-24 bg-blush/45 sm:mt-32">
        <div className={`${container} grid items-center gap-10 py-16 lg:grid-cols-2 lg:gap-20 lg:py-24`}>
          <Reveal className="relative">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[6px]">
              <Image
                src="/images/kimono-doorway.webp"
                alt="Model wearing a pink and ivory block-printed Kyshmysh kimono dress in Al Seef, Dubai"
                fill
                sizes="(min-width: 1024px) 45vw, 100vw"
                className="object-cover object-[50%_45%]"
              />
            </div>
            <div className="absolute -right-3 -top-3 hidden h-24 w-24 rounded-full border border-gold/60 sm:block" aria-hidden />
          </Reveal>
          <Reveal delay={0.1}>
            <p className={eyebrow}>Our story</p>
            <h2 className={`${displayH2} mt-3`}>It started with pyjamas</h2>
            <div className="mt-6 space-y-4 text-[1.05rem] leading-relaxed text-ink-soft">
              <p>
                Kyshmysh began with pyjamas. Founder Rosh designed bold, one-of-a-kind pieces for herself — and when friends kept asking for their own, a label
                was born.
              </p>
              <p>
                Today every piece is sewn from high-grade materials sourced from craftspeople, who set fair prices for their work. Prints are hand block or
                screen printed, so small variations are part of what makes each one special.
              </p>
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/pages/about-us" className={cn(btn.base, btn.primary)}>
                Read our story
              </Link>
              <Link href="/pages/washing-instructions" className={cn(btn.base, btn.outline)}>
                Caring for your prints
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Top picks — runway */}
      {runway.length > 0 && (
        <section className={`${container} pt-20 sm:pt-28`} aria-labelledby="runway-heading">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className={eyebrow}>Store picks</p>
              <h2 id="runway-heading" className={`${displayH2} mt-2`}>
                Not a store. <em className="font-normal italic text-rose">A runway.</em>
              </h2>
            </div>
            <Link href="/collections/featured-products" className="group inline-flex items-center gap-2 text-[0.8rem] font-medium uppercase tracking-[0.16em]">
              <span className="underline-offset-4 group-hover:underline">See the edit</span>
              <ArrowRight width={16} height={16} />
            </Link>
          </div>
          <RunwayCarousel products={runway} kicker="Top collections" title="Store picks runway" />
        </section>
      )}

      {/* Testimonials */}
      <section className="mt-24 sm:mt-32" aria-labelledby="reviews-title">
        <div className={container}>
          <div className="text-center">
            <p className={eyebrow}>Kind words</p>
            <h2 id="reviews-title" className={`${displayH2} mt-2`}>
              From our customers
            </h2>
          </div>
        </div>
        <ul className="no-scrollbar mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-4 sm:px-6 lg:mx-auto lg:grid lg:max-w-[1440px] lg:grid-cols-3 lg:gap-6 lg:overflow-visible lg:px-10">
          {testimonials.map((t, i) => (
            <Reveal
              as="li"
              key={t.name}
              delay={(i % 3) * 0.06}
              className="w-[82vw] max-w-[380px] shrink-0 snap-start rounded-[6px] border border-line bg-white/60 p-7 lg:w-auto lg:max-w-none"
            >
              <figure className="flex h-full flex-col">
                <div className="flex gap-0.5 text-gold" role="img" aria-label={`${t.rating} out of 5 stars`}>
                  {Array.from({ length: 5 }).map((_, s) => (
                    <StarIcon key={s} width={16} height={16} filled={s < t.rating} />
                  ))}
                </div>
                <blockquote className="mt-4 flex-1 font-display text-[1.25rem] leading-snug text-ink">“{t.quote}”</blockquote>
                <figcaption className="mt-5 text-[0.8rem] uppercase tracking-[0.16em] text-muted">
                  {t.name}
                  {"place" in t && t.place ? ` · ${t.place}` : ""}
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </ul>
        <p className="mt-2 text-center text-[0.78rem] text-muted">Customer messages as shared on kyshmysh.com.</p>
      </section>

      {/* Journal */}
      <section className={`${container} pt-20 sm:pt-28`}>
        <SectionHead kicker="The journal" title="Style notes from Dubai" href="/blogs/news" cta="Read the journal" />
        <ul className="mt-10 grid gap-8 md:grid-cols-3">
          {posts.map((post, i) => (
            <Reveal as="li" key={post.slug} delay={i * 0.06}>
              <Link href={`/blogs/news/${post.slug}`} className="group block">
                <div className="relative aspect-[3/2] overflow-hidden rounded-[6px] bg-sand">
                  {post.image && (
                    <Image src={post.image} alt="" fill sizes="(min-width: 768px) 31vw, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
                  )}
                </div>
                <p className="mt-4 text-[0.75rem] uppercase tracking-[0.16em] text-muted">{formatDate(post.publishedAt)}</p>
                <h3 className="mt-1.5 font-display text-[1.45rem] leading-snug group-hover:underline underline-offset-4">{post.title}</h3>
              </Link>
            </Reveal>
          ))}
        </ul>
      </section>

      {/* Instagram */}
      <section className={`${container} pt-20 sm:pt-28`} aria-labelledby="ig-title">
        <div className="grid items-center gap-8 rounded-[8px] bg-ink p-6 text-cream sm:p-10 lg:grid-cols-[1fr_2fr] lg:gap-12">
          <div>
            <p className="text-[0.72rem] font-medium uppercase tracking-[0.24em] text-gold-soft">#KyshmyshLove</p>
            <h2 id="ig-title" className="mt-3 font-display text-[2.3rem] leading-tight">
              Follow along on Instagram
            </h2>
            <p className="mt-3 text-cream/75">New prints, behind-the-scenes and how our community wears Kyshmysh.</p>
            <a href={site.instagram.url} target="_blank" rel="noopener noreferrer" className={cn(btn.base, btn.light, "mt-7")}>
              <InstagramIcon width={18} height={18} /> {site.instagram.handle}
            </a>
          </div>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {igImages.map((img) => (
              <li key={img.src}>
                <a href={site.instagram.url} target="_blank" rel="noopener noreferrer" className="group relative block aspect-square overflow-hidden rounded-[4px]">
                  <Image src={img.src} alt={img.alt} fill sizes="(min-width: 1024px) 14vw, 45vw" className="object-cover object-top transition-transform duration-700 group-hover:scale-105" />
                  <span className="sr-only">Open Kyshmysh on Instagram</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Newsletter */}
      <section className={`${container} pt-20 sm:pt-28`}>
        <Reveal className="mx-auto max-w-xl text-center">
          <Bloom width={34} height={34} className="mx-auto text-gold" />
          <h2 className={`${displayH2} mt-4`}>Be the first to see new prints</h2>
          <p className="mt-3 text-ink-soft">Small batches sell out. Join the list for new drops and restocks.</p>
          <div className="mt-8 text-left">
            <NewsletterForm />
          </div>
        </Reveal>
      </section>
    </>
  );
}
