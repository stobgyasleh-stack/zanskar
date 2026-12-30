import type { Metadata } from "next";
import { PageHero } from "@/components/site/page-hero";
import { EnquiryCta, FaqList } from "@/components/site/sections";
import { JsonLd } from "@/components/ui/json-ld";
import { getGeneralFaqs, getPage } from "@/lib/queries";
import { buildMetadata, faqLd } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const p = await getPage("faq");
  return buildMetadata({ path: "/faq", title: p.heading, description: p.intro });
}

export default async function FaqPage() {
  const [p, faqs] = await Promise.all([getPage("faq"), getGeneralFaqs()]);
  return (
    <>
      <PageHero title={p.heading} intro={p.intro} image={p.image} alt={p.imageAlt ?? undefined} crumbs={[{ name: "FAQ", path: "/faq" }]} slot="hero/faq" />
      <section className="section mx-auto max-w-[880px] px-5 sm:px-8">
        <h2 className="sr-only">Questions and answers</h2>
        {faqs.length > 0 && <><JsonLd data={faqLd(faqs)} /><FaqList faqs={faqs} /></>}
      </section>
      <EnquiryCta title="Still have a question?" text="Send it to us with your rough plans, and we will help you work out the rest." />
    </>
  );
}
