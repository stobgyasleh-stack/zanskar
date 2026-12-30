import type { Metadata } from "next";
import Link from "next/link";
import { EnquiryPanel } from "@/components/site/enquiry-panel";
import { GalleryGrid } from "@/components/site/gallery-grid";
import { PageHero } from "@/components/site/page-hero";
import { ListPart, Part, TextPart } from "@/components/site/sections";
import { buttonClass } from "@/components/ui/button";
import { asImages, asStrings } from "@/lib/content";
import { resolveGallery, resolveImage } from "@/lib/images";
import { getActivities, getActivity, notFoundOrRedirect } from "@/lib/queries";
import { buildMetadata } from "@/lib/seo";
import { ACTIVITY_CATEGORIES } from "@/lib/site";

export const generateStaticParams = async () => (await getActivities()).map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: PageProps<"/activities/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const a = await getActivity(slug);
  if (!a) return notFoundOrRedirect(`/activities/${slug}`);
  return buildMetadata({ path: `/activities/${slug}`, title: a.seoTitle || `${a.name} in Ladakh and Kashmir`, exactTitle: !!a.seoTitle, description: a.seoDescription || a.shortDescription, canonical: a.canonicalUrl, image: resolveImage(a.image, `activities/${slug}`) });
}

const SERVICE: Record<string, string> = { SIGHTSEEING: "Sightseeing Tour", CULTURAL: "Cultural Tour", PHOTOGRAPHY: "Photography Tour", HIKING: "Trekking and Hiking", TREKKING: "Trekking and Hiking", CAMPING: "Camping", CITY_TOUR: "City Tour", ADVENTURE: "Adventure Activity", WATER_SPORTS: "Water Sports", CUSTOMIZED: "Customized Tour" };

export default async function ActivityPage({ params }: PageProps<"/activities/[slug]">) {
  const { slug } = await params;
  const a = await getActivity(slug);
  if (!a) return notFoundOrRedirect(`/activities/${slug}`);
  const photos = resolveGallery(asImages(a.gallery));
  return (
    <>
      <PageHero title={a.name} intro={a.shortDescription} image={a.image} alt={a.imageAlt ?? undefined} slot={`activities/${slug}`} tall crumbs={[{ name: "Activities", path: "/activities" }, { name: a.name, path: `/activities/${slug}` }]} />
      <div className="wrap grid gap-12 py-10 md:py-14 lg:grid-cols-[1fr_19rem] lg:gap-16">
        <div className="min-w-0">
          <TextPart title="Overview" text={a.overview} />
          <ListPart title="Highlights" items={asStrings(a.highlights)} />
          {photos.length > 0 && <Part title="Photos"><GalleryGrid photos={photos} /></Part>}
          <TextPart title="Travel information" text={a.travelInfo} />
          {a.destinations.length > 0 && (
            <Part title="Where you can do this">
              <ul className="grid gap-x-8 sm:grid-cols-2">{a.destinations.map((d) => <li key={d.id} className="border-b border-line"><Link href={`/destinations/${d.slug}`} className="block py-3.5 font-medium text-navy hover:text-mountain hover:underline">{d.name}</Link></li>)}</ul>
            </Part>
          )}
        </div>
        <aside>
          <div className="rounded-card bg-mist p-6 lg:sticky lg:top-28">
            <h2 className="text-xl">{ACTIVITY_CATEGORIES[a.category]}</h2>
            <p className="mt-3 leading-relaxed text-soft">Plan a full journey around this, or add it to another trip.</p>
            <a href="#enquire" className={buttonClass("primary", "mt-5 w-full")}>Enquire Now</a>
            {["TREKKING", "HIKING"].includes(a.category) && <p className="mt-4 text-center"><Link href="/trekking" className="text-link">See trekking</Link></p>}
          </div>
        </aside>
      </div>
      <EnquiryPanel title={`Ask about ${a.name.toLowerCase()}`} text="Tell us what you have in mind and when you would like to travel." source={`Activity: ${a.name}`} defaults={{ serviceType: slug === "customized-trekking" ? "Customized Trekking" : (SERVICE[a.category] ?? "") }} />
    </>
  );
}
