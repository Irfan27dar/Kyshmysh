import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Product and article photography is served from the live Shopify store's CDN.
    remotePatterns: [
      { protocol: "https", hostname: "cdn.shopify.com", pathname: "/s/files/**" },
      { protocol: "https", hostname: "www.kyshmysh.com", pathname: "/cdn/shop/**" },
    ],
    qualities: [75, 90],
  },
  // Keep the live store's Shopify URLs working on the new site.
  async redirects() {
    return [
      { source: "/policies/shipping-policy", destination: "/pages/shipping-policy", permanent: true },
      { source: "/policies/refund-policy", destination: "/pages/refund-exchange-policy", permanent: true },
      { source: "/policies/privacy-policy", destination: "/pages/privacy-policy", permanent: true },
      { source: "/policies/terms-of-service", destination: "/pages/terms-and-conditions", permanent: true },
      { source: "/products", destination: "/collections/all", permanent: false },
      { source: "/collections/:handle/products/:product", destination: "/products/:product", permanent: true },
      { source: "/blogs", destination: "/blogs/news", permanent: false },
      { source: "/blogs/news/tagged/:tag", destination: "/blogs/news?tag=:tag", permanent: false },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
