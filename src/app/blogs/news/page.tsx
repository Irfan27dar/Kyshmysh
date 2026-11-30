import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageHeader } from "@/components/ui/PageHeader";
import { Reveal } from "@/components/ui/Reveal";
import { container } from "@/components/ui/styles";
import { getPosts } from "@/lib/catalog";
import { cn, formatDate } from "@/lib/format";

const PER_PAGE = 6;
type Props = { searchParams: Promise<{ tag?: string; page?: string }> };

export const metadata: Metadata = {
  title: "Journal",
  description: "Style notes, fabric guides and Dubai dressing tips from Kyshmysh.",
  alternates: { canonical: "/blogs/news" },
};

export default async function JournalPage({ searchParams }: Props) {
  const sp = await searchParams;
  const all = getPosts();
  const tags = [...new Set(all.flatMap((p) => p.tags))].sort();
  const tag = sp.tag && tags.includes(sp.tag) ? sp.tag : null;
  const list = tag ? all.filter((p) => p.tags.includes(tag)) : all;
  const pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
  const page = Math.min(pages, Math.max(1, Number(sp.page) || 1));
  const shown = list.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const [lead, ...rest] = shown;
  const href = (t: string | null, p = 1) => {
    const q = new URLSearchParams();
    if (t) q.set("tag", t);
    if (p > 1) q.set("page", String(p));
    const s = q.toString();
    return s ? `/blogs/news?${s}` : "/blogs/news";
  };

  return (
    <>
      <PageHeader crumbs={[{ label: "Journal" }]} kicker="The journal" title="Style notes from Dubai" intro="Fabric guides, modest dressing ideas and how to wear print in the heat.">
        <nav aria-label="Journal topics" className="mt-7 flex flex-wrap gap-2">
          {[null, ...tags].map((t) => {
            const active = t === tag;
            return (
              <Link
                key={t ?? "all"}
                href={href(t)}
                aria-current={active ? "page" : undefined}
                className={cn("rounded-full border px-4 py-2 text-[0.85rem]", active ? "border-ink bg-ink text-cream" : "border-line bg-white/50 hover:border-ink")}
              >
                {t ?? "All stories"}
              </Link>
            );
          })}
        </nav>
      </PageHeader>

      <div className={`${container} py-14`}>
        {lead && (
          <Reveal>
            <Link href={`/blogs/news/${lead.slug}`} className="group grid items-center gap-8 lg:grid-cols-[1.3fr_1fr] lg:gap-14">
              <div className="relative aspect-[16/10] overflow-hidden rounded-[6px] bg-sand">
                {lead.image && <Image src={lead.image} alt="" fill priority sizes="(min-width: 1024px) 55vw, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.03]" />}
              </div>
              <div>
                <p className="text-[0.75rem] uppercase tracking-[0.18em] text-muted">
                  {lead.tags.join(" · ")} — {formatDate(lead.publishedAt)}
                </p>
                <h2 className="mt-3 font-display text-[2.2rem] leading-tight group-hover:underline underline-offset-4 sm:text-[2.7rem]">{lead.title}</h2>
                <p className="mt-4 leading-relaxed text-ink-soft">{lead.excerpt}…</p>
                <span className="mt-5 inline-block text-[0.8rem] font-medium uppercase tracking-[0.16em]">Read the story →</span>
              </div>
            </Link>
          </Reveal>
        )}
        {rest.length > 0 && (
          <ul className="mt-16 grid gap-x-8 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
            {rest.map((post, i) => (
              <Reveal as="li" key={post.slug} delay={(i % 3) * 0.06}>
                <article>
                  <Link href={`/blogs/news/${post.slug}`} className="group block">
                    <div className="relative aspect-[3/2] overflow-hidden rounded-[6px] bg-sand">
                      {post.image && <Image src={post.image} alt="" fill sizes="(min-width: 1024px) 31vw, (min-width: 768px) 46vw, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />}
                    </div>
                    <p className="mt-4 text-[0.75rem] uppercase tracking-[0.16em] text-muted">{formatDate(post.publishedAt)}</p>
                    <h2 className="mt-1.5 font-display text-[1.55rem] leading-snug group-hover:underline underline-offset-4">{post.title}</h2>
                    <p className="mt-2 line-clamp-3 text-[0.95rem] text-ink-soft">{post.excerpt}</p>
                  </Link>
                </article>
              </Reveal>
            ))}
          </ul>
        )}

        {pages > 1 && (
          <nav aria-label="Journal pages" className="mt-16 flex items-center justify-center gap-2">
            {page > 1 && (
              <Link href={href(tag, page - 1)} className="rounded-full border border-line px-4 py-2 text-[0.88rem] hover:border-ink">
                ← Newer
              </Link>
            )}
            {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
              <Link
                key={n}
                href={href(tag, n)}
                aria-current={n === page ? "page" : undefined}
                className={cn("grid size-10 place-items-center rounded-full text-[0.9rem]", n === page ? "bg-ink text-cream" : "hover:bg-sand")}
              >
                {n}
              </Link>
            ))}
            {page < pages && (
              <Link href={href(tag, page + 1)} className="rounded-full border border-line px-4 py-2 text-[0.88rem] hover:border-ink">
                Older →
              </Link>
            )}
          </nav>
        )}
      </div>
    </>
  );
}
