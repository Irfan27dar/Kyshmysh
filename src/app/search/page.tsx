import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PageHeader } from "@/components/ui/PageHeader";
import { ProductBrowser } from "@/components/product/ProductBrowser";
import { SearchBox } from "@/components/product/SearchBox";
import { container } from "@/components/ui/styles";
import { getCollections, searchProducts, summarize } from "@/lib/catalog";

type Props = { searchParams: Promise<{ q?: string | string[] }> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const q = String((await searchParams).q ?? "").trim();
  return { title: q ? `Search: ${q}` : "Search", robots: { index: false, follow: true } };
}

const suggestions = ["Long kaftan", "Kimono", "Maxi dress", "Skirt set", "Pyjamas", "Quilted tote", "Wash bag", "Earrings"];

export default async function SearchPage({ searchParams }: Props) {
  const raw = (await searchParams).q;
  const q = String(Array.isArray(raw) ? raw[0] : raw ?? "").trim().slice(0, 80);
  const results = q ? searchProducts(q).map(summarize) : [];
  const matchingCollections = q
    ? getCollections().filter((c) => c.title.toLowerCase().includes(q.toLowerCase())).slice(0, 6)
    : [];

  return (
    <>
      <PageHeader
        crumbs={[{ label: "Search" }]}
        kicker="Search"
        title={q ? `Results for “${q}”` : "Search the store"}
        intro={q ? `${results.length} ${results.length === 1 ? "piece" : "pieces"} found.` : "Search by product name, print, category or style."}
      >
        <div className="mt-7 max-w-xl">
          <SearchBox initial={q} />
        </div>
        {matchingCollections.length > 0 && (
          <div className="mt-5 flex flex-wrap gap-2">
            <span className="self-center text-[0.82rem] text-muted">Collections:</span>
            {matchingCollections.map((c) => (
              <Link key={c.handle} href={`/collections/${c.handle}`} className="rounded-full bg-white/70 px-4 py-2 text-[0.85rem] hover:bg-white">
                {c.title}
              </Link>
            ))}
          </div>
        )}
      </PageHeader>

      <div className={`${container} py-10`}>
        {!q ? (
          <div className="py-10">
            <h2 className="font-display text-[1.6rem]">Popular searches</h2>
            <ul className="mt-4 flex flex-wrap gap-2">
              {suggestions.map((s) => (
                <li key={s}>
                  <Link href={`/search?q=${encodeURIComponent(s)}`} className="inline-block rounded-full border border-line px-4 py-2 hover:border-ink">
                    {s}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ) : results.length === 0 ? (
          <div className="py-16 text-center">
            <p className="font-display text-[2rem]">Nothing found for “{q}”</p>
            <p className="mt-2 text-ink-soft">Check the spelling, try a broader word like “dress” or “kaftan”, or try one of these:</p>
            <ul className="mt-6 flex flex-wrap justify-center gap-2">
              {suggestions.map((s) => (
                <li key={s}>
                  <Link href={`/search?q=${encodeURIComponent(s)}`} className="inline-block rounded-full border border-line px-4 py-2 hover:border-ink">
                    {s}
                  </Link>
                </li>
              ))}
            </ul>
            <Link href="/collections" className="mt-8 inline-block underline underline-offset-4">
              Browse all collections
            </Link>
          </div>
        ) : (
          <Suspense fallback={<p className="py-20 text-center text-muted">Loading results…</p>}>
            <ProductBrowser key={q} products={results} />
          </Suspense>
        )}
      </div>
    </>
  );
}
