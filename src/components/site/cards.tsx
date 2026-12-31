import { ArrowUpRight, CalendarDays, MapPin, MessageCircle, Phone } from "lucide-react";
import Link from "next/link";
import type { Activity, Destination, Trek } from "@/generated/prisma/client";
import { asPairs } from "@/lib/content";
import { getSettings, type PackageCardData, type PostCardData } from "@/lib/queries";
import { DIFFICULTIES, formatDate, REGIONS, telHref, whatsappHref } from "@/lib/site";
import { SmartImage } from "../ui/smart-image";
import { SaveButton } from "./saved-packages";

const zoom = "transition-transform duration-700 ease-out group-hover:scale-[1.04]";

export function DestinationCard({ d, className = "", sizes, level = "h3" }: { d: Destination; className?: string; sizes: string; level?: "h2" | "h3" }) {
  const Tag = level;
  return (
    <Link href={`/destinations/${d.slug}`} className={`on-dark group relative isolate flex min-h-60 flex-col justify-end overflow-hidden rounded-card bg-navy ${className}`}>
      <SmartImage src={d.image} slot={`destinations/${d.slug}`} alt={d.imageAlt || d.name} sizes={sizes} className="absolute inset-0 -z-20" imageClassName={zoom} dark />
      <div className="absolute inset-0 -z-10 bg-linear-to-t from-navy via-navy/75 via-35% to-transparent to-80%" />
      <div className="p-5 sm:p-6">
        <Tag className="h-item text-white">{d.name}</Tag>
        <p className="mt-1.5 max-w-[46ch] text-[0.9375rem] leading-relaxed text-white/85">{d.shortDescription}</p>
        <span className="mt-3.5 inline-block text-[0.9375rem] font-medium text-white underline decoration-white/45 underline-offset-4 transition-colors group-hover:decoration-white">Explore Destination</span>
      </div>
    </Link>
  );
}

