import { ArrowRight, CalendarDays, MapPin } from "lucide-react";
import Link from "next/link";
import type { PackageCardData } from "@/lib/queries";
import { SmartImage } from "../ui/smart-image";
import { PackageCard } from "./cards";
import { Carousel } from "./carousel";

/** One package as a row, for phones. */
function PackageRow({ p }: { p: PackageCardData }) {
  const days = Array.isArray(p.itinerary) ? p.itinerary.length : 0;
  return (
    <Link href={`/packages/${p.slug}`} className="flex items-stretch gap-3.5 rounded-[1.5rem] bg-white p-2 text-navy shadow-card transition-transform active:scale-[0.98]">
      <SmartImage src={p.image} slot={`packages/${p.slug}`} alt="" sizes="220px" className="min-h-31 w-[32%] shrink-0 rounded-[1.125rem]" dark />
      <span className="flex min-w-0 flex-1 flex-col py-1.5 pr-1.5">
        {p.destination && <span className="flex items-center gap-1 text-xs font-medium text-soft"><MapPin size={13} aria-hidden="true" className="shrink-0 text-accent-deep" />{p.destination.name}</span>}
        <span className="mt-1 font-display leading-snug font-bold">{p.name}</span>
        {(p.duration || days > 0) && <span className="mt-1 flex items-center gap-1 text-[0.8125rem] text-soft"><CalendarDays size={13} aria-hidden="true" className="shrink-0 text-accent-deep" />{p.duration || `${days} days`}</span>}
        <span className="mt-auto flex items-end justify-between gap-2 pt-1.5">
          <span className="leading-tight">{p.showPrice && p.price ? <><b className="text-lg">{p.price.replace(/ per person$/, "")}</b>{p.price.endsWith(" per person") && <span className="block text-xs text-soft">per person</span>}</> : <b>Price on request</b>}</span>
          <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-full bg-accent"><ArrowRight size={17} /></span>
        </span>
      </span>
    </Link>
  );
}

/** Packages of one region on a pale sky, with that region's mountains behind the heading. */
export function PackageShowcase({ id, region, text, items, photo }: { id: string; region: string; text: string; items: PackageCardData[]; photo?: string }) {
  return (
    <section id={id} className="relative isolate overflow-hidden bg-linear-to-b from-[#d7e8fa] via-[#ebf4fd] to-[#f4f8fd] py-8 md:py-14">
      {photo ? (
        <div aria-hidden="true" className="absolute top-0 right-0 -z-10 h-56 w-full opacity-45 [mask-image:linear-gradient(to_bottom,#000_35%,transparent)] md:h-80 md:w-[56%] md:opacity-80">
          <SmartImage src={photo} alt="" sizes="(min-width: 768px) 56vw, 100vw" className="absolute inset-0 [mask-image:linear-gradient(to_left,#000_40%,transparent)]" imageClassName="object-[50%_32%]" />
        </div>
      ) : (
        <svg aria-hidden="true" viewBox="0 0 800 320" preserveAspectRatio="xMaxYMin slice" className="absolute top-0 right-0 -z-10 h-56 w-full opacity-60 [mask-image:linear-gradient(to_bottom,#000_45%,transparent)] md:h-80 md:w-[60%] md:opacity-100">
          <path fill="#c3daf2" d="M0 320 90 236l48 22 92-104 40 34 66-92 58 70 44-34 96-108 60 84 38-26 78 92 90-70v216Z" />
          <path fill="#fff" d="m336 96-34 47 22-8 12 14 18-12 20 6ZM534 24l-52 58 28-8 14 20 18-16 20 14 14-20Z" />
          <path fill="#a9c8e8" d="m80 320 120-92 62 40 104-98 70 66 90-104 76 92 60-46 138 110v32Z" />
        </svg>
      )}
      <div className="mx-auto w-full max-w-[1480px] px-5 sm:px-8">
        <div className="mb-6 flex flex-col max-md:mb-4 items-start gap-5 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="flex items-center gap-3 max-md:hidden text-sm font-semibold tracking-[0.12em] text-navy uppercase">
              <svg aria-hidden="true" viewBox="0 0 34 20" className="h-5 w-8.5"><path d="m1 19 9-12 5 6" fill="none" stroke="#5f7388" strokeWidth="2" strokeLinejoin="round" /><path d="m9 19 11-17 13 17" fill="none" stroke="#f6a02d" strokeWidth="2.4" strokeLinejoin="round" /></svg>
              Explore {region}<span aria-hidden="true" className="h-px w-16 bg-linear-to-r from-navy to-transparent sm:w-40" />
            </p>
            <h2 className="mt-3 font-serif text-[2.125rem] max-md:mt-0 max-md:text-[1.875rem] leading-[1.08] font-semibold sm:text-5xl lg:text-[3.375rem]">{region} <em className="text-azure">Tour Packages</em></h2>
            <p className="mt-2.5 text-lg leading-relaxed text-[#46566a] max-md:mt-1.5 max-md:text-base">{text}</p>
          </div>
          <Link href="/packages" className="group inline-flex max-md:hidden min-h-12 shrink-0 items-center gap-3 rounded-full bg-royal px-7 font-medium text-white shadow-menu transition-colors hover:bg-azure">View All Packages <ArrowRight size={19} aria-hidden="true" className="transition-transform group-hover:translate-x-1" /></Link>
        </div>
        <ul className="grid gap-3 md:hidden">{items.slice(0, 4).map((p) => <li key={p.id}><PackageRow p={p} /></li>)}</ul>
        <Link href="/packages" className="mt-4 flex min-h-13 items-center justify-center gap-2.5 rounded-full bg-royal font-medium text-white md:hidden">View all packages <ArrowRight size={18} aria-hidden="true" /></Link>
        <div className="max-md:hidden"><Carousel label={`${region} tour packages`}>{items.map((p) => <PackageCard key={p.id} p={p} />)}</Carousel></div>
      </div>
    </section>
  );
}
