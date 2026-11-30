"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useCallback, useMemo, useState, useId } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type { ProductSummary } from "@/lib/types";
import { ProductCard } from "./ProductCard";
import { CloseIcon, FilterIcon } from "@/components/ui/Icons";
import { Drawer } from "@/components/ui/Drawer";
import { btn } from "@/components/ui/styles";
import { cn } from "@/lib/format";

const PAGE = 24;
const SIZE_ORDER = ["S/M", "M/L", "L/XL", "One size"];
const PRICE_BANDS = [
  { key: "u100", label: "Under AED 100", test: (p: number) => p < 100 },
  { key: "100-250", label: "AED 100 – 250", test: (p: number) => p >= 100 && p <= 250 },
  { key: "250-350", label: "AED 250 – 350", test: (p: number) => p > 250 && p <= 350 },
  { key: "o350", label: "Over AED 350", test: (p: number) => p > 350 },
];
const SORTS = [
  { key: "featured", label: "Featured" },
  { key: "newest", label: "Newest" },
  { key: "price-asc", label: "Price: low to high" },
  { key: "price-desc", label: "Price: high to low" },
  { key: "title", label: "Name: A–Z" },
];

type Filters = { category: string[]; size: string[]; price: string[]; inStock: boolean };

function parse(sp: URLSearchParams): Filters & { sort: string; page: number } {
  const list = (k: string) => (sp.get(k) ? sp.get(k)!.split(",").filter(Boolean) : []);
  return {
    category: list("category"),
    size: list("size"),
    price: list("price"),
    inStock: sp.get("instock") === "1",
    sort: SORTS.some((s) => s.key === sp.get("sort")) ? sp.get("sort")! : "featured",
    page: Math.max(1, Number(sp.get("page")) || 1),
  };
}

