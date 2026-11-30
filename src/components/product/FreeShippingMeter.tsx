import { site } from "@/lib/site";
import { formatPrice } from "@/lib/format";
import { TruckIcon } from "@/components/ui/Icons";

/** Uses the verified threshold: free UAE delivery on orders over AED 400. */
export function FreeShippingMeter({ subtotal }: { subtotal: number }) {
  const threshold = site.freeShippingThreshold;
  const remaining = Math.max(0, threshold - subtotal);
  const pct = Math.min(100, (subtotal / threshold) * 100);
  const qualified = subtotal > threshold;
  return (
    <div className="rounded-lg bg-sand/70 p-4">
      <p className="flex items-center gap-2 text-[0.88rem] text-ink">
        <TruckIcon width={18} height={18} />
        {qualified ? (
          <span>Your order qualifies for free UAE delivery.</span>
        ) : remaining === 0 ? (
          <span>Free UAE delivery applies to orders over {formatPrice(threshold)} — add one more piece to qualify.</span>
        ) : (
          <span>
            You&rsquo;re <strong className="font-medium">{formatPrice(remaining)}</strong> away from free UAE delivery (orders over{" "}
            {formatPrice(threshold)}).
          </span>
        )}
      </p>
      <div
        className="mt-3 h-1.5 overflow-hidden rounded-full bg-linen"
        role="progressbar"
        aria-label="Progress to free UAE delivery"
        aria-valuemin={0}
        aria-valuemax={threshold}
        aria-valuenow={Math.min(subtotal, threshold)}
      >
        <div className="h-full rounded-full bg-rose transition-[width] duration-500 ease-[var(--ease-out-soft)]" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
