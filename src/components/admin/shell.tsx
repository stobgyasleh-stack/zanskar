"use client";

import {
  ArrowLeftRight, BookOpen, Car, CircleHelp, Compass, FileText, Images, Inbox, LayoutDashboard, LogOut, Mail, MapPin, Menu, Mountain, Package, Percent, Quote, Search, Settings, UserRound, Users, X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { logout } from "@/actions/auth";
import { Emblem } from "../site/logo";

const NAV = [
  ["/admin", "Dashboard", LayoutDashboard], ["/admin/packages", "Packages", Package], ["/admin/offers", "Special Offers", Percent], ["/admin/destinations", "Destinations", MapPin], ["/admin/activities", "Activities", Compass],
  ["/admin/trekking", "Trekking", Mountain], ["/admin/transfers", "Transfers", Car], ["/admin/blog", "Blog Management", BookOpen], ["/admin/gallery", "Gallery", Images],
  ["/admin/enquiries", "Enquiries", Inbox], ["/admin/newsletter", "Newsletter", Mail], ["/admin/testimonials", "Testimonials", Quote], ["/admin/faqs", "FAQs", CircleHelp], ["/admin/pages", "Website Pages", FileText],
  ["/admin/seo", "SEO Management", Search], ["/admin/redirects", "Redirects", ArrowLeftRight], ["/admin/settings", "Website Settings", Settings, true], ["/admin/users", "User Management", Users, true],
] as const;
const PARENT: Record<string, string> = { "/admin/blog-categories": "/admin/blog", "/admin/seo-pages": "/admin/seo" };

export function Shell({ user, newEnquiries, children }: { user: { name: string; role: string }; newEnquiries: number; children: React.ReactNode }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const base = path.split("/").slice(0, 3).join("/");
  const current = PARENT[base] ?? base;
  return (
    <div className="min-h-dvh bg-mist lg:pl-64">
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between bg-navy px-4 text-white lg:hidden">
        <Link href="/admin" className="flex items-center gap-2.5 font-display text-lg"><Emblem size={42} />Zanskar Thema Tour</Link>
        <button type="button" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen(!open)} className="-mr-2 grid size-11 place-items-center">{open ? <X /> : <Menu />}</button>
      </header>
      {open && <button type="button" aria-label="Close menu" tabIndex={-1} onClick={() => setOpen(false)} className="fixed inset-0 top-14 z-20 bg-navy/40 lg:hidden" />}
      <aside className={`on-dark fixed bottom-0 left-0 z-20 flex w-64 flex-col overflow-y-auto bg-navy text-white max-lg:top-14 lg:top-0 ${open ? "" : "max-lg:hidden"}`}>
        <Link href="/admin" className="flex items-center gap-3 px-4 pt-5 pb-4 font-display text-lg leading-tight max-lg:hidden"><Emblem size={58} className="ring-1 ring-white/30" />Zanskar Thema Tour</Link>
        <nav aria-label="Admin" className="flex-1 px-3 py-2">
          {NAV.filter((n) => !n[3] || user.role === "ADMIN").map(([href, label, Icon]) => {
            const on = current === href;
            return (
              <Link key={href} href={href} onClick={() => setOpen(false)} aria-current={on ? "page" : undefined} className={`flex min-h-10 items-center gap-3 rounded-control px-3 text-[0.9375rem] transition-colors ${on ? "bg-white font-medium text-navy" : "text-white/80 hover:bg-white/10 hover:text-white"}`}>
                <Icon size={18} aria-hidden="true" />{label}
                {href === "/admin/enquiries" && newEnquiries > 0 && <span aria-label={`${newEnquiries} new`} className={`ml-auto rounded-full px-2 text-xs leading-5 font-semibold ${on ? "bg-navy text-white" : "bg-stone text-navy"}`}>{newEnquiries}</span>}
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-white/15 p-3">
          <Link href="/admin/account" onClick={() => setOpen(false)} className="flex min-h-10 items-center gap-3 rounded-control px-3 text-[0.9375rem] text-white/80 hover:bg-white/10 hover:text-white"><UserRound size={18} aria-hidden="true" /><span className="truncate">{user.name}</span></Link>
          <form action={logout}><button type="submit" className="flex min-h-10 w-full items-center gap-3 rounded-control px-3 text-[0.9375rem] text-white/80 hover:bg-white/10 hover:text-white"><LogOut size={18} aria-hidden="true" />Logout</button></form>
        </div>
      </aside>
      <main className="mx-auto max-w-[1240px] px-4 py-7 sm:px-8 sm:py-10">{children}</main>
    </div>
  );
}
