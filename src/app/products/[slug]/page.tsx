import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Gallery } from "@/components/product/Gallery";
import { ProductForm } from "@/components/product/ProductForm";
import { ClothesRail } from "@/components/motion/ClothesRail";
import { RecentlyViewed } from "@/components/product/RecentlyViewed";
import { AccordionItem } from "@/components/ui/Accordion";
import { LeafIcon, ReturnIcon, TruckIcon } from "@/components/ui/Icons";
import { container, eyebrow } from "@/components/ui/styles";
import { categoryKeys, getAllProducts, getCollection, getProduct, getRelated, sizesOf, toQuick } from "@/lib/catalog";
import { categories, site } from "@/lib/site";
import { formatPrice } from "@/lib/format";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return getAllProducts().map((p) => ({ slug: p.handle }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = getProduct(slug);
  if (!p) return { title: "Product not found" };
  const description = p.excerpt || `${p.title} by Kyshmysh — ${formatPrice(p.price)}.`;
  return {
    title: p.title,
    description,
    alternates: { canonical: `/products/${p.handle}` },
    openGraph: { title: `${p.title} | Kyshmysh`, description, images: p.images.slice(0, 1).map((i) => ({ url: i.src, alt: i.alt })) },
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) notFound();

  const cat = categories.find((c) => c.handles.some((h) => product.collections.includes(h)));
  const parent = cat ? getCollection(cat.handle) : null;
  const related = getRelated(product, 10).filter((p) => p.images.length).map(toQuick);
  const sizes = sizesOf(product);
  const isGarment = !categoryKeys(product).every((k) => k === "Bags" || k === "Jewellery");
  const isCotton = /cotton/i.test(product.description) || product.tags.some((t) => /cotton/i.test(t));

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    image: product.images.map((i) => i.src),
    description: product.excerpt,
    brand: { "@type": "Brand", name: "Kyshmysh" },
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: "AED",
      lowPrice: Math.min(...product.variants.map((v) => v.price)),
      highPrice: Math.max(...product.variants.map((v) => v.price)),
      availability: product.available ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      url: `${site.url}/products/${product.handle}`,
    },
  };

  return (
    <>
      <div className={`${container} pt-6`}>
        <Breadcrumbs
          items={[
            ...(parent ? [{ label: parent.title, href: `/collections/${parent.handle}` }] : [{ label: "Shop", href: "/collections/all" }]),
            { label: product.title },
          ]}
        />
      </div>

      <section className={`${container} mt-6 grid gap-10 lg:grid-cols-[1.15fr_1fr] lg:gap-16`}>
        <Gallery images={product.images} title={product.title} />

        <div className="lg:sticky lg:top-28 lg:self-start">
          {cat && (
            <Link href={`/collections/${cat.handle}`} className={`${eyebrow} hover:underline underline-offset-4`}>
              {cat.label}
            </Link>
          )}
          <h1 className="mt-2 font-display text-[2.4rem] font-medium leading-[1.05] sm:text-[3rem]">{product.title}</h1>
          <div className="mt-4">
            <ProductForm
              product={{
                handle: product.handle,
                title: product.title,
                options: product.options,
                variants: product.variants,
                images: product.images,
                price: product.price,
                available: product.available,
              }}
            />
          </div>

          <ul className="mt-8 grid gap-3 rounded-lg bg-sand/60 p-5 text-[0.9rem] text-ink-soft">
            <li className="flex gap-3">
              <TruckIcon width={20} height={20} className="shrink-0 text-ink" />
              <span>
                <strong className="font-medium text-ink">Free UAE delivery over AED {site.freeShippingThreshold}.</strong> Usually next day, within 2 days.
              </span>
            </li>
            <li className="flex gap-3">
              <ReturnIcon width={20} height={20} className="shrink-0 text-ink" />
              <span>Exchanges within 7 days on unworn items in original packaging.</span>
            </li>
            {isCotton && (
              <li className="flex gap-3">
                <LeafIcon width={20} height={20} className="shrink-0 text-ink" />
                <span>Printed cotton, made in small batches.</span>
              </li>
            )}
          </ul>

          <div className="mt-6 border-t border-line">
            <AccordionItem title="Details" defaultOpen>
              {product.description ? (
                <div className="prose-ky text-[0.95rem]" dangerouslySetInnerHTML={{ __html: product.description }} />
              ) : (
                <p className="text-ink-soft">Ask us for more details about this piece.</p>
              )}
            </AccordionItem>
            {isGarment && (
              <AccordionItem title="Size & fit" id="size-fit">
                <div className="prose-ky text-[0.95rem]">
                  {sizes.length > 0 ? <p>Available in: {sizes.join(", ")}.</p> : <p>See the product details above for fit.</p>}
                  <p>Measurements, where available, are listed in the product details. Not sure which size? Email {site.email} or call {site.phoneDisplay} and we’ll help.</p>
                </div>
              </AccordionItem>
            )}
            <AccordionItem title="Delivery & returns">
              <div className="prose-ky text-[0.95rem]">
                <p>{site.deliveryNote} Delivery is free for orders over AED {site.freeShippingThreshold} within the UAE.</p>
                <ul>
                  {site.shippingRates.map((r) => (
                    <li key={r.area}>
                      {r.area} — {formatPrice(r.price)}
                    </li>
                  ))}
                </ul>
                <p>{site.returnsSummary}</p>
                <p>
                  <Link href="/pages/shipping-policy">Shipping policy</Link> · <Link href="/pages/refund-exchange-policy">Refund &amp; exchange policy</Link>
                </p>
              </div>
            </AccordionItem>
            {isGarment && (
              <AccordionItem title="Care">
                <div className="prose-ky text-[0.95rem]">
                  <p>
                    Hand wash in cold water (especially the first few washes), or use a gentle cool delicate cycle with similar colours. Avoid soaking, dry flat in
                    the shade and iron inside out on a cool to medium setting.
                  </p>
                  <p>
                    <Link href="/pages/washing-instructions">Full washing instructions</Link>
                  </p>
                </div>
              </AccordionItem>
            )}
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <div className={`${container} pt-24`}>
          <ClothesRail
            products={related}
            kicker="Complete the look"
            title="You may also like"
            href={parent ? `/collections/${parent.handle}` : "/collections/all"}
            cta={parent ? `More ${parent.title.toLowerCase()}` : "Shop all"}
          />
        </div>
      )}

      <RecentlyViewed exclude={product.handle} />

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}
