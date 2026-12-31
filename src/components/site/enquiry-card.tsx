import { MessageCircle, Phone } from "lucide-react";
import Link from "next/link";
import { canReceive } from "@/lib/delivery";
import { getDestinations, getSettings } from "@/lib/queries";
import { telHref, whatsappHref } from "@/lib/site";
import { buttonClass } from "../ui/button";
import { EnquiryForm } from "./enquiry-form";

/** The card with a short enquiry form that stays beside a long page. `children` is its blue head. */
export async function EnquiryCard({ source, destination, message, children }: { source: string; destination: string; /** First WhatsApp message. */ message: string; children: React.ReactNode }) {
  const [settings, destinations] = await Promise.all([getSettings(), getDestinations()]);
  const phone = settings.phones[0];
  return (
    <div className="overflow-hidden rounded-panel bg-white shadow-menu lg:sticky lg:top-[5.25rem]">
      <div className="on-dark bg-royal px-6 py-5 text-white">{children}</div>
      <div className="p-5 sm:p-6">
        <EnquiryForm side online={canReceive()} idPrefix="book-" destinations={destinations.map((x) => x.name)} whatsapp={settings.whatsappNumber} source={source} defaults={{ destination }} />
        <div className="mt-3 grid grid-cols-2 gap-3">
          {phone && <a href={telHref(phone)} className={buttonClass("secondary", "min-h-12 px-3!")}><Phone size={17} aria-hidden="true" />Call us</a>}
          {settings.whatsappNumber && <a href={whatsappHref(settings.whatsappNumber, message)} target="_blank" rel="noopener" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-control bg-[#117a3d] px-3 font-medium text-white transition-colors hover:bg-[#0c5f2f]"><MessageCircle size={18} aria-hidden="true" />WhatsApp</a>}
        </div>
        <p className="mt-4 text-sm leading-relaxed text-soft">This is a request, not a payment. We use your details only to reply. See our <Link href="/privacy-policy" className="text-link">privacy policy</Link>.</p>
      </div>
    </div>
  );
}
