import type { Metadata } from "next";
import { DestinationCard } from "@/components/site/cards";
import { PageHero } from "@/components/site/page-hero";
import { EmptyState, EnquiryCta } from "@/components/site/sections";
import { getDestinations, getPage } from "@/lib/queries";
import { buildMetadata } from "@/lib/seo";
import { REGIONS, type RegionKey } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  const p = await getPage("destinations");
  return buildMetadata({ path: "/destinations", title: p.heading, description: p.intro });
}

export default async function DestinationsPage() {
  const [p, items] = await Promise.all([getPage("destinations"), getDestinations()]);
  return (
    <>
      <PageHero title={p.heading} intro={p.intro} image={p.image} alt={p.imageAlt ?? undefined} crumbs={[{ name: "Destinations", path: "/destinations" }]} slot="hero/destinations" />
      <section className="section wrap">
        {items.length ? (
          <div className="space-y-16 md:space-y-20">
            {(Object.keys(REGIONS) as RegionKey[]).map((region) => {
              const group = items.filter((d) => d.region === region);
              return group.length > 0 && (
                <div key={region} id={region.toLowerCase()}>
                  <h2 className="h-section mb-8">{REGIONS[region]}</h2>
                  <div className="grid gap-4 md:gap-5 lg:grid-cols-6">
                    {group.map((d, i) => <DestinationCard key={d.id} d={d} className={i < 1 && group.length % 3 === 1 ? "min-h-96 lg:col-span-6 lg:min-h-[30rem]" : "min-h-80 lg:col-span-2 lg:min-h-[24rem]"} sizes={i < 1 && group.length % 3 === 1 ? "(min-width: 1240px) 1176px, 100vw" : "(min-width: 1024px) 390px, 100vw"} />)}
                  </div>
                </div>
              );
            })}
          </div>
        ) : <EmptyState title="Destination guides are on their way" text="Tell us where you would like to go and we will help you plan." action={{ href: "/contact", label: "Plan your trip" }} />}
      </section>
      <EnquiryCta />
    </>
  );
}
