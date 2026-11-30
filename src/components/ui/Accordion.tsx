import { ChevronDown } from "./Icons";

/** Native <details> so it works without JavaScript and with keyboards/screen readers. */
export function AccordionItem({ title, children, defaultOpen, id }: { title: string; children: React.ReactNode; defaultOpen?: boolean; id?: string }) {
  return (
    <details id={id} open={defaultOpen} className="group scroll-mt-28 border-b border-line">
      <summary className="flex cursor-pointer list-none items-center justify-between py-5 text-[0.8rem] font-medium uppercase tracking-[0.16em] [&::-webkit-details-marker]:hidden">
        {title}
        <ChevronDown width={18} height={18} className="transition-transform duration-300 group-open:rotate-180" />
      </summary>
      <div className="pb-6">{children}</div>
    </details>
  );
}
