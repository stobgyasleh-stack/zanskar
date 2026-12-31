"use client";

import { AnimatePresence, domAnimation, LazyMotion, m, useReducedMotion } from "framer-motion";
import { Backpack, ChevronDown, ChevronRight, Compass, Footprints, House, Images, type LucideIcon, Mail, MapPin, Menu, Newspaper, Users, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { buttonClass } from "../ui/button";
import { LanguageMenu } from "./language";

type Item = { href: string; label: string };
const BEFORE: Item[] = [{ href: "/", label: "Home" }, { href: "/about", label: "About Us" }];
const AFTER: Item[] = [
  { href: "/packages", label: "Tour Packages" },
  { href: "/activities", label: "Activities" },
  { href: "/trekking", label: "Trekking" },
  { href: "/blog", label: "Travel Blog" },
  { href: "/contact", label: "Contact" },
];
/** The phone menu also lists the gallery, which the wide menu has no room for. */
const MOBILE_AFTER: Item[] = [...AFTER.slice(0, 3), { href: "/gallery", label: "Photo Gallery" }, ...AFTER.slice(3)];
const ICONS: Record<string, LucideIcon> = {
  "/": House, "/about": Users, "/destinations": MapPin, "/packages": Backpack, "/activities": Compass, "/trekking": Footprints, "/gallery": Images, "/blog": Newspaper, "/contact": Mail,
};
const menuRow = (on: boolean) => `flex min-h-14 items-center gap-3.5 rounded-card px-3 text-[1.0625rem] font-medium text-navy ${on ? "bg-cream" : "active:bg-mist"}`;
const menuIcon = (href: string, on: boolean) => {
  const Icon = ICONS[href];
  return <span aria-hidden="true" className={`grid size-10 shrink-0 place-items-center rounded-full ${on ? "bg-accent text-navy" : "bg-mist text-azure"}`}><Icon size={19} /></span>;
};

export function Header({ logo, logoLight, destinations }: { logo: React.ReactNode; logoLight: React.ReactNode; destinations: (Item & { group: string })[] }) {
  const path = usePathname();
  const still = useReducedMotion();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [dropdown, setDropdown] = useState(false);
  const drop = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  // In some languages the menu is too long for the screen. It then moves behind the menu button, as on a phone.
  const bar = useRef<HTMLDivElement>(null);
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const el = bar.current;
    if (!el) return;
    const nav = el.querySelector("nav")!;
    let needed = 0;
    const check = () => {
      if (nav.offsetWidth) {
        const over = el.lastElementChild!.getBoundingClientRect().right - (el.getBoundingClientRect().right - parseFloat(getComputedStyle(el).paddingRight));
        if (over > 1) needed = window.innerWidth + over;
      }
      setNarrow(window.innerWidth < needed);
    };
    const size = new ResizeObserver(check);
    for (const part of [el, ...el.children]) size.observe(part);
    return () => size.disconnect();
  }, []);

  const [lastPath, setLastPath] = useState(path);
  if (path !== lastPath) {
    setLastPath(path);
    setOpen(false);
    setDropdown(false);
  }

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open && !dropdown) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (open) toggle.current?.focus();
      setOpen(false);
      setDropdown(false);
    };
    const onDown = (e: PointerEvent) => { if (!drop.current?.contains(e.target as Node)) setDropdown(false); };
    // Leaving the mobile layout must not leave the page locked.
    const wide = window.matchMedia("(min-width: 1280px)");
    const onWide = () => wide.matches && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    wide.addEventListener("change", onWide);
    if (open) document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
      wide.removeEventListener("change", onWide);
      document.body.style.overflow = "";
    };
  }, [open, dropdown]);

  // On the homepage the header starts out transparent on top of the hero photo.
  const clear = path === "/" && !scrolled && !open;
  const groups = [...new Set(destinations.map((d) => d.group))].map((name) => ({ name, items: destinations.filter((d) => d.group === name) }));
  const active = (href: string) => (href === "/" ? path === "/" : path === href || path.startsWith(`${href}/`));
  const link = (i: Item) => (
    <Link key={i.href} href={i.href} aria-current={active(i.href) ? "page" : undefined}
      className={`border-b-2 py-1.5 text-[0.875rem] whitespace-nowrap transition-colors ${clear ? `text-white ${active(i.href) ? "border-accent" : "border-transparent hover:text-accent"}` : active(i.href) ? "border-accent text-navy" : "border-transparent text-charcoal hover:text-mountain"}`}>
      {i.label}
    </Link>
  );
  const mobileLink = (i: Item) => (
    <Link key={i.href} href={i.href} onClick={() => setOpen(false)} aria-current={active(i.href) ? "page" : undefined} className={menuRow(active(i.href))}>
      {menuIcon(i.href, active(i.href))}<span className="flex-1">{i.label}</span><ChevronRight size={18} aria-hidden="true" className="text-soft" />
    </Link>
  );

  return (
    <LazyMotion features={domAnimation} strict>
      <header className={`sticky top-0 z-40 border-b transition-[background-color,box-shadow] ${clear ? "on-dark" : "bg-white"} ${scrolled || open ? "border-line shadow-[0_6px_24px_-16px_rgb(20_38_61/0.4)]" : "border-transparent"}`}>
        <div ref={bar} className="wrap flex h-[4.5rem] items-center justify-between gap-5 max-sm:gap-2">
          <Link href="/" className="shrink-0">{clear ? logoLight : logo}</Link>
          <nav aria-label="Main" className={`hidden items-center gap-4 max-[85rem]:gap-3 ${narrow ? "" : "xl:flex"}`}>
            {BEFORE.map(link)}
            <div ref={drop} className="relative flex items-center gap-1" onPointerEnter={(e) => e.pointerType === "mouse" && setDropdown(true)} onPointerLeave={(e) => e.pointerType === "mouse" && setDropdown(false)}>
              {link({ href: "/destinations", label: "Destinations" })}
              <button type="button" aria-label="Show destinations" aria-expanded={dropdown} aria-controls="nav-destinations" onClick={(e) => setDropdown(e.detail === 0 ? !dropdown : true)} className={`p-1 ${clear ? "text-white" : "text-soft hover:text-navy"}`}>
                <ChevronDown size={16} className={`transition-transform ${dropdown ? "rotate-180" : ""}`} />
              </button>
              <div id="nav-destinations" hidden={!dropdown} className="absolute top-full -left-5 pt-4">
                <div className="flex rounded-card border border-line bg-white p-2 shadow-menu">
                  {groups.map((g) => (
                    <div key={g.name} className="w-48">
                      <p className="px-3.5 pt-2.5 pb-1 font-display text-lg text-navy">{g.name}</p>
                      <ul>
                        {g.items.map((d) => (
                          <li key={d.href}><Link href={d.href} onClick={() => setDropdown(false)} className="block rounded-control px-3.5 py-2.5 text-[0.9375rem] hover:bg-mist hover:text-navy">{d.label}</Link></li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            {AFTER.map(link)}
          </nav>
          <div className="flex shrink-0 items-center gap-2 max-[379px]:gap-1 xl:gap-3">
            <LanguageMenu light={clear} onOpen={() => { setOpen(false); setDropdown(false); }} />
            <Link href="/contact" data-plan className={buttonClass("primary", "shrink-0 whitespace-nowrap max-xl:hidden!")}>Plan Your Trip</Link>
          <button ref={toggle} type="button" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="mobile-menu" onClick={() => setOpen(!open)} className={`-mr-2.5 grid size-11 shrink-0 place-items-center ${narrow ? "" : "xl:hidden"} ${clear ? "text-white max-md:mr-0 max-md:rounded-full max-md:border max-md:border-white/40 max-md:bg-white/20 max-md:backdrop-blur-md" : "text-navy"}`}>
            {open ? <X size={26} /> : <Menu size={26} />}
          </button>
          </div>
        </div>
        <AnimatePresence>
          {open && (
            <m.div id="mobile-menu" initial={still ? false : { opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.2 }}
              className={`absolute inset-x-0 top-full h-[calc(100dvh-4.5rem)] overflow-y-auto overscroll-contain border-t border-line bg-white ${narrow ? "" : "xl:hidden"}`}>
              <nav aria-label="Mobile" className="mx-auto flex min-h-full w-full max-w-xl flex-col gap-1 px-3 pt-3 sm:px-5">
                {BEFORE.map(mobileLink)}
                <details open={active("/destinations")} className="group">
                  <summary className={menuRow(active("/destinations"))}>{menuIcon("/destinations", active("/destinations"))}<span className="flex-1">Destinations</span><ChevronDown size={20} aria-hidden="true" className="text-soft transition-transform group-open:rotate-180" /></summary>
                  <div className="px-3 pt-2 pb-4">
                    {groups.map((g) => (
                      <div key={g.name} className="mb-4">
                        <p className="mb-2 font-display font-bold text-navy">{g.name}</p>
                        <ul className="grid grid-cols-2 gap-2">
                          {g.items.map((d) => <li key={d.href}><Link href={d.href} onClick={() => setOpen(false)} aria-current={path === d.href ? "page" : undefined} className={`flex min-h-11 items-center rounded-control border px-3 text-[0.9375rem] leading-tight ${path === d.href ? "border-accent bg-cream font-medium text-navy" : "border-line text-charcoal"}`}>{d.label}</Link></li>)}
                        </ul>
                      </div>
                    ))}
                    <Link href="/destinations" onClick={() => setOpen(false)} className="text-link inline-block py-2">View all destinations</Link>
                  </div>
                </details>
                {MOBILE_AFTER.map(mobileLink)}
                <div className="sticky bottom-0 -mx-3 mt-auto border-t border-line bg-white px-5 py-3.5 sm:-mx-5"><Link href="/contact" data-plan onClick={() => setOpen(false)} className={buttonClass("primary", "min-h-12 w-full")}>Plan Your Trip</Link></div>
              </nav>
            </m.div>
          )}
        </AnimatePresence>
      </header>
    </LazyMotion>
  );
}