/** Tall photo card for the homepage row. Its `group/card` parent says whether it is open. */
export function DestinationPanel({ d, tour }: { d: Destination; /** Its main tour, for the days and the price. */ tour?: PackageCardData }) {
  const more = "lg:grid lg:grid-rows-[0fr] lg:opacity-0 lg:transition-[grid-template-rows,opacity] lg:duration-500 lg:group-data-[open=true]/card:grid-rows-[1fr] lg:group-data-[open=true]/card:opacity-100";
  const days = Array.isArray(tour?.itinerary) ? tour.itinerary.length : 0;
  const price = tour?.showPrice ? tour.price?.replace(/ per person$/, "") : null;
  return (
    <Link href={`/destinations/${d.slug}`} className="on-dark relative isolate flex h-88 flex-col justify-end overflow-hidden rounded-panel bg-navy text-white lg:h-84">
      <SmartImage src={d.image} slot={`destinations/${d.slug}`} alt={d.imageAlt || d.name} sizes="(min-width: 1024px) 640px, (min-width: 640px) 60vw, 130vw" className="absolute inset-0 -z-20" dark />
      <div className="absolute inset-0 -z-10 bg-linear-to-t from-night via-night/45 via-38% to-transparent to-65%" />
      <p className="absolute top-4 left-4 flex items-center gap-1.5 rounded-full bg-night/55 px-3 py-1.5 text-sm font-medium"><MapPin size={14} aria-hidden="true" className="text-accent" />{REGIONS[d.region]}</p>
      <div className="p-5 lg:group-data-[open=true]/card:px-6">
        <h3 className="text-2xl leading-tight text-white lg:text-xl lg:group-data-[open=true]/card:text-[1.75rem]">{d.name}</h3>
        <div className={more}>
          <div className="overflow-hidden lg:w-[24rem]">
            {d.tagline && <p className="pt-1.5 leading-snug text-white/85">{d.tagline}</p>}
            <div className="mt-3 flex items-center justify-between gap-3 border-t border-white/25 pt-3">
              <p className="leading-snug">{price ? <><span className="text-sm text-white/80">Tours from </span><span className="block text-xl font-bold text-accent">{price}</span></> : <span className="font-semibold">Explore {d.name}</span>}</p>
              <span className="flex items-center gap-3 text-sm font-medium">{days > 0 && <span className="flex items-center gap-1.5 whitespace-nowrap"><CalendarDays size={17} aria-hidden="true" className="text-accent" />{days} days</span>}<span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-full bg-accent text-navy max-[359px]:hidden"><ArrowUpRight size={21} /></span></span>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}

const card = "group flex h-full flex-col overflow-hidden rounded-card border border-line bg-white shadow-card";

/** Sits above the link that covers the whole card. */
const action = "relative z-10 inline-flex min-h-11 flex-auto items-center justify-center gap-1.5 rounded-control px-1.5 text-[0.8125rem] @max-[14.2rem]:px-1 @max-[14.2rem]:text-xs font-semibold @min-[21rem]:text-sm whitespace-nowrap transition-colors";

export async function PackageCard({ p, level = "h3", wide = false }: { p: PackageCardData; level?: "h2" | "h3"; /** Photo beside the text from tablets up. */ wide?: boolean }) {
  const Tag = level;
  const { phones, whatsappNumber } = await getSettings();
  const place = p.destination?.status === "PUBLISHED" ? p.destination.name : null;
  return (
    <article className={`group relative flex h-full flex-col rounded-panel bg-white p-1 ${wide ? "sm:flex-row" : ""} shadow-[0_14px_34px_-14px_rgb(20_60_110/0.32)] transition-[translate,box-shadow] duration-300 hover:-translate-y-1.5 hover:shadow-[0_24px_44px_-16px_rgb(20_60_110/0.45)]`}>
      <div className={`relative isolate overflow-hidden rounded-t-[1.25rem] ${wide ? "sm:w-[44%] sm:shrink-0 sm:rounded-r-none sm:rounded-l-[1.25rem]" : ""}`}>
        <SmartImage src={p.image} slot={`packages/${p.slug}`} alt={p.imageAlt || p.name} sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 82vw" className={`aspect-[5/4] ${wide ? "sm:h-full" : ""}`} imageClassName={zoom} dark />
        <svg aria-hidden="true" viewBox="0 0 100 14" preserveAspectRatio="none" className={`absolute inset-x-0 -bottom-px h-10 w-full fill-white ${wide ? "sm:hidden" : ""}`}><path d="M0 10C10 3 24 1.5 40 6S68 13 82 11s15-4 18-7v10H0Z" /></svg>
        {place && <p className="absolute top-3.5 left-3.5 flex min-h-9 items-center gap-1.5 rounded-full bg-night/65 px-3.5 text-sm font-medium text-white"><MapPin size={15} aria-hidden="true" className="text-accent" />{place}</p>}
      </div>
      <SaveButton slug={p.slug} name={p.name} />
      <div className={`flex min-w-0 flex-1 flex-col px-5 pt-2 pb-5 ${wide ? "sm:px-6 sm:py-6" : ""}`}>
        <Tag className={`h-item ${wide ? "sm:pr-12" : ""}`}><Link href={`/packages/${p.slug}`} className="transition-colors group-hover:text-azure after:absolute after:inset-0 after:rounded-panel">{p.name}</Link></Tag>
        <p className="mt-2 line-clamp-3 text-[0.9375rem] leading-relaxed text-soft">{p.shortDescription}</p>
        <div className="@container mt-auto pt-4">
          {p.showPrice && p.price
            ? <p className="mb-2.5 text-xl leading-tight font-bold text-navy"><span className="text-sm font-medium text-soft">From </span>{p.price.replace(/ per person$/, "")}{p.price.endsWith(" per person") && <span className="text-sm font-medium text-soft"> per person</span>}{p.oldPrice && <s className="ml-2 text-sm font-normal text-soft"><span className="sr-only">Previously </span>{p.oldPrice}</s>}</p>
            : <p className="mb-2.5 text-lg leading-tight font-bold text-navy">Price on request</p>}
          <p className="flex w-fit items-center gap-2 text-sm font-medium text-navy"><CalendarDays size={18} aria-hidden="true" className="shrink-0 text-accent-deep" />{p.duration || (Array.isArray(p.itinerary) && p.itinerary.length ? `${p.itinerary.length} days, flexible` : "Flexible dates")}</p>
          <div className="mt-4 flex gap-2 @max-[16.25rem]:gap-1.5">
            {phones[0] && <a href={telHref(phones[0])} aria-label={`Call us about ${p.name}`} className={`${action} border border-navy/20 bg-white text-navy hover:border-navy hover:bg-navy hover:text-white`}><Phone size={14} aria-hidden="true" className="shrink-0 @max-[16.25rem]:hidden" />Call</a>}
            {whatsappNumber && <a href={whatsappHref(whatsappNumber, `Hello, I would like to know more about the ${p.name}.`)} target="_blank" rel="noopener" aria-label={`WhatsApp us about ${p.name}`} className={`${action} border border-[#117a3d]/30 bg-[#eaf6ef] text-[#0f6b36] hover:border-[#117a3d] hover:bg-[#117a3d] hover:text-white`}><MessageCircle size={15} aria-hidden="true" className="shrink-0 @max-[16.25rem]:hidden" />WhatsApp</a>}
            <Link href={`/packages/${p.slug}`} aria-label={`View details of ${p.name}`} className={`${action} bg-royal text-white hover:bg-azure`}>View Details</Link>
          </div>
        </div>
      </div>
    </article>
  );
}

export function ActivityCard({ a, level = "h3", ratio = "aspect-[3/2] sm:aspect-[4/5]" }: { a: Activity; level?: "h2" | "h3"; ratio?: string }) {
  const Tag = level;
  return (
    <Link href={`/activities/${a.slug}`} className="group block">
      <SmartImage src={a.image} slot={`activities/${a.slug}`} alt={a.imageAlt || a.name} sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw" className={`rounded-card ${ratio}`} imageClassName={`object-[50%_75%] ${zoom}`} />
      <Tag className="h-item mt-5 transition-colors group-hover:text-mountain">{a.name}</Tag>
      <p className="mt-2 leading-relaxed text-soft">{a.shortDescription}</p>
    </Link>
  );
}

export function TrekCard({ t, level = "h3" }: { t: Trek; level?: "h2" | "h3" }) {
  const Tag = level;
  return (
    <article className={`${card} relative transition-shadow hover:shadow-menu`}>
      <div className="relative overflow-hidden">
        <SmartImage src={t.image} slot={`trekking/${t.slug}`} alt={t.imageAlt || t.name} sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw" className="aspect-[3/2]" imageClassName={zoom} dark />
        {t.duration && <p className="absolute bottom-3 left-3 flex min-h-9 items-center gap-1.5 rounded-full bg-accent px-3.5 text-sm font-semibold text-navy"><CalendarDays size={16} aria-hidden="true" />{t.duration}</p>}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <Tag className="h-item"><Link href={`/trekking/${t.slug}`} className="transition-colors group-hover:text-azure after:absolute after:inset-0">{t.name}</Link></Tag>
        {t.location && <p className="mt-2 flex items-center gap-1.5 text-sm font-medium text-mountain"><MapPin size={15} aria-hidden="true" className="shrink-0" />{t.location}{t.difficulty && `, ${DIFFICULTIES[t.difficulty].toLowerCase()}`}</p>}
        <p className="mt-2.5 line-clamp-3 text-[0.9375rem] leading-relaxed text-soft">{t.shortDescription}</p>
        <span aria-hidden="true" className="mt-auto flex items-center gap-1.5 pt-4 text-[0.9375rem] font-semibold text-azure">{asPairs(t.itinerary).length > 0 ? "View day plan" : "View details"} <ArrowUpRight size={17} /></span>
      </div>
    </article>
  );
}

export function PostCard({ p, level = "h3" }: { p: PostCardData; level?: "h2" | "h3" }) {
  const Tag = level;
  return (
    <article>
      <Link href={`/blog/${p.slug}`} className="group block">
        <SmartImage src={p.image} slot={`blog/${p.slug}`} alt={p.imageAlt || p.title} sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw" className="aspect-[3/2] rounded-card" imageClassName={zoom} />
        <Tag className="h-item mt-5 transition-colors group-hover:text-mountain">{p.title}</Tag>
        <p className="mt-2 text-sm text-soft">{p.publishedAt && <time dateTime={p.publishedAt.toISOString()}>{formatDate(p.publishedAt)}</time>}{p.category && ` in ${p.category.name}`}</p>
        <p className="mt-2.5 leading-relaxed text-soft">{p.excerpt}</p>
      </Link>
    </article>
  );
}
