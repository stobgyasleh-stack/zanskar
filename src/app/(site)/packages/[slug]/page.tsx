import type { Metadata } from "next";
import { CalendarDays, Check, ChevronDown, CircleCheck, CircleHelp, CircleX, FileText, Images, type LucideIcon, MapPin, Moon, Mountain, Route, X } from "lucide-react";
import Link from "next/link";
import { BookingBar } from "@/components/site/booking-bar";
import { PackageCard } from "@/components/site/cards";
import { Carousel } from "@/components/site/carousel";
import { Block, Heading, Highlights, splitDay, splitTopics } from "@/components/site/destination-sections";
import { EnquiryCard } from "@/components/site/enquiry-card";
import { GalleryGrid } from "@/components/site/gallery-grid";
import { SectionTabs } from "@/components/site/section-tabs";
import { FaqList } from "@/components/site/sections";
import { buttonClass } from "@/components/ui/button";
import { JsonLd } from "@/components/ui/json-ld";
import { Markdown } from "@/components/ui/markdown";
import { ReadMore } from "@/components/ui/read-more";
import { SmartImage } from "@/components/ui/smart-image";
import { asImages, asPairs, asStrings } from "@/lib/content";
import { resolveGallery, resolveImage } from "@/lib/images";
import { getDestination, getPackage, getPackages, notFoundOrRedirect } from "@/lib/queries";
import { breadcrumbLd, buildMetadata, faqLd } from "@/lib/seo";
import { REGIONS } from "@/lib/site";

export const generateStaticParams = async () => (await getPackages()).map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: PageProps<"/packages/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = await getPackage(slug);
  if (!p) return notFoundOrRedirect(`/packages/${slug}`);
  return buildMetadata({ path: `/packages/${slug}`, title: p.seoTitle || p.name, exactTitle: !!p.seoTitle, description: p.seoDescription || p.shortDescription, canonical: p.canonicalUrl, image: resolveImage(p.image, `packages/${slug}`) });
}

function List({ id, title, items, no }: { id: string; title: string; items: string[]; no?: boolean }) {
  const [Head, Mark] = no ? [CircleX, X] : [CircleCheck, Check];
  return (
    <div id={id} className="scroll-mt-20 p-4 sm:p-8">
      <h2 className="flex items-center gap-3 text-xl sm:text-2xl"><Head size={26} aria-hidden="true" className={no ? "text-[#b5403a]" : "text-[#117a3d]"} />{title}</h2>
      <ul className="mt-4 space-y-3">
        {items.map((t) => <li key={t} className="flex gap-3 leading-snug"><Mark size={18} strokeWidth={2.6} aria-hidden="true" className={`mt-0.5 shrink-0 ${no ? "text-[#b5403a]" : "text-[#117a3d]"}`} />{t}</li>)}
      </ul>
    </div>
  );
}

