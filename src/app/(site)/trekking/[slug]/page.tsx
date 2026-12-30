import type { Metadata } from "next";
import Link from "next/link";
import { EnquiryPanel } from "@/components/site/enquiry-panel";
import { GalleryGrid } from "@/components/site/gallery-grid";
import { PageHero } from "@/components/site/page-hero";
import { Itinerary, ListPart, Part, TextPart } from "@/components/site/sections";
import { buttonClass } from "@/components/ui/button";
import { asImages, asPairs, asStrings } from "@/lib/content";
import { resolveGallery, resolveImage } from "@/lib/images";
import { getTrek, getTreks, notFoundOrRedirect } from "@/lib/queries";
import { buildMetadata } from "@/lib/seo";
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
  const photos = resolveGallery(asImages(t.gallery));
  const place = t.destination?.status === "PUBLISHED" ? t.destination : null;
  const facts = [["Location", t.location], ["Difficulty", t.difficulty && DIFFICULTIES[t.difficulty]], ["Duration", t.duration], ["Distance", t.distance], ["Best season", t.bestSeason]].filter(([, v]) => v);
  return (
    <>
      <PageHero title={t.name} intro={t.shortDescription} image={t.image} alt={t.imageAlt ?? undefined} slot={`trekking/${slug}`} tall crumbs={[{ name: "Trekking", path: "/trekking" }, { name: t.name, path: `/trekking/${slug}` }]} />
      <div className="wrap grid gap-12 py-10 md:py-14 lg:grid-cols-[1fr_20rem] lg:gap-16">
        <div className="min-w-0">
          <TextPart title="Overview" text={t.overview} />
          <ListPart title="Highlights" items={asStrings(t.highlights)} />
          <Itinerary days={asPairs(t.itinerary)} />
          {photos.length > 0 && <Part title="Photos"><GalleryGrid photos={photos} /></Part>}
        </div>
        <aside className="max-lg:order-first">
          <div className="rounded-card bg-mist p-6 lg:sticky lg:top-28">
            <h2 className="text-xl">Trek details</h2>
            {facts.length > 0 && <dl className="mt-4 space-y-3">{facts.map(([k, v]) => <div key={k}><dt className="text-sm text-soft">{k}</dt><dd className="font-medium text-navy">{v}</dd></div>)}</dl>}
            {place && <p className="mt-4"><Link href={`/destinations/${place.slug}`} className="text-link">About {place.name}</Link></p>}
            <a href="#enquire" className={buttonClass("primary", "mt-5 w-full")}>Enquire Now</a>
          </div>
        </aside>
      </div>
      <EnquiryPanel title="Enquire about this trek" text="Tell us about your group, your dates and your walking experience." source={`Trek: ${t.name}`} defaults={{ serviceType: "Trekking and Hiking", destination: place?.name ?? "" }} />
    </>
  );
}
