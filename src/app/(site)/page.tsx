import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Fragment } from "react";
import { DestinationPanel } from "@/components/site/cards";
import { DestinationFinder } from "@/components/site/destination-finder";
import { EnquiryForm } from "@/components/site/enquiry-form";
import { ExperienceBanner } from "@/components/site/experience-banner";
import { GoogleReviews } from "@/components/site/google-reviews";
import { OfferCard } from "@/components/site/offer-card";
import { PackageShowcase } from "@/components/site/package-showcase";
import { FaqList, SectionHead } from "@/components/site/sections";
import { ButtonLink } from "@/components/ui/button";
import { SmartImage } from "@/components/ui/smart-image";
import { canReceive } from "@/lib/delivery";
import { isLarge, resolveImage } from "@/lib/images";
import { getActivities, getDestinations, getGeneralFaqs, getOffers, getPackages, getPage, getSection, getSettings, getTestimonials } from "@/lib/queries";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  return buildMetadata({ path: "/", title: s.defaultSeoTitle, description: s.defaultSeoDescription, exactTitle: true });
}

export default async function HomePage() {
  const [s, hero, destinations, packages, offers, reviews, faqs, experiences, activities] = await Promise.all([
    getSettings(), getPage("home"), getDestinations(), getPackages(), getOffers(), getTestimonials(), getGeneralFaqs(6), getSection("home-experiences"), getActivities(),
  ]);
  const heroFile = resolveImage(hero.image, "hero/home");
  // A small photo fills only the right side, where it still looks sharp.
  const wide = await isLarge(heroFile);
  const hasPhoto = (d: (typeof destinations)[number]) => !!resolveImage(d.image, `destinations/${d.slug}`);
  const places = [...destinations].sort((a, b) => Number(hasPhoto(b)) - Number(hasPhoto(a)));
  const inRegion = (region: "LADAKH" | "KASHMIR") => packages.filter((p) => p.destination?.region === region).sort((a, b) => Number(b.featured) - Number(a.featured)).slice(0, 12);
  const regions = [
    { id: "kashmir-packages", region: "Kashmir", text: "Lakes, gardens, forests and snow, from Srinagar to Sonamarg.", items: inRegion("KASHMIR"), photo: "/images/gallery/kashmir-sonamarg-winter.jpg" },
    { id: "ladakh-packages", region: "Ladakh", text: "High valleys, monasteries and mountain lakes, planned from our office in Leh.", items: inRegion("LADAKH"), photo: undefined },
  ].filter((r) => r.items.length);
  const pick = packages.find((p) => p.featured && p.image) ?? packages[0];
  const reviewsUrl = s.googleReviewsUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${s.companyName}, ${s.address}`)}`;

  return (
    <>
      {/* Hero. The header is transparent on top of it. */}
      <section className="on-dark relative isolate -mt-[calc(4.5rem+1px)] overflow-hidden bg-night text-white">
        <div className={`absolute inset-y-0 right-0 -z-10 w-full ${wide ? "" : "lg:w-[66%]"}`}>
          <SmartImage src={hero.image} slot="hero/home" alt={heroFile ? hero.imageAlt || "Mountain landscape" : ""} sizes={wide ? "100vw" : "(min-width: 1024px) 66vw, 100vw"} className="absolute inset-0" imageClassName={wide ? "object-[84%_100%] lg:object-[50%_100%]" : "object-[60%_62%]"} dark priority />
          <div className="absolute inset-0 bg-linear-to-r from-night via-night/30 to-transparent to-60% max-lg:hidden" />
          <div className="absolute inset-0 bg-linear-to-b from-night/75 via-night/55 to-night/95 lg:from-night/45 lg:via-transparent lg:via-30% lg:to-night/70" />
        </div>
        <div className="wrap flex min-h-[32rem] flex-col justify-end pt-26 pb-9 lg:min-h-[max(36rem,min(80svh,40rem))]">
          <div className="my-auto">
            <p className="font-script text-3xl text-accent sm:text-4xl">Explore. Wander. Belong.</p>
            <h1 className="mt-3 max-w-[18ch] text-[8.6vw] leading-[1.06] font-extrabold text-white uppercase sm:text-[3.25rem] lg:text-[3.75rem]">{hero.heading}</h1>
            {hero.intro && <p className="mt-5 max-w-[44ch] text-lg leading-relaxed text-white/85">{hero.intro}</p>}
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
              <ButtonLink href="/contact" className="min-h-13 px-7">Plan Your Journey <ArrowRight size={18} aria-hidden="true" /></ButtonLink>
            </div>
          </div>
          <div className="mt-9 grid items-end gap-6 lg:mt-6 xl:grid-cols-[1fr_20rem]">
            <EnquiryForm bar online={canReceive()} idPrefix="hero-" destinations={destinations.map((d) => d.name)} whatsapp={s.whatsappNumber} source="Homepage quick form" />
            {pick && (
              <Link href={`/packages/${pick.slug}`} className="group flex items-center max-xl:hidden gap-4 rounded-card bg-white p-2.5 text-navy shadow-menu">
                <SmartImage src={pick.image} slot={`packages/${pick.slug}`} alt="" sizes="112px" className="h-24 w-28 shrink-0 rounded-control" />
                <span className="min-w-0 flex-1"><span className="block leading-snug font-semibold">{pick.name}</span><span className="mt-1 block text-sm text-soft">{pick.showPrice && pick.price ? pick.price : pick.duration || "Planned around your dates"}</span></span>
                <span className="mr-1 grid size-9 shrink-0 place-items-center rounded-full bg-accent"><ArrowRight size={17} aria-hidden="true" /></span>
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Destinations */}
      <section className="bg-cream py-11 md:py-14">
        <div className="wrap">
          <DestinationFinder items={places.map((d) => ({ name: d.name, region: d.region, card: <DestinationPanel d={d} /> }))} />
        </div>
      </section>

      {/* Packages by region */}
      {regions.map((r) => (
        <Fragment key={r.id}>
        <PackageShowcase id={r.id} region={r.region} text={r.text} items={r.items} photo={r.photo} />
        {r.id === "kashmir-packages" && experiences && <ExperienceBanner page={experiences} activities={activities.slice(0, 4)} />}
        </Fragment>
      ))}

      {/* Shown only while an offer is running */}
      {offers.length > 0 && (
        <section className="section wrap">
          <SectionHead title="Special offers" action={{ href: "/offers", label: "View all offers" }} />
          <div className="grid gap-6 lg:grid-cols-2">{offers.slice(0, 2).map((o) => <OfferCard key={o.id} o={o} />)}</div>
        </section>
      )}

      <GoogleReviews reviews={reviews} url={reviewsUrl} />

      {faqs.length > 0 && (
        <section className="section wrap grid gap-10 lg:grid-cols-[0.72fr_1.28fr] lg:gap-20">
          <div><h2 className="h-section">Questions before you go</h2><p className="lede mt-4">Something else on your mind? <Link href="/contact" className="text-link">Ask us directly</Link>, or <Link href="/faq" className="text-link">read all questions</Link>.</p></div>
          <FaqList faqs={faqs} />
        </section>
      )}
    </>
  );
}
