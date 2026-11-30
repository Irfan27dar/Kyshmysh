import Image from "next/image";
import Link from "next/link";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { ArchLineup } from "@/components/motion/ArchLineup";
import { Reveal } from "@/components/ui/Reveal";
import { ArrowRight } from "@/components/ui/Icons";
import { container } from "@/components/ui/styles";
import { collectionImage, getCollection, getCollectionProducts } from "@/lib/catalog";
import { categories, megaMenu } from "@/lib/site";

export const metadata = {
  title: "All collections",
  description: "Shop Kyshmysh by collection — dresses, kaftans, kimonos, co-ord sets, loungewear, bags, jewellery and men.",
  alternates: { canonical: "/collections" },
};

export default function CollectionsPage() {
  const arches = categories
    .filter((c) => ["bags", "kimonos", "dresses", "kaftans", "co-ords", "loungewear", "men"].includes(c.key))
    .map((c) => {
      const img = collectionImage(c.handle);
      return { key: c.key, label: c.label, href: `/collections/${c.handle}`, count: getCollectionProducts(c.handle).length, image: img.src, alt: img.alt, tone: c.tone, fill: c.fill };
    });
  const main = categories.map((c) => ({
    handle: c.handle,
    title: c.label,
    count: getCollectionProducts(c.handle).length,
    image: collectionImage(c.handle),
  }));
  return (
    <>
      <div className={`${container} pt-6`}>
        <Breadcrumbs items={[{ label: "Collections" }]} />
      </div>
      <div className="mt-6">
        <ArchLineup
          items={arches}
          kicker="All collections"
          title={
            <>
              Prints with <em className="font-normal italic">personality</em>
            </>
          }
          intro="Easy cotton shapes in bold, hand block-printed patterns. Pick a category, or browse every piece."
          cta={{ label: "Shop all", href: "/collections/all" }}
          headingLevel="h1"
        />
      </div>
      <section className={`${container} py-14`} aria-label="Browse categories">
        <ul className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3">
          <Reveal as="li" className="col-span-2 lg:col-span-1">
            <Link href="/collections/all" className="group flex h-full min-h-[220px] flex-col justify-between rounded-[6px] bg-rose p-7 text-white">
              <span className="text-[0.72rem] uppercase tracking-[0.22em] text-white/80">Everything</span>
              <span>
                <span className="block font-display text-[2.4rem] leading-none">Shop all</span>
                <span className="mt-3 inline-flex items-center gap-2 text-[0.8rem] uppercase tracking-[0.16em]">
                  {getCollectionProducts("all").length} pieces <ArrowRight width={16} height={16} className="transition-transform group-hover:translate-x-1" />
                </span>
              </span>
            </Link>
          </Reveal>
          {main.map((c, i) => (
            <Reveal as="li" key={c.handle} delay={(i % 3) * 0.05}>
              <Link href={`/collections/${c.handle}`} className="group block">
                <div className="relative aspect-[4/5] overflow-hidden rounded-[6px] bg-sand">
                  {c.image.src && (
                    <Image src={c.image.src} alt={c.image.alt} fill sizes="(min-width: 1024px) 31vw, 48vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
                  )}
                </div>
                <div className="mt-3 flex items-baseline justify-between gap-2">
                  <h2 className="font-display text-[1.6rem] leading-tight group-hover:underline underline-offset-4">{c.title}</h2>
                  <span className="text-[0.82rem] text-muted">{c.count}</span>
                </div>
              </Link>
            </Reveal>
          ))}
        </ul>

        <div className="mt-20 grid gap-10 border-t border-line pt-12 sm:grid-cols-2 lg:grid-cols-4">
          {megaMenu.map((g) => (
            <nav key={g.title} aria-label={g.title}>
              <h2 className="font-display text-[1.4rem]">{g.title}</h2>
              <ul className="mt-4 space-y-2.5">
                {g.links.map((l) => {
                  const handle = l.href.split("/").pop()!;
                  const n = getCollection(handle) ? getCollectionProducts(handle).length : null;
                  return (
                    <li key={l.href}>
                      <Link href={l.href} className="text-ink-soft hover:text-rose-deep">
                        {l.label} {n !== null && <span className="text-muted">({n})</span>}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>
          ))}
        </div>
      </section>
    </>
  );
}
