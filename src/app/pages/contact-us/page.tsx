import { PageHeader } from "@/components/ui/PageHeader";
import { container } from "@/components/ui/styles";
import { InstagramIcon, MailIcon, PhoneIcon, PinIcon } from "@/components/ui/Icons";
import { site } from "@/lib/site";
import { ContactForm } from "./ContactForm";

export const metadata = {
  title: "Contact us",
  description: "Questions about sizing, delivery or an order? Contact Kyshmysh in Dubai by email, phone or the contact form.",
  alternates: { canonical: "/pages/contact-us" },
};

export default function ContactPage() {
  const items = [
    { icon: MailIcon, label: "Email", value: site.email, href: `mailto:${site.email}` },
    { icon: PhoneIcon, label: "Phone", value: site.phoneDisplay, href: `tel:${site.phone}` },
    { icon: InstagramIcon, label: "Instagram", value: site.instagram.handle, href: site.instagram.url },
    { icon: PinIcon, label: "Based in", value: site.location },
  ];
  return (
    <>
      <PageHeader
        crumbs={[{ label: "Contact us" }]}
        kicker="Get in touch"
        title="We’d love to hear from you"
        intro="Have a question or comment? Send us a message — about sizing, delivery, a restock or anything else."
      />
      <div className={`${container} grid gap-14 py-14 lg:grid-cols-[1fr_1.4fr] lg:gap-20`}>
        <aside>
          <ul className="space-y-6">
            {items.map(({ icon: Icon, label, value, href }) => (
              <li key={label} className="flex gap-4">
                <span className="grid size-11 shrink-0 place-items-center rounded-full bg-sand">
                  <Icon width={20} height={20} />
                </span>
                <div>
                  <p className="text-[0.72rem] uppercase tracking-[0.2em] text-muted">{label}</p>
                  {href ? (
                    <a href={href} className="mt-1 block text-[1.05rem] hover:text-rose-deep" {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                      {value}
                    </a>
                  ) : (
                    <p className="mt-1 text-[1.05rem]">{value}</p>
                  )}
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-10 rounded-[8px] bg-blush/45 p-6 text-[0.93rem] leading-relaxed text-ink-soft">
            <p className="font-display text-[1.3rem] text-ink">Returns &amp; exchanges</p>
            <p className="mt-2">For a refund on a faulty item or an exchange, please email us as soon as possible after your order arrives — within 7 days.</p>
          </div>
        </aside>
        <section aria-labelledby="form-title" className="rounded-[8px] border border-line bg-white/60 p-6 sm:p-8">
          <h2 id="form-title" className="font-display text-[1.8rem]">
            Send a message
          </h2>
          <div className="mt-6">
            <ContactForm />
          </div>
        </section>
      </div>
    </>
  );
}