export function ProductBrowser({
  products,
  emptyTitle = "No pieces match these filters",
  showCategoryFilter = true,
}: {
  products: ProductSummary[];
  emptyTitle?: string;
  showCategoryFilter?: boolean;
}) {
  const sp = useSearchParams();
  const pathname = usePathname();
  const state = parse(new URLSearchParams(sp.toString()));
  const [filtersOpen, setFiltersOpen] = useState(false);
  const closeFilters = useCallback(() => setFiltersOpen(false), []);
  const reduce = useReducedMotion();
  const id = useId();

  // Facet options present in this set of products.
  const facets = useMemo(() => {
    const cats = new Map<string, number>();
    const sizes = new Map<string, number>();
    for (const p of products) {
      p.categories.forEach((c) => cats.set(c, (cats.get(c) ?? 0) + 1));
      p.sizes.forEach((s) => sizes.set(s, (sizes.get(s) ?? 0) + 1));
    }
    return {
      categories: [...cats.entries()].sort((a, b) => b[1] - a[1]),
      sizes: SIZE_ORDER.filter((s) => sizes.has(s)).map((s) => [s, sizes.get(s)!] as const),
      prices: PRICE_BANDS.map((b) => [b, products.filter((p) => b.test(p.price)).length] as const).filter(([, n]) => n > 0),
    };
  }, [products]);

  const filtered = useMemo(() => {
    let list = products.filter(
      (p) =>
        (!state.category.length || p.categories.some((c) => state.category.includes(c))) &&
        (!state.size.length || p.sizes.some((s) => state.size.includes(s))) &&
        (!state.price.length || PRICE_BANDS.some((b) => state.price.includes(b.key) && b.test(p.price))) &&
        (!state.inStock || p.available),
    );
    if (state.sort === "newest") list = [...list].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
    if (state.sort === "price-asc") list = [...list].sort((a, b) => a.price - b.price);
    if (state.sort === "price-desc") list = [...list].sort((a, b) => b.price - a.price);
    if (state.sort === "title") list = [...list].sort((a, b) => a.title.localeCompare(b.title));
    if (state.sort === "featured") list = [...list].sort((a, b) => Number(b.available) - Number(a.available));
    return list;
  }, [products, state.category, state.size, state.price, state.inStock, state.sort]);

  const visible = filtered.slice(0, state.page * PAGE);

  const update = (patch: Partial<Record<string, string | null>>) => {
    const next = new URLSearchParams(sp.toString());
    for (const [k, v] of Object.entries(patch)) {
      if (v === null || v === "" || v === undefined) next.delete(k);
      else next.set(k, v);
    }
    if (!("page" in patch)) next.delete("page");
    const qs = next.toString();
    // Native history update: Next syncs useSearchParams without a server round-trip or a page transition,
    // so filtering animates only the grid, not the whole page.
    window.history.replaceState(null, "", qs ? `${pathname}?${qs}` : pathname);
  };
  const toggle = (key: "category" | "size" | "price", value: string) => {
    const cur = state[key];
    const nextVals = cur.includes(value) ? cur.filter((v) => v !== value) : [...cur, value];
    update({ [key]: nextVals.join(",") || null });
  };
  const clearAll = () => update({ category: null, size: null, price: null, instock: null });

  const chips = [
    ...state.category.map((v) => ({ key: "category" as const, value: v, label: v })),
    ...state.size.map((v) => ({ key: "size" as const, value: v, label: `Size ${v}` })),
    ...state.price.map((v) => ({ key: "price" as const, value: v, label: PRICE_BANDS.find((b) => b.key === v)?.label ?? v })),
  ];
  const activeCount = chips.length + (state.inStock ? 1 : 0);

  const FilterGroups = (
    <div className="space-y-8">
      {showCategoryFilter && facets.categories.length > 1 && (
        <fieldset>
          <legend className="text-[0.75rem] font-medium uppercase tracking-[0.18em] text-ink">Category</legend>
          <ul className="mt-3 space-y-2">
            {facets.categories.map(([c, n]) => (
              <li key={c}>
                <label className="flex cursor-pointer items-center gap-3 text-[0.94rem] text-ink-soft hover:text-ink">
                  <input type="checkbox" checked={state.category.includes(c)} onChange={() => toggle("category", c)} className="size-4 accent-[var(--color-rose)]" />
                  {c} <span className="text-muted">({n})</span>
                </label>
              </li>
            ))}
          </ul>
        </fieldset>
      )}
      {facets.sizes.length > 0 && (
        <fieldset>
          <legend className="text-[0.75rem] font-medium uppercase tracking-[0.18em] text-ink">Size</legend>
          <div className="mt-3 flex flex-wrap gap-2">
            {facets.sizes.map(([s]) => {
              const on = state.size.includes(s);
              return (
                <button
                  key={s}
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggle("size", s)}
                  className={cn(
                    "min-w-14 rounded-full border px-4 py-2 text-[0.85rem] transition-colors",
                    on ? "border-ink bg-ink text-cream" : "border-line bg-white/60 hover:border-ink",
                  )}
                >
                  {s}
                </button>
              );
            })}
          </div>
        </fieldset>
      )}
      <fieldset>
        <legend className="text-[0.75rem] font-medium uppercase tracking-[0.18em] text-ink">Price</legend>
        <ul className="mt-3 space-y-2">
          {facets.prices.map(([b, n]) => (
            <li key={b.key}>
              <label className="flex cursor-pointer items-center gap-3 text-[0.94rem] text-ink-soft hover:text-ink">
                <input type="checkbox" checked={state.price.includes(b.key)} onChange={() => toggle("price", b.key)} className="size-4 accent-[var(--color-rose)]" />
                {b.label} <span className="text-muted">({n})</span>
              </label>
            </li>
          ))}
        </ul>
      </fieldset>
      <fieldset>
        <legend className="text-[0.75rem] font-medium uppercase tracking-[0.18em] text-ink">Availability</legend>
        <label className="mt-3 flex cursor-pointer items-center gap-3 text-[0.94rem] text-ink-soft hover:text-ink">
          <input type="checkbox" checked={state.inStock} onChange={() => update({ instock: state.inStock ? null : "1" })} className="size-4 accent-[var(--color-rose)]" />
          In stock only
        </label>
      </fieldset>
    </div>
  );

  return (
    <div className="grid gap-10 lg:grid-cols-[230px_1fr] xl:grid-cols-[250px_1fr]">
      <aside className="hidden lg:block" aria-label="Filters">
        <div className="sticky top-28">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="font-display text-[1.5rem]">Filter</h2>
            {activeCount > 0 && (
              <button type="button" onClick={clearAll} className="text-[0.82rem] text-muted underline underline-offset-4 hover:text-ink">
                Clear all
              </button>
            )}
          </div>
          {FilterGroups}
        </div>
      </aside>

      <div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
          <button
            type="button"
            onClick={() => setFiltersOpen(true)}
            className="inline-flex items-center gap-2 rounded-full border border-line px-4 py-2.5 text-[0.82rem] font-medium uppercase tracking-[0.14em] lg:hidden"
          >
            <FilterIcon width={18} height={18} /> Filter{activeCount ? ` (${activeCount})` : ""}
          </button>
          <p className="text-[0.88rem] text-muted" aria-live="polite">
            {filtered.length} {filtered.length === 1 ? "piece" : "pieces"}
          </p>
          <div className="flex items-center gap-2">
            <label htmlFor={`${id}-sort`} className="text-[0.82rem] text-muted">
              Sort
            </label>
            <select
              id={`${id}-sort`}
              value={state.sort}
              onChange={(e) => update({ sort: e.target.value === "featured" ? null : e.target.value })}
              className="rounded-full border border-line bg-white/70 px-4 py-2 text-[0.88rem] focus:border-ink focus:outline-none"
            >
              {SORTS.map((s) => (
                <option key={s.key} value={s.key}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {(chips.length > 0 || state.inStock) && (
          <ul className="mt-4 flex flex-wrap items-center gap-2" aria-label="Active filters">
            {chips.map((c) => (
              <li key={`${c.key}-${c.value}`}>
                <button
                  type="button"
                  onClick={() => toggle(c.key, c.value)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-sand px-3 py-1.5 text-[0.82rem] hover:bg-linen"
                  aria-label={`Remove filter ${c.label}`}
                >
                  {c.label} <CloseIcon width={14} height={14} />
                </button>
              </li>
            ))}
            {state.inStock && (
              <li>
                <button type="button" onClick={() => update({ instock: null })} className="inline-flex items-center gap-1.5 rounded-full bg-sand px-3 py-1.5 text-[0.82rem] hover:bg-linen" aria-label="Remove filter in stock only">
                  In stock <CloseIcon width={14} height={14} />
                </button>
              </li>
            )}
            <li>
              <button type="button" onClick={clearAll} className="px-2 text-[0.82rem] text-muted underline underline-offset-4 hover:text-ink">
                Clear all
              </button>
            </li>
          </ul>
        )}

        {filtered.length === 0 ? (
          <div className="py-20 text-center">
            <p className="font-display text-[1.9rem]">{emptyTitle}</p>
            <p className="mt-2 text-ink-soft">Try removing a filter, or browse everything we have.</p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              {activeCount > 0 && (
                <button type="button" onClick={clearAll} className={cn(btn.base, btn.primary)}>
                  Clear filters
                </button>
              )}
              <Link href="/collections" className={cn(btn.base, btn.outline)}>
                All collections
              </Link>
            </div>
          </div>
        ) : (
          <>
            <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 xl:grid-cols-3">
              <AnimatePresence initial={false}>
                {visible.map((p, i) => (
                  <motion.li
                    key={p.handle}
                    layout={reduce ? false : "position"}
                    initial={reduce ? false : { opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.4, delay: reduce ? 0 : Math.min(i % PAGE, 8) * 0.03, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <ProductCard product={p} priority={i < 3} sizes="(min-width: 1280px) 25vw, (min-width: 1024px) 34vw, 46vw" />
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
            <div className="mt-14 flex flex-col items-center gap-4">
              <p className="text-[0.85rem] text-muted">
                Showing {visible.length} of {filtered.length}
              </p>
              <div className="h-1 w-48 overflow-hidden rounded-full bg-linen" aria-hidden>
                <div className="h-full bg-ink" style={{ width: `${(visible.length / filtered.length) * 100}%` }} />
              </div>
              {visible.length < filtered.length && (
                <button type="button" onClick={() => update({ page: String(state.page + 1) })} className={cn(btn.base, btn.outline, "mt-2")}>
                  Load more
                </button>
              )}
            </div>
          </>
        )}
      </div>

      <Drawer
        open={filtersOpen}
        onClose={closeFilters}
        title="Filter"
        side="left"
        widthClass="w-[88vw] max-w-[380px]"
        labelId={`${id}-filters`}
        footer={
          <div className="grid grid-cols-2 gap-3">
            <button type="button" onClick={clearAll} className={cn(btn.base, btn.outline, "!px-4")} disabled={!activeCount}>
              Clear all
            </button>
            <button type="button" onClick={() => setFiltersOpen(false)} className={cn(btn.base, btn.primary, "!px-4")} data-autofocus>
              Show {filtered.length}
            </button>
          </div>
        }
      >
        <div className="px-5 py-6">{FilterGroups}</div>
      </Drawer>
    </div>
  );
}

