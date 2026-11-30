import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/ui/PageHeader";
import { container } from "@/components/ui/styles";
import { policies } from "@/lib/catalog";
import { site } from "@/lib/site";
import { formatPrice } from "@/lib/format";

/** Policy & info pages. Body copy is the live store's text (src/data/policies.json). */
const PAGES = {
  "shipping-policy": { key: "shipping", title: "Shipping policy", kicker: "Help", description: "Delivery charges, timings and international shipping for Kyshmysh orders." },
  "refund-exchange-policy": { key: "refund", title: "Refund & exchange policy", kicker: "Help", description: "How refunds for faulty items and exchanges within 7 days work at Kyshmysh." },
  "washing-instructions": { key: "washing", title: "Washing instructions", kicker: "Care", description: "How to wash and care for hand block-printed cotton and linen pieces." },
  "privacy-policy": { key: "privacy", title: "Privacy policy", kicker: "Legal", description: "How Kyshmysh collects, uses and discloses personal information." },
  "terms-and-conditions": { key: "terms", title: "Terms & conditions", kicker: "Legal", description: "The terms of service for using the Kyshmysh store." },
} as const;

type Slug = keyof typeof PAGES;
type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export function generateStaticParams() {
  return Object.keys(PAGES).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = PAGES[slug as Slug];
  if (!p) return {};
  return { title: p.title, description: p.description, alternates: { canonical: `/pages/${slug}` } };
}

const related: { href: string; label: string }[] = [
  { href: "/pages/shipping-policy", label: "Shipping policy" },
  { href: "/pages/refund-exchange-policy", label: "Refund & exchange" },
  { href: "/pages/washing-instructions", label: "Washing instructions" },
  { href: "/pages/privacy-policy", label: "Privacy policy" },
  { href: "/pages/terms-and-conditions", label: "Terms & conditions" },
  { href: "/pages/contact-us", label: "Contact us" },
];

export default async function InfoPage({ params }: Props) {
  const { slug } = await params;
  const page = PAGES[slug as Slug];
  if (!page) notFound();
  const html = policies[page.key];

  return (
    <>
      <PageHeader crumbs={[{ label: page.title }]} kicker={page.kicker} title={page.title} />
      <div className={`${container} grid gap-12 py-14 lg:grid-cols-[1fr_280px] lg:gap-20`}>
        <article className="max-w-3xl">
          {slug === "shipping-policy" && (
            <div className="mb-10 grid gap-4 sm:grid-cols-2">
              <div className="rounded-[8px] bg-blush/50 p-6">
                <p className="text-[0.72rem] uppercase tracking-[0.2em] text-rose-deep">UAE delivery</p>
                <p className="mt-2 font-display text-[1.8rem] leading-tight">Free over {formatPrice(site.freeShippingThreshold)}</p>
                <p className="mt-1 text-[0.9rem] text-ink-soft">Within 2 days — in most cases next day.</p>
              </div>
              <div className="rounded-[8px] border border-line bg-white/60 p-6">
                <p className="text-[0.72rem] uppercase tracking-[0.2em] text-muted">Below the threshold</p>
                <table className="mt-2 w-full text-[0.92rem]">
                  <caption className="sr-only">Delivery charges by emirate</caption>
                  <tbody>
                    {site.shippingRates.map((r) => (
                      <tr key={r.area} className="border-b border-line last:border-0">
                        <th scope="row" className="py-1.5 text-left font-normal text-ink-soft">
                          {r.area}
                        </th>
                        <td className="py-1.5 text-right">{formatPrice(r.price)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
          <div className="prose-ky" dangerouslySetInnerHTML={{ __html: html }} />
          <p className="mt-12 rounded-lg bg-sand/60 p-5 text-[0.92rem] text-ink-soft">
            Questions? Email{" "}
            <a href={`mailto:${site.email}`} className="underline underline-offset-4">
              {site.email}
            </a>{" "}
            or call{" "}
            <a href={`tel:${site.phone}`} className="underline underline-offset-4">
              {site.phoneDisplay}
            </a>
            .
          </p>
        </article>
        <aside>
          <nav aria-label="Help pages" className="lg:sticky lg:top-28">
            <h2 className="text-[0.72rem] font-medium uppercase tracking-[0.2em] text-muted">Help &amp; policies</h2>
            <ul className="mt-4 space-y-1">
              {related.map((r) => {
                const active = r.href === `/pages/${slug}`;
                return (
                  <li key={r.href}>
                    <Link
                      href={r.href}
                      aria-current={active ? "page" : undefined}
                      className={`block rounded-md px-3 py-2 text-[0.95rem] transition-colors ${active ? "bg-sand text-ink" : "text-ink-soft hover:bg-sand/60 hover:text-ink"}`}
                    >
                      {r.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </aside>
      </div>
    </>
  );
}
