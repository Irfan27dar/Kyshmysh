"use client";

import { MinusIcon, PlusIcon } from "@/components/ui/Icons";
import { cn } from "@/lib/format";

export function QuantityStepper({
  value,
  onChange,
  label,
  min = 1,
  max = 10,
  size = "md",
}: {
  value: number;
  onChange: (n: number) => void;
  label: string;
  min?: number;
  max?: number;
  size?: "sm" | "md";
}) {
  const box = size === "sm" ? "h-9" : "h-12";
  const b = size === "sm" ? "w-9" : "w-11";
  return (
    <div className={cn("inline-flex items-center rounded-full border border-line bg-white/60", box)} role="group" aria-label={`Quantity for ${label}`}>
      <button
        type="button"
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        className={cn("grid h-full place-items-center rounded-l-full transition-colors hover:bg-sand disabled:opacity-35", b)}
        aria-label={`Decrease quantity of ${label}`}
      >
        <MinusIcon width={16} height={16} />
      </button>
      <output className="min-w-8 text-center text-[0.95rem] tabular-nums" aria-live="polite" aria-label={`Quantity ${value}`}>
        {value}
      </output>
      <button
        type="button"
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        className={cn("grid h-full place-items-center rounded-r-full transition-colors hover:bg-sand disabled:opacity-35", b)}
        aria-label={`Increase quantity of ${label}`}
      >
        <PlusIcon width={16} height={16} />
      </button>
    </div>
  );
}
