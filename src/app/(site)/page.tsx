import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { DestinationPanel, TrekCard } from "@/components/site/cards";
import { BlossomBand } from "@/components/site/blossom-band";
import { Carousel } from "@/components/site/carousel";
import { DestinationFinder } from "@/components/site/destination-finder";
import { EnquiryForm } from "@/components/site/enquiry-form";
import { ExperienceBanner } from "@/components/site/experience-banner";
import { GoogleReviews } from "@/components/site/google-reviews";
import { MobileHome } from "@/components/site/mobile-home";
import { MoreTours } from "@/components/site/more-tours";
import { OfferCard } from "@/components/site/offer-card";
import { PackageShowcase } from "@/components/site/package-showcase";
import { FaqList, SectionHead } from "@/components/site/sections";
import { ButtonLink } from "@/components/ui/button";
import { SmartImage } from "@/components/ui/smart-image";
import { canReceive } from "@/lib/delivery";
import { isWildlife } from "@/lib/content";
import { isLarge, resolveImage } from "@/lib/images";
import { getActivities, getDestinations, getGeneralFaqs, getOffers, getPackages, getPage, getPost, getSection, getSettings, getTestimonials, getTreks } from "@/lib/queries";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  return buildMetadata({ path: "/", title: s.defaultSeoTitle, description: s.defaultSeoDescription, exactTitle: true });
}

export default async function HomePage() {
  const [s, hero, destinations, packages, offers, reviews, faqs, experiences, activities, treks, blossom] = await Promise.all([
    getSettings(), getPage("home"), getDestinations(), getPackages(), getOffers(), getTestimonials(), getGeneralFaqs(6), getSection("home-experiences"), getActivities(), getTreks(), getPost("apricot-blossom-in-ladakh"),
  ]);
  const heroFile = resolveImage(hero.image, "hero/home");
  // A small photo fills only the right side, where it still looks sharp.
  const wide = await isLarge(heroFile);
  // Ladakh is the main business: it comes first and fills about four fifths of the page.
  const ladakhPlaces = destinations.filter((d) => d.region === "LADAKH");
  const kashmirPlaces = destinations.filter((d) => d.region === "KASHMIR");
  const places = [...ladakhPlaces, ...kashmirPlaces.slice(0, Math.max(1, Math.round(ladakhPlaces.length / 4)))];
  const inRegion = (region: "LADAKH" | "KASHMIR") => packages.filter((p) => p.destination?.region === region).sort((a, b) => Number(b.featured) - Number(a.featured)).slice(0, 12);
  const ladakh = inRegion("LADAKH").filter((p) => !isWildlife(p));
  const more = [...packages.filter(isWildlife), ...inRegion("KASHMIR")].slice(0, 4);
  const pick = ladakh[0] ?? packages[0];
  const reviewsUrl = s.googleReviewsUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${s.companyName}, ${s.address}`)}`;

  return (
    <>
      {/* Hero. The header is transparent on top of it. */}
      <section className="on-dark relative isolate -mt-[calc(4.5rem+1px)] overflow-hidden bg-night text-white max-md:bg-cream">
        <div className={`absolute inset-y-0 right-0 -z-10 w-full max-md:bottom-auto max-md:h-[33rem] ${wide ? "" : "lg:w-[66%]"}`}>
          <SmartImage src={hero.image} slot="hero/home" alt={heroFile ? hero.imageAlt || "Mountain landscape" : ""} sizes={wide ? "100vw" : "(min-width: 1024px) 66vw, 100vw"} className="absolute inset-0" imageClassName={wide ? "object-[62%_70%] lg:object-[50%_62%]" : "object-[60%_62%]"} dark priority />
          <div className="absolute inset-0 bg-linear-to-r from-night via-night/30 to-transparent to-60% max-lg:hidden" />
          <div className="absolute inset-0 bg-linear-to-b from-night/75 via-night/45 to-night/95 max-md:from-night/70 max-md:via-night/25 max-md:to-cream lg:from-night/45 lg:via-transparent lg:via-30% lg:to-night/70" />
        </div>
        <div className="wrap flex min-h-[32rem] flex-col justify-end pt-26 pb-9 max-md:min-h-0 max-md:pt-20 max-md:pb-7 lg:min-h-[max(36rem,min(80svh,40rem))]">
          <div className="my-auto">
            <p className="font-script text-3xl text-accent max-md:hidden sm:text-4xl">Explore. Wander. Belong.</p>
            <h1 className="mt-3 max-w-[18ch] text-[8.6vw] leading-[1.06] font-extrabold text-white uppercase max-md:mt-0 max-md:max-w-none max-md:text-[1.625rem] max-md:normal-case md:text-[3.25rem] lg:text-[3.75rem]">{hero.heading}</h1>
            {hero.intro && <p className="mt-5 max-w-[44ch] text-lg leading-relaxed text-white/85 max-md:hidden">{hero.intro}</p>}
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4 max-md:hidden">
              <ButtonLink href="/contact" className="min-h-13 px-7">Plan Your Journey <ArrowRight size={18} aria-hidden="true" /></ButtonLink>
            </div>
          </div>
          <MobileHome packages={packages} places={places} />
          <div className="mt-9 grid items-end gap-6 max-md:hidden lg:mt-6 xl:grid-cols-[1fr_20rem]">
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

      {/* Destinations. Phones have their own row inside the hero. */}
      <section className="overflow-x-clip bg-cream py-9 max-md:hidden md:py-10">
        <div className="wrap">
          <DestinationFinder items={places.map((d) => ({ name: d.name, card: <DestinationPanel d={d} tour={packages.find((p) => p.destination?.slug === d.slug && p.name.includes(d.name)) ?? packages.find((p) => p.destination?.slug === d.slug)} /> }))} />
        </div>
      </section>

      {/* Packages: Ladakh in full, wildlife and Kashmir in a compact row */}
      {ladakh.length > 0 && <PackageShowcase id="ladakh-packages" region="Ladakh" text="High valleys, monasteries and mountain lakes, planned from our office in Leh." items={ladakh} />}
      {experiences && <ExperienceBanner page={experiences} activities={activities.slice(0, 4)} />}
      {treks.length > 0 && (
        <section className="wrap pt-10 md:pt-12">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-x-8 gap-y-2">
            <h2 className="font-serif text-2xl font-semibold sm:text-3xl">Treks in <em className="text-azure">Ladakh</em></h2>
            <Link href="/trekking" className="group inline-flex min-h-11 items-center gap-2 font-medium text-azure hover:text-navy">View all {treks.length} treks <ArrowRight size={18} aria-hidden="true" className="transition-transform group-hover:translate-x-1" /></Link>
          </div>
          <Carousel label="Treks in Ladakh">{treks.slice(0, 6).map((t) => <TrekCard key={t.id} t={t} />)}</Carousel>
        </section>
      )}
      {more.length > 0 && <MoreTours items={more} />}
      {blossom && <BlossomBand post={blossom} />}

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
