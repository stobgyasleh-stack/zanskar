import type { Metadata } from "next";
import { Phone } from "lucide-react";
import { ActivityCard, DestinationCard, PackageCard, TrekCard } from "@/components/site/cards";
import { EnquiryPanel } from "@/components/site/enquiry-panel";
import { GalleryGrid } from "@/components/site/gallery-grid";
import { Carousel } from "@/components/site/carousel";
import { BestTime, DestinationHero, Experiences, Heading, Highlights, TravelInfo } from "@/components/site/destination-sections";
import { FaqList } from "@/components/site/sections";
import { buttonClass } from "@/components/ui/button";
import { JsonLd } from "@/components/ui/json-ld";
import { Markdown } from "@/components/ui/markdown";
import { asImages, asPairs, asStrings } from "@/lib/content";
import { resolveGallery, resolveImage } from "@/lib/images";
import { getDestination, getDestinations, getPackages, getSettings, notFoundOrRedirect } from "@/lib/queries";
import { buildMetadata, faqLd } from "@/lib/seo";
import { absoluteUrl, REGIONS, telHref } from "@/lib/site";

export const generateStaticParams = async () => (await getDestinations()).map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: PageProps<"/destinations/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const d = await getDestination(slug);
  if (!d) return notFoundOrRedirect(`/destinations/${slug}`);
  return buildMetadata({ path: `/destinations/${slug}`, title: d.seoTitle || `${d.name} Tours and Travel`, exactTitle: !!d.seoTitle, description: d.seoDescription || d.shortDescription, canonical: d.canonicalUrl, image: resolveImage(d.image, `destinations/${slug}`) });
}

export default async function DestinationPage({ params }: PageProps<"/destinations/[slug]">) {
  const { slug } = await params;
  const [d, all, settings, allPackages] = await Promise.all([getDestination(slug), getDestinations(), getSettings(), getPackages()]);
  if (!d) return notFoundOrRedirect(`/destinations/${slug}`);
  const image = resolveImage(d.image, `destinations/${slug}`);
  const extra = resolveGallery(asImages(d.gallery));
  // One extra photo sits beside the text. Two or more make a gallery together with the main photo.
  const photos = extra.length > 1 ? [...(image ? [{ src: image, alt: d.imageAlt || d.name }] : []), ...extra] : [];
  const region = REGIONS[d.region];
  // Packages for this place come first, then others in the region to fill the row.
  const nearby = allPackages.filter((p) => p.destination?.region === d.region && !d.packages.some((x) => x.id === p.id));
  const packages = [...d.packages, ...nearby].slice(0, 3);
  const hasPhoto = (x: { image: string | null; slug: string }) => !!resolveImage(x.image, `destinations/${x.slug}`);
  const others = all.filter((x) => x.id !== d.id).sort((a, b) => Number(b.region === d.region) - Number(a.region === d.region) || Number(hasPhoto(b)) - Number(hasPhoto(a))).slice(0, 3);
  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "TouristDestination", name: d.name, description: d.shortDescription, url: absoluteUrl(`/destinations/${slug}`), containedInPlace: { "@type": "AdministrativeArea", name: `${region}, India` }, ...(image ? { image: absoluteUrl(image) } : {}) }} />
      <DestinationHero name={d.name} slug={slug} region={d.region} tagline={d.tagline} text={d.shortDescription} image={d.image} imageAlt={d.imageAlt} facts={asPairs(d.facts)} hasPackages={packages.length > 0} />

      <section className="section wrap grid gap-10 lg:grid-cols-[1fr_21rem] lg:gap-16">
        <div className="min-w-0">
          <Heading start="About" end={d.name} />
          <Markdown text={d.overview || `Roads, weather and access in ${region} change through the year. Tell us when you hope to travel, and we will advise on timing, routes and what to prepare for ${d.name}.`} className="text-lg" />
          <Highlights items={asStrings(d.highlights)} />
        </div>
        <aside className="lg:self-start">
          <div className="on-dark rounded-panel bg-royal p-6 text-white sm:p-7">
            <h2 className="text-2xl text-white">Visit {d.name} with us</h2>
            <p className="mt-3 leading-relaxed text-white/85">On its own, or as one stop on a longer route through {region}. We plan the days around you.</p>
            <a href="#enquire" className={buttonClass("primary", "mt-5 min-h-12 w-full")}>Send an enquiry</a>
            {settings.phones.length > 0 && (
              <div className="mt-6 border-t border-white/20 pt-5">
                <p className="text-sm text-white/80">Or call our Leh office</p>
                {settings.phones.map((p) => <a key={p} href={telHref(p)} className="mt-1.5 flex w-fit items-center gap-2.5 py-1 font-semibold hover:text-accent"><Phone size={17} aria-hidden="true" className="text-accent" />{p}</a>)}
              </div>
            )}
          </div>
        </aside>
      </section>

      <Experiences name={d.name} items={asPairs(d.experiences)} photo={extra[0]} />
      <BestTime text={d.bestTime} />
      <TravelInfo text={d.travelInfo} name={d.name} />
      {photos.length > 0 && <section className="section wrap"><Heading start="Photos of" end={d.name} /><GalleryGrid photos={photos} /></section>}

      {packages.length > 0 && (
        <section id="packages" className="section bg-linear-to-b from-[#d7e8fa] to-[#f4f8fd]">
          <div className="wrap">
            <Heading start={d.packages.length === packages.length ? d.name : region} end="tour packages" text="A starting point. Dates, stops and pace can all be changed." />
            <Carousel label="Tour packages">{packages.map((p) => <PackageCard key={p.id} p={p} />)}</Carousel>
          </div>
        </section>
      )}
      {d.treks.length > 0 && <section className="section wrap"><Heading start="Treks from" end={d.name} /><div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{d.treks.map((t) => <TrekCard key={t.id} t={t} />)}</div></section>}
      {d.activities.length > 0 && <section className="section wrap"><Heading start="Add an" end="activity" /><div className="grid gap-x-5 gap-y-9 sm:grid-cols-2 lg:grid-cols-4">{d.activities.map((a) => <ActivityCard key={a.id} a={a} ratio="aspect-[4/3]" />)}</div></section>}

      {d.faqs.length > 0 && (
        <section className="section bg-cream">
          <JsonLd data={faqLd(d.faqs)} />
          <div className="wrap grid gap-4 lg:grid-cols-[0.7fr_1.3fr] lg:gap-16">
            <Heading start="Questions about" end={d.name} />
            <FaqList faqs={d.faqs} />
          </div>
        </section>
      )}
      <EnquiryPanel title={`Plan a journey to ${d.name}`} text="Share your dates and ideas. We will help you shape them into a route." source={`Destination: ${d.name}`} defaults={{ destination: d.name }} />
      {others.length > 0 && (
        <section className="section wrap">
          <Heading start="Where to" end="go next" />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{others.map((x) => <DestinationCard key={x.id} d={x} className="min-h-80" sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw" />)}</div>
        </section>
      )}
    </>
  );
}
