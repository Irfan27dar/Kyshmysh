import { NextResponse } from "next/server";
import { getCollections, searchProducts, summarize } from "@/lib/catalog";

/** Predictive search used by the header search panel. */
export async function GET(request: Request) {
  const q = (new URL(request.url).searchParams.get("q") ?? "").trim().slice(0, 80);
  if (q.length < 2) return NextResponse.json({ products: [], collections: [], total: 0 });
  const results = searchProducts(q);
  const ql = q.toLowerCase();
  const collections = getCollections()
    .filter((c) => c.title.toLowerCase().includes(ql) || c.handle.includes(ql.replace(/\s+/g, "-")))
    .slice(0, 4)
    .map((c) => ({ handle: c.handle, title: c.title, count: c.count }));
  return NextResponse.json({
    products: results.slice(0, 6).map(summarize),
    collections,
    total: results.length,
  });
}
