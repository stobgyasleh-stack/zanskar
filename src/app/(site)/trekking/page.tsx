import type { Metadata } from "next";
import { TrekCard } from "@/components/site/cards";
import { EnquiryPanel } from "@/components/site/enquiry-panel";
import { PageHero } from "@/components/site/page-hero";
import { Markdown } from "@/components/ui/markdown";
import { SmartImage } from "@/components/ui/smart-image";
import { getPage, getTreks } from "@/lib/queries";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const p = await getPage("trekking");
  return buildMetadata({ path: "/trekking", title: p.heading, description: p.intro });
}

export default async function TrekkingPage() {
  const [p, treks] = await Promise.all([getPage("trekking"), getTreks()]);
  return (
    <>
      <PageHero title={p.heading} intro={p.intro} image={p.image} alt={p.imageAlt ?? undefined} crumbs={[{ name: "Trekking", path: "/trekking" }]} slot="hero/trekking" />
      <section className="section wrap">
        {p.body && <Markdown text={p.body} className="mb-12" />}
        {treks.length > 0 ? (
          <><h2 className="h-section">Our treks</h2><p className="lede mt-3 mb-8">Our Ladakh routes come with a full day plan. We change it to suit your group and your time.</p><div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{treks.map((t) => <TrekCard key={t.id} t={t} />)}</div></>
        ) : (
          <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
            <SmartImage slot="trekking/customized-trekking" alt="Trekking in Zanskar" sizes="(min-width: 1024px) 560px, 100vw" className="aspect-[4/3] rounded-card" />
            <div>
              <h2 className="h-section">A trek planned around you</h2>
              <p className="lede mt-4">We plan each trek individually. To suggest a suitable route, it helps to know:</p>
              <ul className="mt-5 list-disc space-y-2 pl-5 leading-relaxed marker:text-mountain"><li>how many days you have, and roughly when</li><li>your walking experience, especially at altitude</li><li>how many people are in your group</li><li>what you hope to see on the way</li></ul>
            </div>
          </div>
        )}
      </section>
      <EnquiryPanel title="Plan your trek" text="Tell us about your group and your walking experience. If you are new to trekking, say so. We will plan for it." source="Trekking page" defaults={{ serviceType: "Customized Trekking" }} />
    </>
  );
}
