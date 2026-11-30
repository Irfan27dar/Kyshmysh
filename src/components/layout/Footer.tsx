import Image from "next/image";
import Link from "next/link";
import { footerNav, site } from "@/lib/site";
import { container } from "@/components/ui/styles";
import { InstagramIcon, MailIcon, PhoneIcon } from "@/components/ui/Icons";
import { NewsletterForm } from "./NewsletterForm";
import { HomeLink } from "./HomeLink";

export function Footer() {
  return (
    <footer className="mt-24 bg-ink text-cream/85">
      <div className={`${container} grid gap-12 py-16 lg:grid-cols-[1.2fr_2fr] lg:gap-20`}>
        <div>
          <HomeLink className="inline-block rounded bg-cream px-4 py-2">
            <Image src="/brand/logo.png" alt="Kyshmysh" width={368} height={137} className="h-10 w-auto" />
          </HomeLink>
          <p className="mt-6 max-w-sm font-display text-[1.6rem] leading-snug text-cream">{site.tagline}</p>
          <p className="mt-3 max-w-sm text-[0.92rem] leading-relaxed text-cream/70">
            Printed cotton kaftans, dresses, kimonos and loungewear — designed in Dubai, made in small batches.
          </p>
          <div className="mt-8">
            <NewsletterForm tone="dark" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-10 sm:grid-cols-4">
          {(
            [
              ["Shop", footerNav.shop],
              ["Help", footerNav.help],
              ["Kyshmysh", footerNav.about],
            ] as const
          ).map(([title, links]) => (
            <nav key={title} aria-label={`Footer ${title}`}>
              <h2 className="text-[0.72rem] font-medium uppercase tracking-[0.22em] text-gold-soft">{title}</h2>
              <ul className="mt-5 space-y-3 text-[0.92rem]">
                {links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="transition-colors hover:text-white">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
          <div>
            <h2 className="text-[0.72rem] font-medium uppercase tracking-[0.22em] text-gold-soft">Get in touch</h2>
            <ul className="mt-5 space-y-3 text-[0.92rem]">
              <li>
                <a href={`mailto:${site.email}`} className="inline-flex items-center gap-2 hover:text-white">
                  <MailIcon width={16} height={16} /> {site.email}
                </a>
              </li>
              <li>
                <a href={`tel:${site.phone}`} className="inline-flex items-center gap-2 hover:text-white">
                  <PhoneIcon width={16} height={16} /> {site.phoneDisplay}
                </a>
              </li>
              <li>
                <a href={site.instagram.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 hover:text-white">
                  <InstagramIcon width={16} height={16} /> {site.instagram.handle}
                </a>
              </li>
              <li className="text-cream/60">{site.location}</li>
            </ul>
          </div>
        </div>
      </div>
      <div className="border-t border-cream/10">
        <div className={`${container} flex flex-col gap-2 py-6 text-[0.78rem] text-cream/55 sm:flex-row sm:justify-between`}>
          <p>© {new Date().getFullYear()} Kyshmysh LLC. All rights reserved.</p>
          <p>Prices in UAE dirhams (AED).</p>
        </div>
      </div>
    </footer>
  );
}
