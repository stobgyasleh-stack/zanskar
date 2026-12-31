"use client";

import { Backpack, House, type LucideIcon, MessageCircle, Phone, Send } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const item = "flex min-h-13 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-full text-[0.6875rem] font-medium transition-colors active:bg-white/10";

const face = (Icon: LucideIcon, label: string, tone = "") => <><Icon size={20} aria-hidden="true" className={tone} />{label}</>;

/** Floating dark bar at the bottom of the screen on phones, ending in the enquiry button. */
export function TabBar({ tel, whatsapp }: { tel: string | null; whatsapp: string | null }) {
  const path = usePathname();
  const page = (href: string, on: boolean, Icon: LucideIcon, label: string) => (
    <Link href={href} aria-current={on ? "page" : undefined} className={`${item} ${on ? "bg-white/14 text-accent" : "text-white"}`}>{face(Icon, label)}</Link>
  );
  return (
    <nav aria-label="Quick links" data-quick-bar className="on-dark fixed inset-x-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-30 mx-auto flex max-w-md items-center gap-0.5 rounded-full border border-white/15 bg-night p-1.5 shadow-menu md:hidden">
      {page("/", path === "/", House, "Home")}
      {page("/packages", path.startsWith("/packages"), Backpack, "Tours")}
      {whatsapp && <a href={whatsapp} target="_blank" rel="noopener" aria-label="Chat on WhatsApp" className={`${item} text-white`}>{face(MessageCircle, "Chat", "text-[#4ade80]")}</a>}
      {tel && <a href={tel} className={`${item} text-white`}>{face(Phone, "Call")}</a>}
      <Link href="/contact" data-plan className="ml-1 flex min-h-13 shrink-0 items-center gap-2 rounded-full bg-accent px-5 text-[0.9375rem] font-bold text-navy transition-transform active:scale-95 max-[359px]:px-3.5 max-[359px]:text-sm"><Send size={17} aria-hidden="true" />Enquire</Link>
    </nav>
  );
}
