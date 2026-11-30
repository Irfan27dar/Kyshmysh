"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useRef } from "react";
import { useDialog } from "./useDialog";
import { CloseIcon } from "./Icons";

/**
 * Accessible slide-in panel: focus moves in and is trapped, Esc and the scrim close it,
 * focus returns to the trigger, and the page behind stops scrolling.
 */
export function Drawer({
  open,
  onClose,
  title,
  side = "right",
  children,
  footer,
  widthClass = "w-full sm:w-[440px]",
  labelId,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  side?: "left" | "right" | "top";
  children: React.ReactNode;
  footer?: React.ReactNode;
  widthClass?: string;
  labelId: string;
}) {
  const panel = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  useDialog(open, onClose, panel);

  const offset = side === "right" ? { x: "100%" } : side === "left" ? { x: "-100%" } : { y: "-100%" };
  const position =
    side === "right" ? "right-0 top-0 h-full" : side === "left" ? "left-0 top-0 h-full" : "left-0 right-0 top-0 max-h-[92vh]";

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[70]">
          <motion.div
            className="absolute inset-0 bg-ink/40 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.25 }}
            onClick={onClose}
            aria-hidden
          />
          <motion.div
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-labelledby={labelId}
            tabIndex={-1}
            className={`absolute ${position} ${side === "top" ? "w-full" : widthClass} flex flex-col bg-cream shadow-[0_0_60px_rgba(35,35,35,0.18)] outline-none`}
            initial={reduce ? { opacity: 0 } : offset}
            animate={reduce ? { opacity: 1 } : { x: 0, y: 0 }}
            exit={reduce ? { opacity: 0 } : offset}
            transition={{ duration: reduce ? 0.01 : 0.38, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="flex items-center justify-between border-b border-line px-5 py-4 sm:px-6">
              <h2 id={labelId} className="font-display text-[1.6rem] font-medium leading-none">
                {title}
              </h2>
              <button
                type="button"
                onClick={onClose}
                className="-mr-2 grid size-10 place-items-center rounded-full text-ink transition-colors hover:bg-sand"
                aria-label={`Close ${title.toLowerCase()}`}
              >
                <CloseIcon />
              </button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">{children}</div>
            {footer && <div className="border-t border-line bg-cream px-5 py-5 sm:px-6">{footer}</div>}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
