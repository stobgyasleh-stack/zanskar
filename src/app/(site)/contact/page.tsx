import type { Metadata } from "next";
import { EnquiryForm } from "@/components/site/enquiry-form";
import { PageHero } from "@/components/site/page-hero";
import { canReceive } from "@/lib/delivery";
import { getDestinations, getPage, getSettings } from "@/lib/queries";
import { buildMetadata } from "@/lib/seo";
import { SERVICES, telHref, whatsappHref } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  const p = await getPage("contact");
  return buildMetadata({ path: "/contact", title: p.heading, description: p.intro });
}

export default async function ContactPage({ searchParams }: PageProps<"/contact">) {
  const [p, s, destinations, sp] = await Promise.all([getPage("contact"), getSettings(), getDestinations(), searchParams]);
  // Choices made in the trip finder on the homepage
  const defaults = {
    destination: destinations.find((d) => d.name === sp.destination)?.name ?? "",
    serviceType: SERVICES.find((x) => x === sp.service) ?? "",
    travelDate: typeof sp.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(sp.date) ? sp.date : "",
  };
  const row = "border-t border-line py-5 first:border-t-0 first:pt-0";
  return (
    <>
      <PageHero title={p.heading} intro={p.intro} image={p.image} alt={p.imageAlt ?? undefined} crumbs={[{ name: "Contact", path: "/contact" }]} slot="hero/contact" />
      <section className="section wrap grid gap-12 lg:grid-cols-[1.35fr_0.65fr] lg:gap-16">
        <div>
          <h2 className="h-section mb-7">Send an enquiry</h2>
          <EnquiryForm destinations={destinations.map((d) => d.name)} whatsapp={s.whatsappNumber} source="Contact page" defaults={defaults} online={canReceive()} />
        </div>
        <div>
          <h2 className="h-section mb-7">Contact us</h2>
          <address className="not-italic">
            <div className={row}><h3 className="font-sans font-semibold">Phone</h3>{s.phones.map((x) => <a key={x} href={telHref(x)} className="text-link block w-fit py-1.5">{x}</a>)}</div>
            {s.whatsappNumber && <div className={row}><h3 className="font-sans font-semibold">WhatsApp</h3><a href={whatsappHref(s.whatsappNumber)} target="_blank" rel="noopener" className="text-link block w-fit py-1.5">Message us on WhatsApp</a></div>}
            <div className={row}><h3 className="font-sans font-semibold">Email</h3>{s.emails.map((x) => <a key={x} href={`mailto:${x}`} className="text-link block w-fit py-1.5 break-all">{x}</a>)}</div>
            <div className={row}><h3 className="font-sans font-semibold">Office</h3><p className="mt-1.5 leading-relaxed">{s.address}</p>
              <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s.address)}`} target="_blank" rel="noopener" className="text-link mt-1 inline-block py-1.5">Open in Google Maps</a></div>
          </address>
        </div>
      </section>
      <section aria-label="Map" className="wrap pb-11 md:pb-14">
        <iframe title={`Map showing ${s.address}`} src={`https://www.google.com/maps?q=${encodeURIComponent(s.address)}&output=embed`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="h-80 w-full rounded-panel border border-line bg-mist md:h-[26rem]" />
      </section>
    </>
  );
}
