import { ArrowRight, CalendarDays, MapPin, Search } from "lucide-react";
import Link from "next/link";
import type { Destination } from "@/generated/prisma/client";
import { isWildlife } from "@/lib/content";
import type { PackageCardData } from "@/lib/queries";
import { SmartImage } from "../ui/smart-image";
import { MobileCards } from "./mobile-cards";
import { SaveButton } from "./saved-packages";

const GROUPS: [string, (p: PackageCardData) => boolean][] = [
  ["Popular", (p) => p.featured],
  ["Valleys", (p) => /valley/i.test(p.name) && p.destination?.region === "LADAKH"],
  ["Lakes", (p) => /lake/i.test(p.name)],
  ["Stars", (p) => /hanle/i.test(p.name)],
  ["Wildlife", isWildlife],
];
const amount = (p?: PackageCardData) => (p?.showPrice && p.price ? p.price.replace(/ per person$/, "") : null);
const arrow = "grid shrink-0 place-items-center rounded-full bg-accent text-navy";

function BigCard({ p }: { p: PackageCardData }) {
  const days = Array.isArray(p.itinerary) ? p.itinerary.length : 0;
  const length = p.duration || (days ? `${days} days` : null);
  const price = amount(p);
  return (
    <article className="on-dark relative isolate flex h-[23.5rem] flex-col justify-end overflow-hidden rounded-[1.75rem] bg-navy p-4 text-white shadow-menu">
      <SmartImage src={p.image} slot={`packages/${p.slug}`} alt={p.imageAlt || p.name} sizes="140vw" className="absolute inset-0 -z-20" dark />
      <div className="absolute inset-0 -z-10 bg-linear-to-t from-night from-15% via-night/70 via-42% to-transparent to-68%" />
      {length && <p className="absolute top-4 left-4 flex min-h-9 items-center gap-1.5 rounded-full bg-white/90 px-3.5 text-sm font-semibold text-navy"><CalendarDays size={15} aria-hidden="true" className="text-accent-deep" />{length}</p>}
      <SaveButton slug={p.slug} name={p.name} />
      {p.destination && <p className="flex items-center gap-1.5 text-sm font-medium"><MapPin size={16} aria-hidden="true" className="text-accent" />{p.destination.name}</p>}
      <h2 className="mt-1 text-[1.375rem] leading-tight text-white"><Link href={`/packages/${p.slug}`} className="after:absolute after:inset-0">{p.name}</Link></h2>
      <p className="mt-1.5 line-clamp-2 text-sm leading-snug text-white/85">{p.shortDescription}</p>
      <div className="mt-3.5 flex items-center justify-between gap-3 rounded-full border border-white/30 bg-white/20 py-1.5 pr-1.5 pl-5 backdrop-blur-md">
        <p className="leading-tight font-bold">{price ? <><span className="text-lg">{price}</span>{p.price?.endsWith(" per person") && <span className="text-sm font-medium"> per person</span>}</> : "Price on request"}</p>
        <span aria-hidden="true" className={`${arrow} size-11`}><ArrowRight size={20} /></span>
      </div>
    </article>
  );
}

/** The phone homepage below the heading: search, categories, large package cards and a row of places. */
export function MobileHome({ packages, places }: { packages: PackageCardData[]; places: Destination[] }) {
  const sorted = [...packages].sort((a, b) => Number(b.destination?.region === "LADAKH") - Number(a.destination?.region === "LADAKH"));
  const items = sorted.map((p) => ({ id: p.slug, groups: GROUPS.filter(([, test]) => test(p)).map(([name]) => name), card: <BigCard p={p} /> }));
  const groups = GROUPS.map(([name]) => name).filter((name) => items.some((i) => i.groups.includes(name)));
  return (
    <div className="text-navy md:hidden">
      <Link href="/contact" data-plan className="mt-4 flex items-center gap-3 rounded-full border border-white/60 bg-white/90 py-2 pr-2 pl-5 shadow-menu backdrop-blur-md">
        <Search size={21} aria-hidden="true" className="shrink-0" />
        <span className="min-w-0 flex-1"><span className="block font-semibold">Where to?</span><span className="block truncate text-sm text-soft">Place, dates and travellers</span></span>
        <span aria-hidden="true" className={`${arrow} size-12`}><ArrowRight size={21} /></span>
      </Link>
      {groups.length > 0 && <MobileCards groups={groups} items={items} />}
      <div className="mt-7 flex items-center justify-between gap-4">
        <h2 className="text-xl">Discover places</h2>
        <Link href="/destinations" className="-my-2 flex min-h-11 items-center gap-1.5 text-[0.9375rem] font-semibold text-accent-deep">See all<ArrowRight size={17} aria-hidden="true" /></Link>
      </div>
      <ul aria-label="Places" className="-mx-5 mt-2.5 flex snap-x scroll-px-5 gap-3 overflow-x-auto px-5 pb-1 [scrollbar-width:none]">
        {places.map((d) => {
          const price = amount(packages.find((p) => p.destination?.slug === d.slug && p.name.includes(d.name)) ?? packages.find((p) => p.destination?.slug === d.slug));
          return (
            <li key={d.slug} className="w-[9.75rem] shrink-0 snap-start">
              <Link href={`/destinations/${d.slug}`} className="on-dark relative isolate flex h-44 flex-col justify-end overflow-hidden rounded-[1.25rem] bg-navy p-3 text-white">
                <SmartImage src={d.image} slot={`destinations/${d.slug}`} alt="" sizes="280px" className="absolute inset-0 -z-20" dark />
                <div className="absolute inset-0 -z-10 bg-linear-to-t from-night/95 via-night/50 via-45% to-transparent to-80%" />
                <h3 className="text-[0.9375rem] leading-tight text-white">{d.name}</h3>
                <span className="mt-1.5 flex items-center justify-between gap-2"><span className="text-[0.8125rem] leading-tight">{price ? <>From <b>{price}</b></> : "Explore"}</span><span aria-hidden="true" className={`${arrow} size-8`}><ArrowRight size={15} /></span></span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
