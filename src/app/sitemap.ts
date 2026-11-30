import type { MetadataRoute } from "next";
import { getAllProducts, getCollections, getPosts } from "@/lib/catalog";
import { site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const u = (p: string) => `${site.url}${p}`;
  const pages = ["/", "/collections", "/collections/all", "/pages/about-us", "/pages/contact-us", "/pages/shipping-policy", "/pages/refund-exchange-policy", "/pages/washing-instructions", "/pages/privacy-policy", "/pages/terms-and-conditions", "/blogs/news"];
  return [
    ...pages.map((p) => ({ url: u(p) })),
    ...getCollections().map((c) => ({ url: u(`/collections/${c.handle}`) })),
    ...getAllProducts().map((p) => ({ url: u(`/products/${p.handle}`), lastModified: p.publishedAt })),
    ...getPosts().map((p) => ({ url: u(`/blogs/news/${p.slug}`), lastModified: p.publishedAt })),
  ];
}
