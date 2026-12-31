import type { Metadata } from "next";
import { CalendarDays, Footprints, Gauge, Images, type LucideIcon, MapPin, Mountain, Route, Sun } from "lucide-react";
import Link from "next/link";
import { BookingBar } from "@/components/site/booking-bar";
import { TrekCard } from "@/components/site/cards";
import { Carousel } from "@/components/site/carousel";
import { Block, DayList, Heading, Highlights } from "@/components/site/destination-sections";
import { EnquiryCard } from "@/components/site/enquiry-card";
import { GalleryGrid } from "@/components/site/gallery-grid";
import { SectionTabs } from "@/components/site/section-tabs";
import { buttonClass } from "@/components/ui/button";
import { JsonLd } from "@/components/ui/json-ld";
import { Markdown } from "@/components/ui/markdown";
import { SmartImage } from "@/components/ui/smart-image";
import { asImages, asPairs, asStrings } from "@/lib/content";
import { resolveGallery, resolveImage } from "@/lib/images";
import { getTrek, getTreks, notFoundOrRedirect } from "@/lib/queries";
import { breadcrumbLd, buildMetadata } from "@/lib/seo";
import { DIFFICULTIES } from "@/lib/site";

export const generateStaticParams = async () => (await getTreks()).map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: PageProps<"/trekking/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const t = await getTrek(slug);
  if (!t) return notFoundOrRedirect(`/trekking/${slug}`);
  return buildMetadata({ path: `/trekking/${slug}`, title: t.seoTitle || t.name, exactTitle: !!t.seoTitle, description: t.seoDescription || t.shortDescription, canonical: t.canonicalUrl, image: resolveImage(t.image, `trekking/${slug}`) });
}

