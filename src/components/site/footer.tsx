import Link from "next/link";
import { hasDatabase } from "@/lib/db";
import { resolveImage } from "@/lib/images";
import type { Settings } from "@/lib/queries";
import { telHref, whatsappHref } from "@/lib/site";
import { Logo } from "./logo";
import { NewsletterForm } from "./newsletter-form";

type Item = { href: string; label: string };
const QUICK: Item[] = [
  { href: "/about", label: "About Us" },
  { href: "/packages", label: "Tour Packages" },
  { href: "/offers", label: "Special Offers" },
  { href: "/gallery", label: "Gallery" },
  { href: "/blog", label: "Travel Blog" },
  { href: "/faq", label: "FAQ" },
  { href: "/contact", label: "Contact" },
];

function Column({ title, items }: { title: string; items: Item[] }) {
  return (
    <nav aria-label={title}>
      <h2 className="font-display text-lg text-white">{title}</h2>
      <ul className="mt-4 space-y-1">
        {items.map((i) => <li key={i.href}><Link href={i.href} className="inline-block py-1 text-white/75 transition-colors hover:text-white">{i.label}</Link></li>)}
      </ul>
    </nav>
  );
}

export function Footer({ settings: s, destinations, services, legal }: { settings: Settings; destinations: Item[]; services: Item[]; legal: Item[] }) {
  const social = [["Facebook", s.facebookUrl], ["Instagram", s.instagramUrl], ["YouTube", s.youtubeUrl], ["Tripadvisor", s.tripadvisorUrl]].filter((x): x is [string, string] => !!x[1]);
  return (
    <footer className="on-dark bg-navy text-[0.9375rem] text-white/75 max-md:pb-16">
      {hasDatabase && <div className="bg-mountain text-white">
        <div className="wrap flex flex-col gap-5 py-9 lg:flex-row lg:items-center lg:justify-between">
          <div><h2 className="text-2xl text-white">Travel news from the mountains</h2><p className="mt-2 max-w-[52ch] leading-relaxed">New trips, offers and planning notes for Ladakh and Kashmir, by email.</p></div>
          <NewsletterForm />
        </div>
      </div>}
      <div className="wrap grid gap-x-8 gap-y-9 pt-12 pb-10 sm:grid-cols-2 lg:grid-cols-[1.5fr_0.8fr_1fr_1fr_1.35fr]">
        <div className="sm:col-span-2 lg:col-span-1">
          <Link href="/" className="inline-block"><Logo name={s.companyName} src={resolveImage(s.logo)} light large /></Link>
          <p className="mt-5 max-w-sm leading-relaxed">{s.footerText}</p>
          {social.length > 0 && (
            <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-1">
              {social.map(([name, url]) => <li key={name}><a href={url} rel="noopener" target="_blank" className="inline-block py-1 text-white underline decoration-white/35 underline-offset-4 hover:decoration-white">{name}</a></li>)}
            </ul>
          )}
        </div>
        <Column title="Quick links" items={QUICK} />
        <Column title="Destinations" items={destinations} />
        <Column title="Services" items={services} />
        <div>
          <h2 className="font-display text-lg text-white">Contact</h2>
          <address className="mt-4 space-y-4 not-italic">
            <p>{s.phones.map((p) => <a key={p} href={telHref(p)} className="block w-fit py-1 hover:text-white">{p}</a>)}</p>
            {s.whatsappNumber && <p><a href={whatsappHref(s.whatsappNumber)} target="_blank" rel="noopener" className="block w-fit py-1 text-white underline decoration-white/35 underline-offset-4 hover:decoration-white">Message us on WhatsApp</a></p>}
            <p>{s.emails.map((e) => <a key={e} href={`mailto:${e}`} className="block w-fit py-1 break-all hover:text-white">{e}</a>)}</p>
            <p className="leading-relaxed">{s.address}</p>
          </address>
        </div>
      </div>
      <div className="border-t border-white/15">
        <div className="wrap flex flex-col gap-3 py-6 text-sm items-center text-center md:grid md:grid-cols-[1fr_auto_1fr] md:gap-6">
          <p className="md:justify-self-start">© {new Date().getFullYear()} {s.companyName}</p>
          <p>Created by <a href="https://deenxconsultancy.com" target="_blank" rel="noopener" className="inline-block py-1 font-medium text-white underline decoration-white/35 underline-offset-4 hover:decoration-white">deenxconsultancy.com</a></p>
          <ul className="flex flex-wrap justify-center gap-x-6 gap-y-1 md:justify-self-end">{legal.map((i) => <li key={i.href}><Link href={i.href} className="inline-block py-1 hover:text-white">{i.label}</Link></li>)}</ul>
        </div>
      </div>
    </footer>
  );
}
