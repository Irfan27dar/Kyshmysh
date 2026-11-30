import Image from "next/image";
import Link from "next/link";
import { btn, container } from "@/components/ui/styles";
import { SearchBox } from "@/components/product/SearchBox";
import { cn } from "@/lib/format";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <section className={`${container} grid items-center gap-12 py-16 lg:grid-cols-2 lg:gap-20 lg:py-24`}>
      <div>
        <p className="font-display text-[7rem] leading-none text-rose sm:text-[9rem]">404</p>
        <h1 className="mt-2 font-display text-[2.6rem] leading-tight">This page has wandered off</h1>
        <p className="mt-4 max-w-md text-ink-soft">The link may be old, or the piece may have sold out and moved on. Try a search, or head back to the prints.</p>
        <div className="mt-8 max-w-md">
          <SearchBox />
        </div>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/" className={cn(btn.base, btn.primary)}>
            Back to home
          </Link>
          <Link href="/collections/all?sort=newest" className={cn(btn.base, btn.outline)}>
            Shop new in
          </Link>
        </div>
      </div>
      <div className="relative mx-auto aspect-[4/5] w-full max-w-md overflow-hidden rounded-t-[999px] rounded-b-[6px] bg-sand">
        <Image src="/images/blue-dress-creek.webp" alt="Model in a blue floral Kyshmysh dress by Dubai Creek" fill sizes="(min-width: 1024px) 28rem, 100vw" className="object-cover object-[50%_30%]" />
      </div>
    </section>
  );
}
