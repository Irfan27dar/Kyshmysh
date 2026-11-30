import Image from "next/image";
import Link from "next/link";
import type { ProductSummary } from "@/lib/types";
import { formatPrice } from "@/lib/format";
import { WishlistButton } from "./WishlistButton";

export function ProductCard({ product, priority, sizes }: { product: ProductSummary; priority?: boolean; sizes?: string }) {
  const href = `/products/${product.handle}`;
  const imgSizes = sizes ?? "(min-width: 1280px) 22vw, (min-width: 768px) 30vw, 46vw";
  return (
    <article className="group relative">
      <Link href={href} className="block rounded-[4px] focus-visible:outline-offset-4">
        <div className="relative aspect-[3/4] overflow-hidden rounded-[4px] bg-sand">
          {product.image ? (
            <>
              <Image
                src={product.image.src}
                alt={product.image.alt}
                fill
                sizes={imgSizes}
                priority={priority}
                className="object-cover transition-[transform,opacity] duration-700 ease-[var(--ease-out-soft)] group-hover:scale-[1.035]"
              />
              {product.hoverImage && (
                <Image
                  src={product.hoverImage.src}
                  alt=""
                  aria-hidden
                  fill
                  sizes={imgSizes}
                  className="object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                />
              )}
            </>
          ) : (
            <div className="grid h-full place-items-center font-display text-xl text-muted">Kyshmysh</div>
          )}
          {!product.available && (
            <span className="absolute left-3 top-3 rounded-full bg-cream/95 px-3 py-1 text-[0.68rem] font-medium uppercase tracking-[0.14em] text-ink">
              Sold out
            </span>
          )}
          {product.available && product.compareAtPrice && (
            <span className="absolute left-3 top-3 rounded-full bg-rose px-3 py-1 text-[0.68rem] font-medium uppercase tracking-[0.14em] text-white">
              Sale
            </span>
          )}
        </div>
        <div className="mt-3 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="font-display text-[1.18rem] leading-snug text-ink decoration-rose/60 underline-offset-4 group-hover:underline">
              {product.title}
            </h3>
            <p className="mt-0.5 text-[0.9rem] text-ink-soft">
              {product.compareAtPrice && (
                <s className="mr-2 text-muted" aria-label={`Was ${formatPrice(product.compareAtPrice)}`}>
                  {formatPrice(product.compareAtPrice)}
                </s>
              )}
              <span className={product.compareAtPrice ? "text-rose-deep" : undefined}>{formatPrice(product.price)}</span>
            </p>
            {product.sizes.length > 1 && (
              <p className="mt-1 text-[0.75rem] tracking-wide text-muted">{product.sizes.join(" · ")}</p>
            )}
          </div>
        </div>
      </Link>
      <WishlistButton
        item={{
          handle: product.handle,
          title: product.title,
          price: product.price,
          image: product.image?.src ?? null,
          available: product.available,
          defaultVariantId: product.defaultVariantId,
          variantCount: product.variantCount,
        }}
        className="absolute right-2.5 top-2.5 size-10 rounded-full bg-cream/90 shadow-sm backdrop-blur-sm"
      />
    </article>
  );
}
