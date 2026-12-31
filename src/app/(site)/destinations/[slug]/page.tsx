import type { Metadata } from "next";
import { ArrowRight, Backpack, BedDouble, Binoculars, CalendarDays, Camera, CircleHelp, Compass, FileText, Flower2, Footprints, Images, Landmark, Leaf, type LucideIcon, MapPin, Moon, Mountain, Plane, Route, Snowflake, Sparkles, Sun, Utensils, Waves } from "lucide-react";
import Link from "next/link";
import { ActivityCard, DestinationCard, PackageCard, TrekCard } from "@/components/site/cards";
import { Carousel } from "@/components/site/carousel";
import { Block, Heading, Highlights, splitDay, splitTopics } from "@/components/site/destination-sections";
import { EnquiryCard } from "@/components/site/enquiry-card";
import { GalleryGrid } from "@/components/site/gallery-grid";
import { SectionTabs } from "@/components/site/section-tabs";
import { FaqList } from "@/components/site/sections";
import { ButtonLink } from "@/components/ui/button";
import { JsonLd } from "@/components/ui/json-ld";
import { Markdown } from "@/components/ui/markdown";
import { SmartImage } from "@/components/ui/smart-image";
import { asImages, asPairs, asStrings } from "@/lib/content";
import { resolveGallery, resolveImage } from "@/lib/images";
import { getDestination, getDestinations, notFoundOrRedirect } from "@/lib/queries";
import { breadcrumbLd, buildMetadata, faqLd } from "@/lib/seo";
import { absoluteUrl, REGIONS } from "@/lib/site";

export const generateStaticParams = async () => (await getDestinations()).map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: PageProps<"/destinations/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const d = await getDestination(slug);
  if (!d) return notFoundOrRedirect(`/destinations/${slug}`);
  return buildMetadata({ path: `/destinations/${slug}`, title: d.seoTitle || `${d.name} Tours and Travel`, exactTitle: !!d.seoTitle, description: d.seoDescription || d.shortDescription, canonical: d.canonicalUrl, image: resolveImage(d.image, `destinations/${slug}`) });
}

type Rules = [RegExp, LucideIcon][];
const pick = (rules: Rules, text: string, other: LucideIcon) => rules.find(([re]) => re.test(text))?.[1] ?? other;
const FACTS: Rules = [
  [/airport|flight/i, Plane], [/season|month|rest|days/i, CalendarDays], [/altitude|height|peak|town/i, Mountain], [/from|route|drive|distance| to /i, Route], [/region|village|start/i, MapPin],
];
const SEASONS: Rules = [
  [/star|night|moon/i, Moon], [/winter|snow/i, Snowflake], [/spring|early summer/i, Flower2], [/autumn|fall/i, Leaf], [/summer/i, Sun],
];
const THINGS: Rules = [
  [/food/i, Utensils], [/night sky|observatory/i, Moon], [/wildlife|bird/i, Binoculars], [/monaster|palace|zangla|sani|buddha|old |hazratbal|baba|hemis|thiksey|sumur|shankar/i, Landmark], [/snow|gondola|glacier/i, Snowflake],
  [/pass|pensi|chang la|khardung|zoji|nun|high lakes|alpather/i, Mountain], [/shikara|lake|river|shore|panamik|chumathang/i, Waves], [/tulip|garden/i, Flower2], [/sun|light/i, Camera], [/walk|trek|climb/i, Footprints],
];

