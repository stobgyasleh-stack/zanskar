import type { Metadata } from "next";
import Link from "next/link";
import { PackageCard } from "@/components/site/cards";
import { PageHero } from "@/components/site/page-hero";
import { PackageGrid } from "@/components/site/saved-packages";
import { EmptyState, EnquiryCta } from "@/components/site/sections";
import { getPackages, getPage } from "@/lib/queries";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const p = await getPage("packages");
  return buildMetadata({ path: "/packages", title: p.heading, description: p.intro });
}

export default async function PackagesPage({ searchParams }: PageProps<"/packages">) {
  const { destination } = await searchParams;
  const selected = typeof destination === "string" ? destination : undefined;
  const [p, all] = await Promise.all([getPage("packages"), getPackages()]);
  const options = [...new Map(all.flatMap((x) => (x.destination?.status === "PUBLISHED" ? [[x.destination.slug, x.destination.name] as const] : []))).entries()];
  const shown = selected ? all.filter((x) => x.destination?.slug === selected) : all;
  const chip = (on: boolean) => `inline-flex min-h-11 items-center rounded-control border px-4 text-[0.9375rem] transition-colors ${on ? "border-navy bg-navy text-white" : "border-line text-charcoal hover:border-mountain"}`;
  return (
    <>
      <PageHero title={p.heading} intro={p.intro} image={p.image} alt={p.imageAlt ?? undefined} crumbs={[{ name: "Tour Packages", path: "/packages" }]} slot="hero/packages" />
      <section className="section wrap">
        <h2 className="sr-only">Packages</h2>
        {options.length > 1 && (
          <nav aria-label="Filter by destination" className="-mx-5 mb-7 flex gap-2.5 overflow-x-auto px-5 py-1 [scrollbar-width:none] sm:mx-0 sm:mb-9 sm:flex-wrap sm:px-0 [&::-webkit-scrollbar]:hidden [&>a]:shrink-0 [&>a]:whitespace-nowrap">
            <Link href="/packages" scroll={false} aria-current={!selected ? "true" : undefined} className={chip(!selected)}>All destinations</Link>
            {options.map(([slug, name]) => <Link key={slug} href={`/packages?destination=${slug}`} scroll={false} aria-current={selected === slug ? "true" : undefined} className={chip(selected === slug)}>{name}</Link>)}
          </nav>
        )}
        {shown.length > 0 ? (
          <PackageGrid items={shown.map((x) => ({ slug: x.slug, card: <PackageCard p={x} /> }))} />
        ) : all.length > 0 ? (
          <EmptyState title="No packages for this destination yet" text="We can still plan a journey there. Tell us your dates and what you would like to see." action={{ href: "/contact", label: "Plan a custom trip" }} />
        ) : (
          <EmptyState title="Every journey is planned around you" text="We plan customized tours across Ladakh, Zanskar and Kashmir. Tell us your dates, the places you have in mind and how you like to travel, and we will suggest an itinerary." action={{ href: "/contact", label: "Request an itinerary" }} />
        )}
      </section>
      {all.length > 0 && <EnquiryCta />}
    </>
  );
}
