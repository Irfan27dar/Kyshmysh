import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PageHeader } from "@/components/ui/PageHeader";
import { ProductBrowser } from "@/components/product/ProductBrowser";
import { container } from "@/components/ui/styles";
import { getCollection, getCollectionProducts, getCollections, summarize } from "@/lib/catalog";
import { categories, megaMenu } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return [{ slug: "all" }, ...getCollections().map((c) => ({ slug: c.handle }))];
}

const INTROS: Record<string, string> = {
  all: "Every print, piece and accessory in the store — from long kaftans to gold-plated earrings.",
  dresses: "Breathable cotton dresses in bold, hand block-printed patterns — maxi, midi and short, made for warm days.",
  kaftan: "Relaxed kaftans in printed cotton. Easy to throw on, easy to style up with a belt and heels.",
  kimonos: "Light cotton kimonos to layer over anything — at the beach, at brunch or at home.",
  loungewear: "Printed cotton pyjamas and lounge sets, made for comfort and bold enough to wear out.",
  "co-ord-set": "Matching sets in our signature prints — skirts, pants and shorts with tops to mix and match.",
  bags: "Quilted totes, wash bags and sling bags in Kyshmysh prints.",
  jewelry: "18K gold-plated earrings and necklaces to finish a print.",
  men: "Linen co-ord sets and easy pieces for him.",
  accessories: "Bags, jewellery and finishing touches.",
};

function siblingsOf(handle: string) {
  const group = megaMenu.find((g) => g.links.some((l) => l.href === `/collections/${handle}`));
  return group ? group.links : [];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const c = getCollection(slug);
  if (!c) return { title: "Collection not found" };
  const description = c.description || INTROS[slug] || `Shop ${c.title} from Kyshmysh — printed cotton fashion designed in Dubai.`;
  return {
    title: c.title,
    description,
    alternates: { canonical: `/collections/${slug}` },
    openGraph: { title: `${c.title} | Kyshmysh`, description, images: c.image ? [c.image] : undefined },
  };
}

export default async function CollectionPage({ params }: Props) {
  const { slug } = await params;
  const collection = getCollection(slug);
  if (!collection) notFound();
  const products = getCollectionProducts(slug).map(summarize);
  const siblings = siblingsOf(slug);
  const isCategory = categories.some((c) => c.handle === slug);

  return (
    <>
      <PageHeader
        crumbs={[{ label: "Collections", href: "/collections" }, { label: collection.title }]}
        kicker={`${products.length} pieces`}
        title={collection.title}
        intro={collection.description || INTROS[slug]}
      >
        {siblings.length > 1 && (
          <nav aria-label="Related collections" className="no-scrollbar -mx-4 mt-7 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
            {siblings.map((s) => {
              const active = s.href === `/collections/${slug}`;
              return (
                <Link
                  key={s.href}
                  href={s.href}
                  aria-current={active ? "page" : undefined}
                  className={`shrink-0 rounded-full border px-4 py-2 text-[0.85rem] transition-colors ${active ? "border-ink bg-ink text-cream" : "border-line bg-white/50 hover:border-ink"}`}
                >
                  {s.label}
                </Link>
              );
            })}
          </nav>
        )}
      </PageHeader>
      <div className={`${container} py-10`}>
        <Suspense fallback={<p className="py-20 text-center text-muted">Loading pieces…</p>}>
          <ProductBrowser products={products} showCategoryFilter={!isCategory || slug === "accessories"} />
        </Suspense>
      </div>
    </>
  );
}
