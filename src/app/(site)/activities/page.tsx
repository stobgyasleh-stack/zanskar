import type { Metadata } from "next";
import { ActivityCard } from "@/components/site/cards";
import { PageHero } from "@/components/site/page-hero";
import { EmptyState, EnquiryCta } from "@/components/site/sections";
import { getActivities, getPage } from "@/lib/queries";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const p = await getPage("activities");
  return buildMetadata({ path: "/activities", title: p.heading, description: p.intro });
}

export default async function ActivitiesPage() {
  const [p, items] = await Promise.all([getPage("activities"), getActivities()]);
  return (
    <>
      <PageHero title={p.heading} intro={p.intro} image={p.image} alt={p.imageAlt ?? undefined} crumbs={[{ name: "Activities", path: "/activities" }]} slot="hero/activities" />
      <section className="section wrap">
        {items.length ? <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">{items.map((a) => <ActivityCard key={a.id} a={a} level="h2" ratio="aspect-[4/3]" />)}</div>
          : <EmptyState title="Tell us what you enjoy" text="We plan sightseeing, culture, photography and walking trips around your interests." action={{ href: "/contact", label: "Plan your trip" }} />}
      </section>
      <EnquiryCta />
    </>
  );
}
