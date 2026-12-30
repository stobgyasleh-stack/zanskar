import { getDestinations, getSettings } from "@/lib/queries";
import { canReceive } from "@/lib/delivery";
import type { EnquiryInput } from "@/lib/enquiry-schema";
import { telHref } from "@/lib/site";
import { EnquiryForm } from "./enquiry-form";

/** Enquiry form with contact details beside it, for detail pages. */
export async function EnquiryPanel({ title, text, source, defaults, booking }: { title: string; text: string; source: string; defaults?: Partial<EnquiryInput>; booking?: boolean }) {
  const [settings, destinations] = await Promise.all([getSettings(), getDestinations()]);
  return (
    <section id="enquire" className="section bg-mist">
      <div className="wrap grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <div>
          <h2 className="h-section">{title}</h2>
          <p className="lede mt-4 max-w-[44ch]">{text}</p>
          <p className="mt-8 font-medium text-navy">Prefer to talk?</p>
          <p className="mt-1">{settings.phones.map((p) => <a key={p} href={telHref(p)} className="text-link block w-fit py-1">{p}</a>)}</p>
        </div>
        <EnquiryForm destinations={destinations.map((d) => d.name)} whatsapp={settings.whatsappNumber} source={source} defaults={defaults} booking={booking} online={canReceive()} />
      </div>
    </section>
  );
}
