"use client";

import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useStore } from "@/components/store/StoreProvider";
import { CheckIcon, CloseIcon } from "./Icons";

export function Toaster() {
  const { toasts, dismissToast } = useStore();
  const reduce = useReducedMotion();
  return (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-4 z-[90] flex flex-col items-center gap-2 px-4 sm:bottom-6 sm:items-end sm:px-6"
      role="status"
      aria-live="polite"
    >
      <AnimatePresence initial={false}>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            layout={!reduce}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.15 } }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-auto flex w-full max-w-sm items-center gap-3 rounded-full bg-ink py-2.5 pl-4 pr-2 text-[0.88rem] text-cream shadow-lg"
          >
            <span
              className={`grid size-6 shrink-0 place-items-center rounded-full ${t.tone === "error" ? "bg-error" : t.tone === "info" ? "bg-cream/15" : "bg-rose"}`}
              aria-hidden
            >
              {t.tone === "error" ? "!" : <CheckIcon width={14} height={14} strokeWidth={2.2} />}
            </span>
            <span className="min-w-0 flex-1 truncate">{t.message}</span>
            {t.action && (
              <Link
                href={t.action.href}
                onClick={() => dismissToast(t.id)}
                className="shrink-0 rounded-full px-3 py-1 text-[0.75rem] font-medium uppercase tracking-[0.14em] text-gold-soft hover:text-white"
              >
                {t.action.label}
              </Link>
            )}
            <button
              type="button"
              onClick={() => dismissToast(t.id)}
              className="grid size-8 shrink-0 place-items-center rounded-full text-cream/70 hover:text-cream"
              aria-label="Dismiss notification"
            >
              <CloseIcon width={16} height={16} />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
