import Image from "next/image";
import { Breadcrumbs, type Crumb } from "@/components/ui/Breadcrumbs";
import { container } from "@/components/ui/styles";

export function AuthShell({ title, intro, crumbs, children }: { title: string; intro: string; crumbs: Crumb[]; children: React.ReactNode }) {
  return (
    <div className={`${container} grid gap-12 py-10 lg:grid-cols-2 lg:gap-20 lg:py-14`}>
      <div className="mx-auto w-full max-w-md lg:mx-0 lg:pt-6">
        <Breadcrumbs items={crumbs} />
        <h1 className="mt-6 font-display text-[2.8rem] font-medium leading-none">{title}</h1>
        <p className="mt-3 text-ink-soft">{intro}</p>
        <div className="mt-9">{children}</div>
      </div>
      <div className="relative hidden overflow-hidden rounded-[8px] lg:block">
        <Image
          src="/images/blue-dress-creek.webp"
          alt="Model in a blue floral Kyshmysh dress by Dubai Creek"
          fill
          sizes="45vw"
          className="object-cover object-[50%_30%]"
        />
        <p className="absolute bottom-6 left-6 rounded-full bg-cream/90 px-4 py-2 font-display text-[1.1rem] italic">Be bold · Be boho · Be you</p>
      </div>
    </div>
  );
}
