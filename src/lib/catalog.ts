import "server-only";
import productsData from "@/data/products.json";
import collectionsData from "@/data/collections.json";
import postsData from "@/data/posts.json";
import policiesData from "@/data/policies.json";
import { categories } from "@/lib/site";
import type { Collection, Post, Product, ProductSummary, QuickProduct } from "@/lib/types";

/**
 * Data access layer. Today it reads JSON imported from the live Shopify store
 * (scripts/import_shopify.py). To go live against Shopify, replace these
 * functions with Storefront API queries — pages only call the functions below.
 */
const products = productsData as Product[];
const collections = collectionsData as Collection[];
const posts = postsData as Post[];
export const policies = policiesData as Record<"shipping" | "refund" | "washing" | "privacy" | "terms", string>;

const byHandle = new Map(products.map((p) => [p.handle, p]));

export const SIZE_ORDER = ["S/M", "M/L", "L/XL", "One size"];

export function categoryKeys(p: Product): string[] {
  return categories.filter((c) => c.handles.some((h) => p.collections.includes(h))).map((c) => c.label);
}

export function sizesOf(p: Product): string[] {
  const opt = p.options.find((o) => /size/i.test(o.name));
  if (!opt) return [];
  return opt.values.filter((v) => SIZE_ORDER.includes(v));
}

export function summarize(p: Product): ProductSummary {
  const v = p.variants.find((x) => x.available) ?? p.variants[0];
  return {
    handle: p.handle,
    title: p.title,
    price: p.price,
    compareAtPrice: v?.compareAtPrice ?? null,
    available: p.available,
    image: p.images[0] ?? null,
    hoverImage: p.images[1] ?? null,
    sizes: sizesOf(p),
    categories: categoryKeys(p),
    publishedAt: p.publishedAt,
    variantCount: p.variants.length,
    defaultVariantId: v?.id ?? null,
  };
}

export function getAllProducts() {
  return products;
}

export function getProduct(handle: string) {
  return byHandle.get(handle) ?? null;
}

export function getProductsByHandles(handles: string[]) {
  return handles.map((h) => byHandle.get(h)).filter(Boolean) as Product[];
}

export function getCollections() {
  return collections;
}

export const ALL_COLLECTION: Collection = {
  handle: "all",
  title: "All products",
  description: "Every print, piece and accessory in the Kyshmysh store.",
  image: null,
  count: products.length,
};

export function getCollection(handle: string): Collection | null {
  if (handle === "all") return ALL_COLLECTION;
  return collections.find((c) => c.handle === handle) ?? null;
}

export function getCollectionProducts(handle: string) {
  if (handle === "all") return products;
  return products.filter((p) => p.collections.includes(handle));
}

/** A representative image for a collection — its own image, else its newest product's. */
export function collectionImage(handle: string) {
  const c = getCollection(handle);
  const first = getCollectionProducts(handle).find((p) => p.images.length);
  return {
    src: c?.image ?? first?.images[0]?.src ?? null,
    alt: `${c?.title ?? "Kyshmysh"} collection`,
  };
}

export function getRelated(p: Product, limit = 8) {
  const pool = p.collections.filter((h) => !["featured-products", "accessories", "dresses"].includes(h));
  const score = (q: Product) => q.collections.filter((h) => pool.includes(h)).length;
  return products
    .filter((q) => q.handle !== p.handle && q.available && score(q) > 0)
    .sort((a, b) => score(b) - score(a))
    .slice(0, limit);
}

export function searchProducts(query: string) {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  return products
    .map((p) => {
      const hay = `${p.title} ${p.tags.join(" ")} ${p.collections.join(" ")} ${categoryKeys(p).join(" ")}`.toLowerCase();
      const title = p.title.toLowerCase();
      let score = 0;
      for (const t of terms) {
        if (!hay.includes(t)) return null;
        score += title.includes(t) ? 3 : 1;
        if (title.startsWith(t)) score += 2;
      }
      return { p, score };
    })
    .filter(Boolean)
    .sort((a, b) => b!.score - a!.score)
    .map((r) => r!.p);
}

export function getPosts() {
  return [...posts].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}

export function getPost(slug: string) {
  return posts.find((p) => p.slug === slug) ?? null;
}

/** "New" = published within 45 days of the newest product in the catalogue (data-driven, no fixed date). */
const newestPublished = Math.max(...products.map((p) => Date.parse(p.publishedAt || p.createdAt)));
export function isNew(p: Product) {
  return newestPublished - Date.parse(p.publishedAt || p.createdAt) < 45 * 864e5;
}

export function toQuick(p: Product): QuickProduct {
  return {
    handle: p.handle,
    title: p.title,
    options: p.options,
    variants: p.variants,
    images: p.images.slice(0, 3),
    price: p.price,
    available: p.available,
    category: categoryKeys(p)[0] ?? null,
    isNew: isNew(p),
    excerpt: p.excerpt,
  };
}
