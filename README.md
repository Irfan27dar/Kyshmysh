# Kyshmysh storefront (Next.js 16)

A redesign of [kyshmysh.com](https://www.kyshmysh.com): Next.js App Router, TypeScript, Tailwind v4, Framer Motion.

```bash
npm install
npm run dev -- -p 4100
```

## Where the content comes from

| Data | Source | File |
| --- | --- | --- |
| 462 products, prices (AED), variants, availability, images | Live Shopify store `/products.json` + `/collections/<handle>/products.json` (30 Nov 2026) | `src/data/products.json` |
| 34 collections | Live `/collections.json` (empty collections, e.g. `sale` and `muse`, dropped) | `src/data/collections.json` |
| 9 journal articles | Live `/blogs/news.atom` + each article's `og:image` | `src/data/posts.json` |
| Shipping, refund/exchange, washing, privacy, terms | Live policy pages | `src/data/policies.json` |
| Contact details, delivery rates, free-delivery threshold, testimonials | Live homepage / contact / shipping pages | `src/lib/site.ts` |
| Product & article photos | Shopify CDN (served through `next/image`) | — |
| Homepage lifestyle photos | 19 Oct Al Seef shoot, enhanced with GPT Image 2.6 (Higgsfield) | `public/images/*.webp` (4K masters in `assets-src/`, kept out of git) |

Refresh the catalogue: save the JSON from the live store into a folder, then

```bash
python3 scripts/import_shopify.py <folder>     # products, collections, posts
python3 scripts/import_policies.py <folder>/pages
```

All pages read data only through `src/lib/catalog.ts`. To go live against Shopify,
swap those functions for Storefront API queries; the components stay as they are.

## Integrations: what is real and what isn't connected yet

- **Checkout: real.** `/checkout` hands the bag to the live Shopify checkout through a cart permalink
  (`https://www.kyshmysh.com/cart/<variantId>:<qty>,…`). This site never collects payment or address details
  and never claims an order was placed.
- **Cart, wishlist, recently viewed:** `localStorage` (`ky.cart.v1`, `ky.wishlist.v1`, `ky.recent.v1`).
- **Customer accounts: not connected.** The login, register and reset forms validate input, then say plainly that
  nothing was sent and link to the store's Shopify account pages. Connect them with the Shopify Customer Account API.
- **Contact form: not connected** until `CONTACT_WEBHOOK_URL` is set. Until then it offers a pre-filled email to hello@kyshmysh.com.
- **Newsletter: not connected** until `NEWSLETTER_WEBHOOK_URL` is set (Klaviyo, Shopify Flow, Zapier…). Until then the UI says the email wasn't saved.
- **Size guide:** there is no size chart in the data; the size & fit panel lists the sizes and points to the measurements in each product description.

## Hero: "Nine prints, one floor" (`src/components/home/LookbookHero.tsx`)

Nine studio cut-out looks (`public/images/looks/`, defined in `src/lib/looks.ts`) glide across a soft floor.
The centred look is sharp and the others shrink and blur. The background tint and a giant colour word change with each look.
Tapping a look zooms in and opens **In this look**, with two camera hotspots (the dress, the print up close) and add-to-bag. On the print close-up, a "Back to the full look" button returns to the first view.
Each cut-out was checked by eye against its product photo on kyshmysh.com; a look drops out automatically if its product sells out.
The lineup advances every 2 s while on screen, pauses on hover, focus or while a look is open, and stays still with reduced motion.

## Signature motion components (`src/components/motion/`)

Built from three reference videos the client supplied:

- **`ArchLineup`**: arch-topped portraits rise in a staggered row, and the section background cross-fades to the active category's print colour. Used for shop-by-category on the homepage and as the `/collections` header. Hover or focus picks the active arch. It also advances on its own while on screen, pauses on hover, and stays still with reduced motion. Colours come from `tone`/`fill` on each category in `src/lib/site.ts`.
- **`RunwayCarousel`** ("Not a store. A runway."): one spotlit piece, neighbours scaled down and faded, a giant italic name behind, a numbered index, swipe and arrow-key support. *Quick shop* slides the piece left and opens size + add-to-bag in place. Used for the homepage store picks (`featured-products`).
- **`ClothesRail`**: pieces hang from hooks on a rail. Hover swings and lifts a piece, dims the rest and swaps the name label. Click zooms into a quick-view dialog. Swing tags show only data-backed facts ("New" = published within 45 days of the newest product, "Sold out"). Used for homepage New in, "On the rail" (the 12 newest in-stock pieces) at the top of every collection page with at least 4 of them, and "You may also like" on product pages.

## Transitions

- **Page to page:** `src/app/template.tsx` re-mounts on every path change and plays `.page-enter` (CSS, 420 ms fade and 14 px rise). It's pure CSS, so it starts the moment a page is inserted, even while a heavy grid is mounting. The first page load isn't animated. Header and footer never move.
- **Filters, sort and load more** update the URL with `history.replaceState`, so they animate only the grid, not the whole page.
- **Pop-ups:** drawers, the bag, search, the mega menu, the quick view, the runway panel and "In this look" all animate both in and out. Mobile menu sections slide open and shut, and product-page accordions (`<details>`) glide open in browsers that support `::details-content`.
- React's `<ViewTransition>` was tried first, but it didn't fire for navigations in this setup, so the template approach is used instead.
