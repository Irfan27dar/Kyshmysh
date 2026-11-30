import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Jost } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/components/store/StoreProvider";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Drawers } from "@/components/layout/Drawers";
import { Toaster } from "@/components/ui/Toaster";
import { site } from "@/lib/site";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});
const jost = Jost({ subsets: ["latin"], weight: ["300", "400", "500", "600"], variable: "--font-jost", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: "Kyshmysh — Printed cotton kaftans, dresses & kimonos | Dubai", template: "%s | Kyshmysh" },
  description: site.description,
  openGraph: {
    type: "website",
    siteName: "Kyshmysh",
    locale: "en_AE",
    images: [{ url: "/images/hero-creek-skirt-set.webp", width: 2336, height: 3504, alt: "Kyshmysh printed cotton skirt set by Dubai Creek" }],
  },
  twitter: { card: "summary_large_image" },
  icons: { icon: "/favicon.ico" },
};

export const viewport: Viewport = { themeColor: "#faf4ea" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${cormorant.variable} ${jost.variable}`} data-scroll-behavior="smooth">
      <body className="min-h-dvh">
        <StoreProvider>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-ink focus:px-5 focus:py-3 focus:text-cream"
          >
            Skip to content
          </a>
          <Header />
          {/* app/template.tsx re-mounts per route and fades each new page in. */}
          <main id="main">{children}</main>
          <Footer />
          <Drawers />
          <Toaster />
        </StoreProvider>
      </body>
    </html>
  );
}
