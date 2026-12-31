import type { Metadata } from "next";
import Link from "next/link";
import { GalleryGrid } from "@/components/site/gallery-grid";
import { PageHero } from "@/components/site/page-hero";
import { EmptyState, EnquiryCta } from "@/components/site/sections";
import { exists, resolveGallery } from "@/lib/images";
import { getGallery, getPage } from "@/lib/queries";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const p = await getPage("gallery");
  return buildMetadata({ path: "/gallery", title: p.heading, description: p.intro });
}

export default async function GalleryPage({ searchParams }: PageProps<"/gallery">) {
  const { category } = await searchParams;
  const [p, all] = await Promise.all([getPage("gallery"), getGallery()]);
  const categories = [...new Set(all.flatMap((g) => (g.category ? [g.category] : [])))];
  const photos = resolveGallery(all.filter((g) => !category || g.category === category).map((g) => ({ src: g.image, alt: g.alt, title: g.title, video: g.video && exists(g.video) ? g.video : null })));
  const chip = (on: boolean) => `inline-flex min-h-11 items-center rounded-control border px-4 text-[0.9375rem] transition-colors ${on ? "border-navy bg-navy text-white" : "border-line hover:border-mountain"}`;
  return (
    <>
      <PageHero title={p.heading} intro={p.intro} image={p.image} alt={p.imageAlt ?? undefined} crumbs={[{ name: "Gallery", path: "/gallery" }]} slot="hero/gallery" />
      <section className="section wrap">
        {categories.length > 1 && (
          <nav aria-label="Filter photos" className="-mx-5 mb-7 flex gap-2.5 overflow-x-auto px-5 py-1 [scrollbar-width:none] sm:mx-0 sm:mb-9 sm:flex-wrap sm:px-0 [&::-webkit-scrollbar]:hidden [&>a]:shrink-0 [&>a]:whitespace-nowrap">
            <Link href="/gallery" scroll={false} className={chip(!category)}>All photos</Link>
            {categories.map((c) => <Link key={c} href={`/gallery?category=${encodeURIComponent(c)}`} scroll={false} className={chip(category === c)}>{c}</Link>)}
          </nav>
        )}
        {photos.length ? <GalleryGrid key={String(category)} photos={photos} /> : <EmptyState title="Our photographs are being prepared" text="We are choosing images from our own journeys. In the meantime, read about the places we visit." action={{ href: "/destinations", label: "Explore destinations" }} />}
      </section>
      <EnquiryCta />
    </>
  );
}
