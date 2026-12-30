import type { Metadata } from "next";
import { EnquiryPanel } from "@/components/site/enquiry-panel";
import { PageHero } from "@/components/site/page-hero";
import { Markdown } from "@/components/ui/markdown";
import { SmartImage } from "@/components/ui/smart-image";
import { asPairs } from "@/lib/content";
import { resolveImage } from "@/lib/images";
import { getPage, getTransfers } from "@/lib/queries";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const p = await getPage("transfers");
  return buildMetadata({ path: "/transfers", title: p.heading, description: p.intro });
}

export default async function TransfersPage() {
  const [p, items] = await Promise.all([getPage("transfers"), getTransfers()]);
  return (
    <>
      <PageHero title={p.heading} intro={p.intro} image={p.image} alt={p.imageAlt ?? undefined} crumbs={[{ name: "Transfers", path: "/transfers" }]} slot="hero/transfers" />
      <section className="section wrap">
        {p.body && <Markdown text={p.body} className="mb-12" />}
        <h2 className="h-section mb-8">What we can arrange</h2>
        <div className="divide-y divide-line border-y border-line">
          {items.map((t) => {
            const vehicles = asPairs(t.vehicles);
            return (
              <article key={t.id} className="grid gap-x-12 gap-y-3 py-8 md:grid-cols-[0.8fr_1.2fr]">
                <h3 className="h-item">{t.name}</h3>
                <div>
                  <p className="max-w-[62ch] leading-relaxed whitespace-pre-line text-soft">{t.description}</p>
                  {vehicles.length > 0 && (
                    <div className="mt-5"><h4 className="font-medium text-navy">Vehicles</h4>
                      <dl className="mt-2 grid gap-x-8 gap-y-3 sm:grid-cols-2">{vehicles.map((v, i) => <div key={i}><dt className="font-medium">{v.title}</dt><dd className="text-soft">{v.text}</dd></div>)}</dl></div>
                  )}
                  {resolveImage(t.image) && <SmartImage src={t.image} alt={t.imageAlt || t.name} sizes="(min-width: 768px) 640px, 100vw" className="mt-6 aspect-[16/9] rounded-card" />}
                </div>
              </article>
            );
          })}
        </div>
      </section>
      <EnquiryPanel title="Request a transfer" text="Tell us where you need to be collected, where you are going, when, and how many of you are travelling." source="Transfers page" defaults={{ serviceType: "Transfer Service" }} />
    </>
  );
}
