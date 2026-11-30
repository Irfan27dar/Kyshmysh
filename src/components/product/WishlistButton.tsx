"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useStore } from "@/components/store/StoreProvider";
import type { SavedItem } from "@/lib/types";
import { HeartIcon } from "@/components/ui/Icons";
import { cn } from "@/lib/format";

export function WishlistButton({ item, className, withLabel }: { item: SavedItem; className?: string; withLabel?: boolean }) {
  const { isSaved, toggleSaved, ready } = useStore();
  const saved = ready && isSaved(item.handle);
  const reduce = useReducedMotion();
  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={withLabel ? undefined : saved ? `Remove ${item.title} from wishlist` : `Save ${item.title} to wishlist`}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleSaved(item);
      }}
      className={cn(
        "inline-flex items-center justify-center gap-2 transition-colors",
        saved ? "text-rose" : "text-ink hover:text-rose",
        className,
      )}
    >
      <motion.span
        key={saved ? "on" : "off"}
        initial={reduce ? false : { scale: 0.6 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 500, damping: 18 }}
        className="inline-flex"
      >
        <HeartIcon filled={saved} width={20} height={20} />
      </motion.span>
      {withLabel && <span>{saved ? "Saved to wishlist" : "Add to wishlist"}</span>}
    </button>
  );
}
