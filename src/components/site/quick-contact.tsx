import { MessageCircle } from "lucide-react";
import type { Settings } from "@/lib/queries";
import { telHref, whatsappHref } from "@/lib/site";
import { TabBar } from "./tab-bar";

/** One-tap contact: a bar on phones, and a WhatsApp button on larger screens. */
export function QuickContact({ settings: s }: { settings: Settings }) {
  const wa = s.whatsappNumber ? whatsappHref(s.whatsappNumber, "Hello, I would like to plan a trip.") : null;
  return (
    <>
      <TabBar tel={s.phones[0] ? telHref(s.phones[0]) : null} whatsapp={wa} />
      {wa && <a href={wa} target="_blank" rel="noopener" aria-label="Chat on WhatsApp" className="fixed right-6 bottom-6 z-30 hidden size-14 place-items-center rounded-full border-2 border-white bg-navy text-white shadow-menu transition-colors hover:bg-mountain md:grid"><MessageCircle size={24} aria-hidden="true" /></a>}
    </>
  );
}
