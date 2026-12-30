import type { Metadata } from "next";
import { Carousel } from "@/components/site/carousel";
import { PackageCard } from "@/components/site/cards";
import { EnquiryPanel } from "@/components/site/enquiry-panel";
import { GalleryGrid } from "@/components/site/gallery-grid";
import { PageHero } from "@/components/site/page-hero";
import { FaqList, Itinerary, ListPart, Part, SectionHead, TextPart } from "@/components/site/sections";
import { buttonClass } from "@/components/ui/button";
import { JsonLd } from "@/components/ui/json-ld";
import { asImages, asPairs, asStrings } from "@/lib/content";
import { resolveGallery, resolveImage } from "@/lib/images";
import { getPackage, getPackages, getRelatedPackages, notFoundOrRedirect } from "@/lib/queries";
import { buildMetadata, faqLd } from "@/lib/seo";

export const generateStaticParams = async () => (await getPackages()).map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: PageProps<"/packages/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = await getPackage(slug);
  if (!p) return notFoundOrRedirect(`/packages/${slug}`);
  return buildMetadata({ path: `/packages/${slug}`, title: p.seoTitle || p.name, exactTitle: !!p.seoTitle, description: p.seoDescription || p.shortDescription, canonical: p.canonicalUrl, image: resolveImage(p.image, `packages/${slug}`) });
}

export default async function PackagePage({ params }: PageProps<"/packages/[slug]">) {
  const { slug } = await params;
  const p = await getPackage(slug);
  if (!p) return notFoundOrRedirect(`/packages/${slug}`);
  const related = await getRelatedPackages(p.id, p.destinationId);
  const photos = resolveGallery(asImages(p.gallery));
  const place = p.destination?.status === "PUBLISHED" ? p.destination.name : null;
  const facts = [["Destination", place], ["Duration", p.duration], ["Price", p.showPrice ? p.price : null], ["Before discount", p.showPrice && p.price ? p.oldPrice : null]].filter(([, v]) => v);
  return (
    <>
      <PageHero title={p.name} intro={p.shortDescription} image={p.image} alt={p.imageAlt ?? undefined} slot={`packages/${slug}`} tall crumbs={[{ name: "Tour Packages", path: "/packages" }, { name: p.name, path: `/packages/${slug}` }]} />
      <div className="wrap grid gap-12 py-10 md:py-14 lg:grid-cols-[1fr_20rem] lg:gap-16">
        <div className="min-w-0">
          {photos.length > 0 && <Part title="Photos"><GalleryGrid photos={photos} /></Part>}
          <TextPart title="Overview" text={p.overview} />
          <ListPart title="Tour highlights" items={asStrings(p.highlights)} />
          <Itinerary days={asPairs(p.itinerary)} />
          <ListPart title="Inclusions" items={asStrings(p.inclusions)} />
          <ListPart title="Exclusions" items={asStrings(p.exclusions)} excluded />
          <TextPart title="Travel information" text={p.travelInfo} />
          {p.faqs.length > 0 && <Part title="Frequently asked questions"><JsonLd data={faqLd(p.faqs)} /><FaqList faqs={p.faqs} /></Part>}
        </div>
        <aside className="max-lg:order-first">
          <div className="rounded-card bg-mist p-6 lg:sticky lg:top-28">
            <h2 className="text-xl">Plan this journey</h2>
            {facts.length > 0 && <dl className="mt-4 space-y-3">{facts.map(([k, v]) => <div key={k}><dt className="text-sm text-soft">{k}</dt><dd className="font-medium text-navy">{v}</dd></div>)}</dl>}
            <p className="mt-4 leading-relaxed text-soft">Take it as it is, or ask us to change the route, pace or dates.</p>
            <a href="#enquire" className={buttonClass("primary", "mt-5 w-full")}>Request Booking</a>
          </div>
        </aside>
      </div>
      <EnquiryPanel booking title="Request a booking" text="Choose your start date and group size. We will check availability and reply to confirm the details. Nothing is charged on this website." source={`Package: ${p.name}`} defaults={{ destination: place ?? "" }} />
      {related.length > 0 && <section className="section wrap"><SectionHead title="Related packages" /><Carousel label="Related packages">{related.map((x) => <PackageCard key={x.id} p={x} />)}</Carousel></section>}
    </>
  );
}