export default async function DestinationPage({ params }: PageProps<"/destinations/[slug]">) {
  const { slug } = await params;
  const [d, all] = await Promise.all([getDestination(slug), getDestinations()]);
  if (!d) return notFoundOrRedirect(`/destinations/${slug}`);
  const image = resolveImage(d.image, `destinations/${slug}`);
  const photos = resolveGallery(asImages(d.gallery));
  const region = REGIONS[d.region];
  const facts = asPairs(d.facts).slice(0, 4);
  const things = asPairs(d.experiences);
  const seasons = splitTopics(d.bestTime);
  const topics = splitTopics(d.travelInfo);
  const isStay = (t: string) => /^(where to stay|staying over|food)$/i.test(t);
  const stay = topics.filter((t) => isStay(t.title));
  const advice = topics.filter((t) => !isStay(t.title));
  // The day plan comes from a tour of this place, preferably one that carries its name.
  const planned = d.packages.filter((p) => asPairs(p.itinerary).length > 0);
  const tour = planned.find((p) => p.name.includes(d.name)) ?? planned[0];
  const days = asPairs(tour?.itinerary);
  const others = all.filter((x) => x.id !== d.id).sort((a, b) => Number(b.region === d.region) - Number(a.region === d.region)).slice(0, 6);
  const crumbs = [{ name: "Home", path: "/" }, { name: "Destinations", path: "/destinations" }, { name: d.name, path: `/destinations/${slug}` }];
  const icon = { size: 19, "aria-hidden": true } as const;
  const tabs = [
    { id: "packages", label: "Packages", icon: <Backpack {...icon} />, on: d.packages.length > 0 },
    { id: "overview", label: "Overview", icon: <FileText {...icon} />, on: true },
    { id: "things", label: "Things to do", icon: <Compass {...icon} />, on: things.length > 0 },
    { id: "plan", label: "Day plan", icon: <Route {...icon} />, on: days.length > 0 },
    { id: "season", label: "Best time", icon: <Sun {...icon} />, on: seasons.length > 0 },
    { id: "travel", label: "Travel guide", icon: <MapPin {...icon} />, on: topics.length > 0 },
    { id: "photos", label: "Photos", icon: <Images {...icon} />, on: photos.length > 0 },
    { id: "faq", label: "FAQ", icon: <CircleHelp {...icon} />, on: d.faqs.length > 0 },
  ].flatMap(({ on, ...t }) => (on ? [t] : []));

  return (
    <div className="bg-mist">
      <JsonLd data={{ "@context": "https://schema.org", "@type": "TouristDestination", name: d.name, description: d.shortDescription, url: absoluteUrl(`/destinations/${slug}`), containedInPlace: { "@type": "AdministrativeArea", name: `${region}, India` }, ...(image ? { image: absoluteUrl(image) } : {}) }} />
      <JsonLd data={breadcrumbLd(crumbs)} />
      <section className="on-dark relative isolate overflow-hidden bg-night text-white">
        <SmartImage src={d.image} slot={`destinations/${slug}`} alt={image ? d.imageAlt || d.name : ""} sizes="100vw" className="absolute inset-0 -z-10" imageClassName="object-[50%_40%]" dark priority={!!image} />
        <div className="absolute inset-0 -z-10 bg-linear-to-r from-night/90 via-night/55 to-transparent to-75% max-lg:to-night/45" />
        <div className="wrap flex flex-col pt-6 pb-10 lg:min-h-[27rem]">
          <nav aria-label="Breadcrumb" className="text-sm text-white/90">
            <ol className="flex flex-wrap gap-x-2 gap-y-1">{crumbs.map((c, i) => <li key={c.path} className="flex gap-2">{i > 0 && <span aria-hidden="true">/</span>}{i < crumbs.length - 1 ? <Link href={c.path} className="hover:text-white hover:underline">{c.name}</Link> : <span aria-current="page" className="text-white">{c.name}</span>}</li>)}</ol>
          </nav>
          <div className="my-auto max-w-xl pt-8">
            <p className="flex w-fit items-center gap-2 rounded-full bg-accent px-4 py-1.5 text-sm font-semibold text-navy"><MapPin size={15} aria-hidden="true" />{region}</p>
            <h1 className="mt-4 text-[2.75rem] leading-[1.04] font-extrabold text-balance text-white sm:text-6xl">{d.name}</h1>
            {d.tagline && <p className="mt-3 font-script text-2xl leading-snug text-accent">{d.tagline}</p>}
            <p className="mt-3 max-w-[48ch] text-lg leading-relaxed text-white/90">{d.shortDescription}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <ButtonLink href="#enquire" className="min-h-12 px-7">Plan your visit</ButtonLink>
              {d.packages.length > 0 && <ButtonLink href="#packages" variant="outlineLight" className="min-h-12 px-7">See packages</ButtonLink>}
            </div>
          </div>
        </div>
        {facts.length > 0 && (
          <div className="border-t border-white/15 bg-night/85">
            <dl className="wrap grid grid-cols-2 gap-x-5 gap-y-5 py-5 lg:grid-cols-4">
              {facts.map((f) => {
                const Icon = pick(FACTS, f.title, Sparkles);
                return <div key={f.title} className="flex gap-3"><Icon size={24} strokeWidth={1.7} aria-hidden="true" className="mt-0.5 shrink-0 text-accent" /><div className="min-w-0"><dt className="text-sm text-white/75">{f.title}</dt><dd className="mt-0.5 leading-snug font-semibold">{f.text}</dd></div></div>;
              })}
            </dl>
          </div>
        )}
      </section>

      <div className="wrap grid gap-6 py-6 pb-12 lg:grid-cols-[minmax(0,1fr)_23rem] lg:gap-7">
        <div className="min-w-0 space-y-6">
          <SectionTabs tabs={tabs} className="" />

          {d.packages.length > 0 && (
            <Block id="packages" title={d.name} end={d.packages.length > 1 ? "tour packages" : "tour package"}>
              <div className="grid gap-5">{d.packages.map((p) => <PackageCard key={p.id} p={p} wide />)}</div>
            </Block>
          )}

          <Block id="overview" title="About" end={d.name}>
            <Markdown text={d.overview || `Roads, weather and access in ${region} change through the year. Tell us when you hope to travel, and we will advise on timing, routes and what to prepare for ${d.name}.`} className="text-lg" />
            <Highlights items={asStrings(d.highlights)} />
          </Block>

          {things.length > 0 && (
            <Block id="things" title="Things to do in" end={d.name}>
              <dl className="grid gap-4 sm:grid-cols-2">
                {things.map((e) => {
                  const Icon = pick(THINGS, e.title, MapPin);
                  return <div key={e.title} className="rounded-card bg-mist p-5 sm:last:odd:col-span-2"><dt className="flex items-center gap-3 font-display text-lg leading-snug font-bold text-navy"><span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-full bg-navy text-accent"><Icon size={20} /></span>{e.title}</dt><dd className="mt-3 leading-relaxed text-soft">{e.text}</dd></div>;
                })}
              </dl>
            </Block>
          )}

          {tour && (
            <Block id="plan" title={`${days.length}-day plan for`} end={d.name} note="A suggested plan. We change the days, stops and pace to suit you, the season and the roads.">
              <ol className="grid gap-x-8 md:grid-flow-col md:grid-cols-2 md:grid-rows-[repeat(var(--rows),auto)]" style={{ "--rows": Math.ceil(days.length / 2) } as React.CSSProperties}>
                {days.map((day, i) => {
                  const { night } = splitDay(day.text);
                  return (
                    <li key={i} className="flex gap-4 border-b border-line py-3.5">
                      <span className="w-14 shrink-0 font-display font-bold text-azure">Day {i + 1}</span>
                      <div className="min-w-0"><p className="leading-snug font-semibold text-navy">{day.title}</p>{night && <p className="mt-1 flex items-center gap-1.5 text-sm text-soft"><Moon size={14} aria-hidden="true" className="shrink-0 text-azure" />{night}</p>}</div>
                    </li>
                  );
                })}
              </ol>
              <ButtonLink href={`/packages/${tour.slug}`} variant="secondary" className="mt-6 min-h-12">See the full itinerary<ArrowRight size={18} aria-hidden="true" /></ButtonLink>
            </Block>
          )}

          {seasons.length > 0 && (
            <Block id="season" title="Best time" end="to visit">
              <ul className={`grid gap-4 sm:grid-cols-2 ${seasons.length % 2 ? "xl:grid-cols-3" : ""}`}>
                {seasons.map((s) => {
                  const Icon = pick(SEASONS, s.title, CalendarDays);
                  return <li key={s.title || s.text} className="rounded-card bg-[#eaf3fc] p-5"><Icon size={28} strokeWidth={1.6} aria-hidden="true" className="text-azure" />{s.title && <h3 className="mt-3 text-lg">{s.title}</h3>}<Markdown text={s.text} className="mt-1.5 text-[0.9375rem]" /></li>;
                })}
              </ul>
            </Block>
          )}

          {topics.length > 0 && (
            <Block id="travel" title="Travel" end="guide" note="Roads, weather and local rules change through the year. Ask us for the latest before you go.">
              {stay.length > 0 && (
                <div className={`mb-6 grid gap-4 ${stay.length > 1 ? "sm:grid-cols-2" : ""}`}>
                  {stay.map((t) => { const Icon = /food/i.test(t.title) ? Utensils : BedDouble; return <div key={t.title} className="rounded-card bg-cream p-5"><h3 className="flex items-center gap-2.5 text-lg"><Icon size={22} aria-hidden="true" className="shrink-0 text-accent-deep" />{t.title}</h3><Markdown text={t.text} className="mt-2" /></div>; })}
                </div>
              )}
              <dl className="divide-y divide-line">{advice.map((t) => <div key={t.title || t.text} className="grid gap-1 py-4 first:pt-0 last:pb-0 sm:grid-cols-[10rem_1fr] sm:gap-6"><dt className="font-display font-bold text-navy">{t.title}</dt><dd><Markdown text={t.text} /></dd></div>)}</dl>
            </Block>
          )}

          {photos.length > 0 && <Block id="photos" title="Photos of" end={d.name}><GalleryGrid photos={photos} /></Block>}
          {d.faqs.length > 0 && <Block id="faq" title="Questions about" end={d.name}><JsonLd data={faqLd(d.faqs)} /><FaqList faqs={d.faqs} /></Block>}
        </div>

        <aside id="enquire" className="min-w-0 scroll-mt-20">
          <EnquiryCard source={`Destination: ${d.name}`} destination={d.name} message={`Hello, I would like to plan a trip to ${d.name}.`}>
            <h2 className="text-xl text-white">Visit {d.name} with us</h2>
            <p className="mt-1 leading-snug text-white/85">Tell us your dates. We plan the days around you and send you a price.</p>
          </EnquiryCard>
        </aside>
      </div>

      <div className="bg-white">
        {d.treks.length > 0 && <section className="section wrap"><Heading start="Treks from" end={d.name} /><div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{d.treks.map((t) => <TrekCard key={t.id} t={t} />)}</div></section>}
        {d.activities.length > 0 && <section className="section wrap"><Heading start="Add an" end="activity" /><div className="grid gap-x-5 gap-y-9 sm:grid-cols-2 lg:grid-cols-4">{d.activities.map((a) => <ActivityCard key={a.id} a={a} ratio="aspect-[4/3]" />)}</div></section>}
        {others.length > 0 && (
          <section className="section wrap">
            <Heading start="Where to" end="go next" />
            <Carousel label="More destinations">{others.map((x) => <DestinationCard key={x.id} d={x} className="min-h-80" sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw" />)}</Carousel>
          </section>
        )}
      </div>
    </div>
  );
}