export default async function PackagePage({ params }: PageProps<"/packages/[slug]">) {
  const { slug } = await params;
  const p = await getPackage(slug);
  if (!p) return notFoundOrRedirect(`/packages/${slug}`);
  // What the package does not say itself comes from the guide of its destination.
  const [d, all] = await Promise.all([
    p.destination?.status === "PUBLISHED" ? getDestination(p.destination.slug) : null, getPackages(),
  ]);
  // A package with its own travel notes, such as a winter tour, does not borrow that guide.
  const guide = p.travelInfo ? null : d;
  const days = asPairs(p.itinerary);
  // Until a fixed duration is entered, the plan is a suggestion and the page says so.
  const fixed = !!p.duration;
  const length = p.duration || (days.length ? `${days.length} days / ${days.length - 1} nights` : "Flexible dates");
  const inclusions = asStrings(p.inclusions);
  const exclusions = asStrings(p.exclusions);
  const ownHighlights = asStrings(p.highlights);
  const photos = resolveGallery(asImages(p.gallery));
  const heroImage = guide?.image ?? p.image;
  const experiences = asPairs(guide?.experiences);
  const seasons = splitTopics(guide?.bestTime ?? null);
  const advice = splitTopics(p.travelInfo || guide?.travelInfo || null);
  const faqs = [...p.faqs, ...(guide?.faqs ?? [])];
  const price = p.showPrice ? p.price : null;
  const region = d ? REGIONS[d.region] : null;
  const related = all.filter((x) => x.id !== p.id && (!d || x.destination?.region === d.region)).slice(0, 6);
  const crumbs = [{ name: "Home", path: "/" }, { name: "Tour Packages", path: "/packages" }, { name: p.name, path: `/packages/${slug}` }];

  const stays = days.flatMap((day) => splitDay(day.text).night?.replace(/^Night (in|near|by) (the )?/, "") ?? []);
  const route = stays.filter((t, i) => t !== stays[i - 1]);
  const facts = ([
    [CalendarDays, fixed ? "Duration" : "Suggested duration", length],
    [MapPin, "Starts and ends", d?.region === "KASHMIR" ? "Srinagar" : d ? "Leh" : null],
    [Route, "Tour type", "Private and customized"],
    [Mountain, "Region", region],
  ] as [LucideIcon, string, string | null][]).filter(([, , v]) => v);
  const icon = { size: 19, "aria-hidden": true } as const;
  const tabs = [
    { id: "overview", label: "Overview", icon: <FileText {...icon} />, on: true },
    { id: "itinerary", label: "Itinerary", icon: <CalendarDays {...icon} />, on: days.length > 0 },
    { id: "inclusions", label: "Inclusions", icon: <CircleCheck {...icon} />, on: inclusions.length > 0 },
    { id: "exclusions", label: "Exclusions", icon: <CircleX {...icon} />, on: exclusions.length > 0 },
    { id: "photos", label: "Photos", icon: <Images {...icon} />, on: photos.length > 0 },
    { id: "faq", label: "FAQ", icon: <CircleHelp {...icon} />, on: faqs.length > 0 },
    { id: "similar", label: "Similar tours", icon: <Route {...icon} />, on: related.length > 0 },
  ].flatMap(({ on, ...t }) => (on ? [t] : []));

  return (
    <div className="bg-mist">
      <JsonLd data={breadcrumbLd(crumbs)} />
      <BookingBar price={price} oldPrice={price ? p.oldPrice : null} length={length} message={`Hello, I would like to book: ${p.name}.`} />
      <section className="on-dark relative isolate overflow-hidden bg-night text-white">
        <SmartImage src={heroImage} slot={`packages/${slug}`} alt={guide?.imageAlt || p.imageAlt || p.name} sizes="100vw" className="absolute inset-0 -z-10" imageClassName="object-[50%_35%]" dark priority />
        <div className="absolute inset-0 -z-10 bg-linear-to-r from-night/90 via-night/60 to-night/25" />
        <div className="wrap pt-3 pb-14 sm:pt-6 sm:pb-20 lg:min-h-[25rem]">
          <nav aria-label="Breadcrumb" className="text-xs text-white/85 sm:text-sm">
            <ol className="flex flex-wrap gap-x-2 gap-y-1">{crumbs.map((c, i) => <li key={c.path} className="flex gap-2">{i > 0 && <span aria-hidden="true">/</span>}{i < crumbs.length - 1 ? <Link href={c.path} className="hover:text-white hover:underline">{c.name}</Link> : <span aria-current="page" className="text-white">{c.name}</span>}</li>)}</ol>
          </nav>
          <div className="mt-4 max-w-2xl sm:mt-9 lg:mt-12">
            {region && <p className="flex w-fit items-center gap-2 rounded-full bg-accent px-3 py-1 text-xs font-semibold text-navy sm:px-4 sm:py-1.5 sm:text-sm"><MapPin size={15} aria-hidden="true" />{region}</p>}
            <h1 className="mt-2.5 text-[1.75rem] leading-[1.1] sm:mt-4 sm:leading-[1.06] font-extrabold text-balance text-white sm:text-6xl">{p.name}</h1>
            <p className="mt-2 max-w-[50ch] text-[0.9375rem] leading-snug text-white/90 sm:mt-4 sm:text-lg sm:leading-relaxed">{p.shortDescription}</p>
            <p className="mt-3 flex items-center gap-2 text-[0.9375rem] font-semibold sm:mt-5 sm:text-base"><CalendarDays size={19} aria-hidden="true" className="text-accent" />{length}</p>
            {route.length > 1 && <ol aria-label="Route" className="mt-2.5 flex flex-wrap items-center gap-y-2 text-sm sm:mt-3 sm:text-[0.9375rem]">{route.map((t, i) => <li key={i} className="flex items-center"><span className="rounded-full border border-white/35 bg-night/35 px-3 py-0.5 sm:py-1">{t}</span>{i < route.length - 1 && <span aria-hidden="true" className="h-px w-4 bg-accent" />}</li>)}</ol>}
            <a href="#enquire" className={buttonClass("primary", "mt-4 min-h-11 px-6 sm:mt-6 sm:min-h-12 sm:px-7 lg:hidden")}>Request Booking</a>
          </div>
        </div>
      </section>

      <div className="wrap relative z-10 grid gap-6 pb-12 max-sm:gap-4 max-sm:px-2.5 lg:grid-cols-[minmax(0,1fr)_23rem] lg:gap-7">
        <div className="min-w-0 space-y-6 max-sm:space-y-4 max-sm:[&>section]:p-4">
          <SectionTabs tabs={tabs} />

          <Block id="overview" title="Tour" end="Overview">
            <ReadMore>
              <Markdown text={p.overview || p.shortDescription} className="text-lg" />
              {guide?.overview && <Markdown text={guide.overview} className="mt-4" />}
            </ReadMore>
            <dl className="mt-4 sm:mt-7 grid grid-cols-2 gap-px overflow-hidden rounded-card border border-line bg-line xl:grid-cols-4">
              {facts.map(([Icon, k, v]) => <div key={k} className="flex flex-col gap-2 bg-[#f7fafd] p-4 sm:flex-row sm:gap-3"><Icon size={22} aria-hidden="true" className="shrink-0 text-azure" /><div><dt className="text-sm text-soft">{k}</dt><dd className="mt-0.5 leading-snug font-semibold text-navy">{v}</dd></div></div>)}
            </dl>
            <Highlights items={ownHighlights.length ? ownHighlights : asStrings(guide?.highlights)} />
          </Block>

          {days.length > 0 && (
            <Block id="itinerary" title="Day-by-Day" end="Itinerary" note={fixed ? undefined : "A suggested plan. We change the days, stops and pace to suit you, the season and the roads."}>
              <ol className="space-y-3">
                {days.map((day, i) => {
                  const { stops, night } = splitDay(day.text);
                  return (
                    <li key={i} className="group/day relative not-last:before:absolute not-last:before:top-7 not-last:before:-bottom-9 not-last:before:left-[1.3125rem] not-last:before:w-0.5 not-last:before:bg-[#fbd090] sm:not-last:before:left-[1.4375rem] grid grid-cols-[2.75rem_minmax(0,1fr)] gap-2.5 sm:grid-cols-[3rem_minmax(0,1fr)] sm:gap-4">
                      <span className="z-10 mt-2 grid size-11 place-content-center rounded-full bg-navy text-center text-white transition-colors group-has-[details[open]]/day:bg-accent group-has-[details[open]]/day:text-navy sm:mt-1.5 sm:size-12"><span className="block text-[0.625rem] leading-none opacity-85">Day</span><span className="mt-0.5 block font-display text-lg leading-none font-bold">{i + 1}</span></span>
                      <details open={i === 0} className="day-card group overflow-hidden rounded-card border border-line bg-white transition-[border-color,box-shadow] open:border-accent open:shadow-card">
                        <summary className="flex min-h-15 items-center gap-3 px-4 py-3 transition-colors group-open:bg-cream sm:gap-4 sm:px-5">
                          <span className="min-w-0 flex-1"><h3 className="font-sans text-base font-semibold sm:text-lg">{day.title}</h3>{night && <span className="mt-1 flex items-center gap-1.5 text-sm text-soft"><Moon size={14} aria-hidden="true" className="shrink-0 text-azure" />{night}</span>}</span>
                          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-mist text-navy transition-[rotate,background-color] duration-300 group-open:rotate-180 group-open:bg-accent"><ChevronDown size={18} aria-hidden="true" /></span>
                        </summary>
                        {stops.length > 0 && <ul className="space-y-2.5 px-4 py-4 sm:px-5">{stops.map((t) => <li key={t} className="flex gap-3 leading-relaxed"><span aria-hidden="true" className="mt-0.5 grid size-5.5 shrink-0 place-items-center rounded-full bg-cream text-accent-deep"><Check size={13} strokeWidth={3} /></span>{t}</li>)}</ul>}
                      </details>
                    </li>
                  );
                })}
              </ol>
            </Block>
          )}

          {inclusions.length + exclusions.length > 0 && (
            <div className="rounded-panel bg-white shadow-card">
              <div className="grid divide-y divide-line md:grid-cols-2 md:divide-x md:divide-y-0">
                {inclusions.length > 0 && <List id="inclusions" title={fixed ? "Inclusions" : "We can include"} items={inclusions} />}
                {exclusions.length > 0 && <List id="exclusions" no title={fixed ? "Exclusions" : "Usually separate"} items={exclusions} />}
              </div>
              {!fixed && <p className="border-t border-line px-4 py-4 text-[0.9375rem] text-soft sm:px-8">Choose what you need. Your quote lists exactly what the price includes.</p>}
            </div>
          )}

          {photos.length > 0 && <Block id="photos" title="Tour" end="Photos"><GalleryGrid photos={photos} /></Block>}

          {experiences.length > 0 && (
            <Block title="Things to do in" end={d!.name}>
              <dl className="grid gap-x-8 gap-y-6 sm:grid-cols-2">{experiences.map((e) => <div key={e.title} className="border-l-2 border-accent pl-4"><dt className="font-display leading-snug font-bold text-navy">{e.title}</dt><dd className="mt-1.5 leading-relaxed text-soft">{e.text}</dd></div>)}</dl>
            </Block>
          )}

          {seasons.length > 0 && (
            <Block title="Best Time" end="to Visit">
              <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{seasons.map((s) => <li key={s.title || s.text} className="rounded-card bg-[#eaf3fc] p-5">{s.title && <h3 className="text-lg">{s.title}</h3>}<Markdown text={s.text} className="mt-1.5 text-[0.9375rem]" /></li>)}</ul>
            </Block>
          )}

          {advice.length > 0 && (
            <Block title="Before" end="You Go">
              <dl className="divide-y divide-line">{advice.map((t) => <div key={t.title || t.text} className="grid gap-1 py-4 first:pt-0 last:pb-0 sm:grid-cols-[10rem_1fr] sm:gap-6"><dt className="font-display font-bold text-navy">{t.title}</dt><dd><Markdown text={t.text} /></dd></div>)}</dl>
            </Block>
          )}

          {faqs.length > 0 && <Block id="faq" title="Frequently Asked" end="Questions"><JsonLd data={faqLd(faqs)} /><FaqList faqs={faqs} /></Block>}
        </div>

        <aside id="enquire" className="min-w-0 lg:-mt-72">
          <EnquiryCard source={`Package: ${p.name}`} destination={d?.name ?? ""} message={`Hello, I would like to know more about the ${p.name}.`}>
            <h2 className="text-xl text-white">{price ? "Starting from" : "Plan this tour"}</h2>
            {price ? <p className="mt-1 text-2xl font-extrabold text-accent">{price}{p.oldPrice && <s className="ml-2 text-base font-normal text-white/70"><span className="sr-only">Previously </span>{p.oldPrice}</s>}</p>
              : <p className="mt-1 leading-snug text-white/85">Tell us your dates and we will send you a price.</p>}
            <p className="mt-3 flex items-center gap-2 text-[0.9375rem] font-semibold"><CalendarDays size={18} aria-hidden="true" className="text-accent" />{length}{!fixed && days.length > 0 && ", flexible"}</p>
          </EnquiryCard>
        </aside>
      </div>

      {related.length > 0 && (
        <section id="similar" className="section bg-linear-to-b from-[#d7e8fa] to-[#f4f8fd]">
          <div className="wrap">
            <Heading start="Similar" end={region ? `${region} tours` : "tours"} />
            <Carousel label="Similar tours">{related.map((x) => <PackageCard key={x.id} p={x} />)}</Carousel>
          </div>
        </section>
      )}
    </div>
  );
}
