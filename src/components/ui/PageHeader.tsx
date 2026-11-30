import { Breadcrumbs, type Crumb } from "./Breadcrumbs";
import { Bloom } from "./Icons";
import { container, displayH1, eyebrow } from "./styles";

export function PageHeader({
  title,
  kicker,
  intro,
  crumbs,
  children,
  align = "left",
}: {
  title: string;
  kicker?: string;
  intro?: React.ReactNode;
  crumbs?: Crumb[];
  children?: React.ReactNode;
  align?: "left" | "center";
}) {
  return (
    <section className="border-b border-line bg-sand/40">
      <div className={`${container} py-10 sm:py-14 ${align === "center" ? "text-center" : ""}`}>
        {crumbs && (
          <div className={align === "center" ? "flex justify-center" : ""}>
            <Breadcrumbs items={crumbs} />
          </div>
        )}
        <div className={`mt-6 ${align === "center" ? "mx-auto max-w-2xl" : "max-w-3xl"}`}>
          {kicker && (
            <p className={`${eyebrow} flex items-center gap-2 ${align === "center" ? "justify-center" : ""}`}>
              <Bloom width={18} height={18} className="text-gold" /> {kicker}
            </p>
          )}
          <h1 className={`${displayH1} mt-3`}>{title}</h1>
          {intro && <div className="mt-4 text-[1.05rem] leading-relaxed text-ink-soft">{intro}</div>}
          {children}
        </div>
      </div>
    </section>
  );
}
