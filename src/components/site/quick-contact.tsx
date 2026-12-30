import { MessageCircle, Phone, Send } from "lucide-react";
import Link from "next/link";
import type { Settings } from "@/lib/queries";
import { telHref, whatsappHref } from "@/lib/site";

/** One-tap contact: a bar on phones, and a WhatsApp button on larger screens. */
export function QuickContact({ settings: s }: { settings: Settings }) {
  const wa = s.whatsappNumber ? whatsappHref(s.whatsappNumber, "Hello, I would like to plan a trip.") : null;
  const item = "flex min-h-14 flex-1 items-center justify-center gap-2 text-[0.9375rem] font-medium";
  return (
    <>
      <nav aria-label="Quick contact" className="fixed inset-x-0 bottom-0 z-30 flex divide-x divide-line border-t border-line bg-white pb-[env(safe-area-inset-bottom)] text-navy md:hidden">
        {s.phones[0] && <a href={telHref(s.phones[0])} className={item}><Phone size={18} aria-hidden="true" />Call now</a>}
        {wa && <a href={wa} target="_blank" rel="noopener" className={item}><MessageCircle size={18} aria-hidden="true" />WhatsApp</a>}
        <Link href="/contact" data-plan className={`${item} bg-navy text-white`}><Send size={17} aria-hidden="true" />Enquire</Link>
      </nav>
      {wa && <a href={wa} target="_blank" rel="noopener" aria-label="Chat on WhatsApp" className="fixed right-6 bottom-6 z-30 hidden size-14 place-items-center rounded-full border-2 border-white bg-navy text-white shadow-menu transition-colors hover:bg-mountain md:grid"><MessageCircle size={24} aria-hidden="true" /></a>}
    </>
  );
}
