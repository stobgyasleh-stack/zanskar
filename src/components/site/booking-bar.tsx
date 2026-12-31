import { MessageCircle, Phone } from "lucide-react";
import { getSettings } from "@/lib/queries";
import { telHref, whatsappHref } from "@/lib/site";
import { buttonClass } from "../ui/button";

/**
 * Bottom bar of a package page on phones: its price and a Book Now button that leads to the
 * booking form. It takes the place of the general contact bar (see globals.css).
 */
export async function BookingBar({ price, oldPrice, length, message }: { price: string | null; oldPrice?: string | null; length: string; /** First WhatsApp message. */ message: string }) {
  const s = await getSettings();
  const perPerson = !!price && /\s*per person$/i.test(price);
  const amount = price?.replace(/\s*per person$/i, "");
  const icon = "grid size-11 shrink-0 place-items-center rounded-full border transition-colors";
  return (
    <nav aria-label="Book this package" data-booking-bar className="fixed inset-x-0 bottom-0 z-30 rounded-t-2xl border-t border-line bg-white pb-[env(safe-area-inset-bottom)] text-navy shadow-[0_-10px_30px_-12px_rgb(20_38_61/0.28)] md:hidden">
      <div className="flex items-center gap-2 px-3 py-2.5">
        <div className="min-w-0 flex-1 pl-1 leading-tight">
          <p className="truncate text-xs text-soft">{price ? "Starting from" : length}{price && oldPrice && <s className="ml-1.5">{oldPrice.replace(/\s*per person$/i, "")}</s>}</p>
          <p className={`font-display font-extrabold ${amount ? "truncate text-xl" : "text-sm leading-tight"}`}>{amount ?? "Price on request"}</p>
          {perPerson && <p className="text-xs text-soft">per person</p>}
        </div>
        {s.phones[0] && <a href={telHref(s.phones[0])} aria-label="Call us" className={`${icon} border-line text-navy active:bg-mist max-[359px]:hidden`}><Phone size={19} aria-hidden="true" /></a>}
        {s.whatsappNumber && <a href={whatsappHref(s.whatsappNumber, message)} target="_blank" rel="noopener" aria-label="Chat on WhatsApp" className={`${icon} border-[#117a3d] bg-[#117a3d] text-white active:bg-[#0c5f2f]`}><MessageCircle size={20} aria-hidden="true" /></a>}
        <a href="#enquire" className={buttonClass("primary", "min-h-12 shrink-0 rounded-full! px-5! text-base! font-bold! whitespace-nowrap")}>Book Now</a>
      </div>
    </nav>
  );
}
