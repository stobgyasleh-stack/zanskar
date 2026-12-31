import type { Metadata } from "next";
import { Emblem } from "@/components/site/logo";
import { PageHero } from "@/components/site/page-hero";
import { EnquiryCta } from "@/components/site/sections";
import { ButtonLink } from "@/components/ui/button";
import { Markdown } from "@/components/ui/markdown";
import { SmartImage } from "@/components/ui/smart-image";
import { getPage } from "@/lib/queries";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const p = await getPage("about");
  return buildMetadata({ path: "/about", title: p.heading, description: p.intro });
}

export default async function AboutPage() {
  const p = await getPage("about");
  return (
    <>
      <PageHero title={p.heading} intro={p.intro} crumbs={[{ name: "About Us", path: "/about" }]} slot="hero/about" />
      <section className="section wrap grid gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:gap-20">
        <div>
          <Emblem size={208} alt="Zanskar Thema Tour logo: a butter lamp inside a ring that reads Reg. Under UT Ladakh Tourism" className="mb-8" />
          {p.body && <Markdown text={p.body} />}
          <ButtonLink href="/destinations" variant="secondary" className="mt-9">Explore our destinations</ButtonLink>
        </div>
        <SmartImage src={p.image} slot="about/about" alt={p.imageAlt || p.heading} sizes="(min-width: 1024px) 480px, 100vw" className="window-frame mx-auto aspect-[4/5] w-full max-w-md self-start lg:max-w-none" />
      </section>
      {p.blocks.length > 0 && (
        <section className="section bg-mist">
          <div className="wrap">
            <h2 className="h-section mb-10">How we plan a journey</h2>
            <dl className="grid gap-x-12 gap-y-9 md:grid-cols-3">
              {p.blocks.map((b, i) => <div key={i} className="border-t-2 border-stone pt-5"><dt className="font-display text-xl text-navy">{b.title}</dt><dd className="mt-2.5 leading-relaxed text-soft">{b.text}</dd></div>)}
            </dl>
          </div>
        </section>
      )}
      <EnquiryCta />
    </>
  );
}
