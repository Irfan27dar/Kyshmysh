import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { ProductCard } from "@/components/product/ProductCard";
import { container, displayH2, eyebrow } from "@/components/ui/styles";
import { getCollectionProducts, getPost, getPosts, summarize } from "@/lib/catalog";
import { formatDate } from "@/lib/format";
import { site } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return getPosts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return { title: "Article not found" };
  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: `/blogs/news/${slug}` },
    openGraph: { type: "article", title: post.title, description: post.excerpt, publishedTime: post.publishedAt, images: post.image ? [post.image] : undefined },
  };
}

const shopFor: Record<string, string> = { Dresses: "maxi-dresses", Kimonos: "kimonos", Loungewear: "loungewear", "Fabric guides": "dresses" };

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();
  const others = getPosts().filter((p) => p.slug !== slug);
  const related = [...others.filter((p) => p.tags.some((t) => post.tags.includes(t))), ...others].filter((p, i, a) => a.indexOf(p) === i).slice(0, 3);
  const shopHandle = shopFor[post.tags[0]] ?? "all";
  const shop = getCollectionProducts(shopHandle).filter((p) => p.available).slice(0, 4).map(summarize);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    datePublished: post.publishedAt,
    image: post.image ?? undefined,
    author: { "@type": "Organization", name: "Kyshmysh" },
    publisher: { "@type": "Organization", name: "Kyshmysh", url: site.url },
  };

  return (
    <>
      <article>
        <header className={`${container} pt-6`}>
          <Breadcrumbs items={[{ label: "Journal", href: "/blogs/news" }, { label: post.title }]} />
          <div className="mx-auto mt-10 max-w-3xl text-center">
            <p className={eyebrow}>{post.tags.join(" · ")}</p>
            <h1 className="mt-4 font-display text-[2.4rem] font-medium leading-[1.05] sm:text-[3.4rem]">{post.title}</h1>
            <p className="mt-5 text-[0.85rem] text-muted">
              <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time> · {post.author}
            </p>
          </div>
          {post.image && (
            <div className="relative mx-auto mt-10 aspect-[16/9] max-w-5xl overflow-hidden rounded-[6px] bg-sand">
              <Image src={post.image} alt="" fill priority sizes="(min-width: 1024px) 64rem, 100vw" className="object-cover" />
            </div>
          )}
        </header>
        <div className={`${container} py-14`}>
          <div className="prose-ky mx-auto max-w-[68ch] text-[1.06rem]" dangerouslySetInnerHTML={{ __html: post.body }} />
          <div className="mx-auto mt-14 flex max-w-[68ch] flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
            <Link href="/blogs/news" className="text-[0.9rem] underline underline-offset-4">
              ← Back to the journal
            </Link>
            <div className="flex flex-wrap gap-2">
              {post.tags.map((t) => (
                <Link key={t} href={`/blogs/news?tag=${encodeURIComponent(t)}`} className="rounded-full bg-sand px-3 py-1.5 text-[0.82rem] hover:bg-linen">
                  {t}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </article>

      {shop.length > 0 && (
        <section className={`${container} pt-6`} aria-labelledby="shop-story">
          <p className={eyebrow}>Shop the story</p>
          <h2 id="shop-story" className={`${displayH2} mt-2`}>
            Pieces to try
          </h2>
          <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
            {shop.map((p) => (
              <li key={p.handle}>
                <ProductCard product={p} />
              </li>
            ))}
          </ul>
        </section>
      )}

      {related.length > 0 && (
        <section className={`${container} pt-20`} aria-labelledby="more-stories">
          <h2 id="more-stories" className={displayH2}>
            More from the journal
          </h2>
          <ul className="mt-10 grid gap-8 md:grid-cols-3">
            {related.map((p) => (
              <li key={p.slug}>
                <Link href={`/blogs/news/${p.slug}`} className="group block">
                  <div className="relative aspect-[3/2] overflow-hidden rounded-[6px] bg-sand">
                    {p.image && <Image src={p.image} alt="" fill sizes="(min-width: 768px) 31vw, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />}
                  </div>
                  <p className="mt-4 text-[0.75rem] uppercase tracking-[0.16em] text-muted">{formatDate(p.publishedAt)}</p>
                  <h3 className="mt-1.5 font-display text-[1.4rem] leading-snug group-hover:underline underline-offset-4">{p.title}</h3>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}
