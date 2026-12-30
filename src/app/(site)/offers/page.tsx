import type { Metadata } from "next";
import { OfferCard } from "@/components/site/offer-card";
import { PageHero } from "@/components/site/page-hero";
import { EmptyState, EnquiryCta } from "@/components/site/sections";
import { getOffers, getPage } from "@/lib/queries";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const p = await getPage("offers");
  return buildMetadata({ path: "/offers", title: p.heading, description: p.intro });
}

export default async function OffersPage() {
  const [p, offers] = await Promise.all([getPage("offers"), getOffers()]);
  return (
    <>
      <PageHero title={p.heading} intro={p.intro} image={p.image} alt={p.imageAlt ?? undefined} crumbs={[{ name: "Special Offers", path: "/offers" }]} slot="hero/offers" />
      <section className="section wrap">
        {offers.length ? <div className="grid gap-6 lg:grid-cols-2">{offers.map((o) => <OfferCard key={o.id} o={o} level="h2" />)}</div>
          : <EmptyState title="No offers at the moment" text="Tell us your dates and group size, and we will suggest a trip that suits your budget." action={{ href: "/contact", label: "Ask for a quote" }} />}
      </section>
      {offers.length > 0 && <EnquiryCta />}
    </>
  );
}
