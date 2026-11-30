/** Shared class recipes — the design system's buttons, fields and labels. */
export const btn = {
  base: "inline-flex items-center justify-center gap-2 rounded-full text-[0.8rem] font-medium uppercase tracking-[0.16em] transition-[background-color,color,border-color,transform] duration-200 ease-[var(--ease-out-soft)] active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50",
  primary: "bg-ink text-cream hover:bg-rose-deep px-7 py-3.5",
  rose: "bg-rose text-white hover:bg-rose-deep px-7 py-3.5",
  outline: "border border-ink/80 text-ink hover:bg-ink hover:text-cream px-7 py-3.5",
  light: "bg-cream text-ink hover:bg-white px-7 py-3.5",
  ghost: "text-ink underline-offset-4 hover:underline px-0 py-1",
  small: "px-4 py-2 text-[0.72rem]",
};

export const field = {
  label: "block text-[0.78rem] font-medium uppercase tracking-[0.12em] text-ink-soft mb-2",
  input:
    "w-full rounded-lg border border-line bg-white/70 px-4 py-3 text-[0.95rem] text-ink placeholder:text-muted/70 transition-colors focus:border-ink focus:bg-white focus:outline-none focus-visible:outline-2 focus-visible:outline-rose aria-[invalid=true]:border-error",
  error: "mt-1.5 text-[0.82rem] text-error",
  hint: "mt-1.5 text-[0.82rem] text-muted",
};

export const eyebrow = "text-[0.72rem] font-medium uppercase tracking-[0.24em] text-rose-deep";
export const displayH1 = "font-display text-[2.6rem] leading-[1.02] font-medium tracking-[-0.01em] text-ink sm:text-[3.4rem] lg:text-[4.2rem]";
export const displayH2 = "font-display text-[2.1rem] leading-[1.05] font-medium text-ink sm:text-[2.7rem]";
export const container = "mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10";