export default async function TrekPage({ params }: PageProps<"/trekking/[slug]">) {
  const { slug } = await params;
  const t = await getTrek(slug);
  if (!t) return notFoundOrRedirect(`/trekking/${slug}`);
  const days = asPairs(t.itinerary);
  const photos = resolveGallery(asImages(t.gallery));
  const place = t.destination?.status === "PUBLISHED" ? t.destination : null;
  const related = (await getTreks()).filter((x) => x.id !== t.id).slice(0, 6);
  const crumbs = [{ name: "Home", path: "/" }, { name: "Trekking", path: "/trekking" }, { name: t.name, path: `/trekking/${slug}` }];
  const facts = ([
    [CalendarDays, "Duration", t.duration], [MapPin, "Area", t.location], [Gauge, "Difficulty", t.difficulty && DIFFICULTIES[t.difficulty]],
    [Route, "Distance", t.distance], [Sun, "Best season", t.bestSeason], [Footprints, "Trek type", "Private and customized"],
  ] as [LucideIcon, string, string | null][]).filter(([, , v]) => v);
  const icon = { size: 19, "aria-hidden": true } as const;
  const tabs = [
    { id: "overview", label: "Overview", icon: <Mountain {...icon} />, on: true },
    { id: "itinerary", label: "Itinerary", icon: <CalendarDays {...icon} />, on: days.length > 0 },
    { id: "photos", label: "Photos", icon: <Images {...icon} />, on: photos.length > 0 },
    { id: "similar", label: "More treks", icon: <Route {...icon} />, on: related.length > 0 },
  ].flatMap(({ on, ...tab }) => (on ? [tab] : []));

  return (
    <div className="bg-mist">
      <JsonLd data={breadcrumbLd(crumbs)} />
      <BookingBar price={null} length={t.duration ?? "Flexible dates"} message={`Hello, I would like to book: ${t.name}.`} />
      <section className="on-dark relative isolate overflow-hidden bg-night text-white">
        <SmartImage src={t.image} slot={`trekking/${slug}`} alt={t.imageAlt || t.name} sizes="100vw" className="absolute inset-0 -z-10" imageClassName="object-[50%_45%]" dark priority />
        <div className="absolute inset-0 -z-10 bg-linear-to-r from-night/90 via-night/60 to-night/20" />
        <div className="wrap pt-3 pb-14 sm:pt-6 sm:pb-20 lg:min-h-[25rem]">
          <nav aria-label="Breadcrumb" className="text-xs text-white/85 sm:text-sm">
            <ol className="flex flex-wrap gap-x-2 gap-y-1">{crumbs.map((c, i) => <li key={c.path} className="flex gap-2">{i > 0 && <span aria-hidden="true">/</span>}{i < crumbs.length - 1 ? <Link href={c.path} className="hover:text-white hover:underline">{c.name}</Link> : <span aria-current="page" className="text-white">{c.name}</span>}</li>)}</ol>
          </nav>
          <div className="mt-4 max-w-2xl sm:mt-9 lg:mt-12">
            {t.location && <p className="flex w-fit items-center gap-2 rounded-full bg-accent px-3 py-1 text-xs font-semibold text-navy sm:px-4 sm:py-1.5 sm:text-sm"><MapPin size={15} aria-hidden="true" />{t.location}</p>}
            <h1 className="mt-2.5 text-[1.75rem] leading-[1.1] font-extrabold text-balance text-white sm:mt-4 sm:text-5xl">{t.name}</h1>
            <p className="mt-2 max-w-[50ch] text-[0.9375rem] leading-snug text-white/90 sm:mt-4 sm:text-lg sm:leading-relaxed">{t.shortDescription}</p>
            {t.duration && <p className="mt-3 flex items-center gap-2 text-[0.9375rem] font-semibold sm:mt-5 sm:text-base"><CalendarDays size={19} aria-hidden="true" className="text-accent" />{t.duration}</p>}
            <a href="#enquire" className={buttonClass("primary", "mt-4 min-h-11 px-6 sm:mt-6 sm:min-h-12 sm:px-7 lg:hidden")}>Request Booking</a>
          </div>
        </div>
      </section>

      <div className="wrap relative z-10 grid gap-6 pb-12 max-sm:gap-4 max-sm:px-2.5 lg:grid-cols-[minmax(0,1fr)_23rem] lg:gap-7">
        <div className="min-w-0 space-y-6 max-sm:space-y-4 max-sm:[&>section]:p-4">
          <SectionTabs tabs={tabs} />
          <Block id="overview" title="Trek" end="Overview">
            <Markdown text={t.overview || t.shortDescription} className="text-lg" />
            <dl className="mt-4 grid grid-cols-2 gap-px overflow-hidden rounded-card border border-line bg-line sm:mt-7 xl:grid-cols-[repeat(auto-fit,minmax(11rem,1fr))]">
              {facts.map(([Icon, k, v]) => <div key={k} className="flex flex-col gap-2 bg-[#f7fafd] p-4 last:odd:col-span-2 sm:flex-row sm:gap-3 xl:last:odd:col-span-1"><Icon size={22} aria-hidden="true" className="shrink-0 text-azure" /><div><dt className="text-sm text-soft">{k}</dt><dd className="mt-0.5 leading-snug font-semibold text-navy">{v}</dd></div></div>)}
            </dl>
            <Highlights items={asStrings(t.highlights)} />
            {place && <p className="mt-7"><Link href={`/destinations/${place.slug}`} className="text-link">Read more about {place.name}</Link></p>}
          </Block>
          {days.length > 0 && (
            <Block id="itinerary" title="Day-by-Day" end="Itinerary" note="Heights and walking times are approximate. We adjust the days to your group, the weather and the paths.">
              <DayList days={days} />
            </Block>
          )}
          {photos.length > 0 && <Block id="photos" title="Ladakh in" end="Photos" note="Photographs from our journeys in the region."><GalleryGrid photos={photos} /></Block>}
        </div>
        <aside id="enquire" className="min-w-0 lg:-mt-72">
          <EnquiryCard source={`Trek: ${t.name}`} destination={place?.name ?? ""} message={`Hello, I would like to know more about the ${t.name}.`}>
            <h2 className="text-xl text-white">Plan this trek</h2>
            <p className="mt-1 leading-snug text-white/85">Tell us your dates and your walking experience, and we will send you a price.</p>
            {t.duration && <p className="mt-3 flex items-center gap-2 text-[0.9375rem] font-semibold"><CalendarDays size={18} aria-hidden="true" className="text-accent" />{t.duration}</p>}
          </EnquiryCard>
        </aside>
      </div>

      {related.length > 0 && (
        <section id="similar" className="section bg-linear-to-b from-[#d7e8fa] to-[#f4f8fd]">
          <div className="wrap">
            <Heading start="More" end="treks" />
            <Carousel label="More treks">{related.map((x) => <TrekCard key={x.id} t={x} />)}</Carousel>
          </div>
        </section>
      )}
    </div>
  );
}
