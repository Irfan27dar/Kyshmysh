"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { CloseIcon, SearchIcon } from "@/components/ui/Icons";

export function SearchBox({ initial = "" }: { initial?: string }) {
  const router = useRouter();
  const [q, setQ] = useState(initial);
  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        const t = q.trim();
        router.push(t ? `/search?q=${encodeURIComponent(t)}` : "/search");
      }}
      className="relative"
    >
      <label htmlFor="search-page-q" className="sr-only">
        Search products
      </label>
      <SearchIcon className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
      <input
        id="search-page-q"
        type="search"
        name="q"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search kaftans, kimonos, prints…"
        className="w-full rounded-full border border-line bg-white py-3.5 pl-12 pr-24 text-[1rem] focus:border-ink focus:outline-none [&::-webkit-search-cancel-button]:hidden"
      />
      {q && (
        <button
          type="button"
          onClick={() => {
            setQ("");
            router.push("/search");
          }}
          className="absolute right-14 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full text-muted hover:text-ink"
          aria-label="Clear search"
        >
          <CloseIcon width={18} height={18} />
        </button>
      )}
      <button type="submit" className="absolute right-1.5 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-ink text-cream hover:bg-rose-deep" aria-label="Submit search">
        <SearchIcon width={18} height={18} />
      </button>
    </form>
  );
}
