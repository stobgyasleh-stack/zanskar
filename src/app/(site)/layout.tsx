import type { Metadata } from "next";
import Script from "next/script";
import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";
import { Logo } from "@/components/site/logo";
import { PlanDialog } from "@/components/site/plan-dialog";
import { QuickContact } from "@/components/site/quick-contact";
import { JsonLd } from "@/components/ui/json-ld";
import { canReceive } from "@/lib/delivery";
import { resolveImage } from "@/lib/images";
import { getActivities, getCustomPages, getDestinations, getSettings } from "@/lib/queries";
import { organizationLd } from "@/lib/seo";
import { REGIONS } from "@/lib/site";

// Pages are cached and refreshed at once when something is saved in the admin
// panel. The hourly refresh lets scheduled blog articles appear on time.
export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const { googleVerification } = await getSettings();
  return googleVerification ? { verification: { google: googleVerification } } : {};
}

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [settings, destinations, activities, custom] = await Promise.all([getSettings(), getDestinations(), getActivities(), getCustomPages()]);
  const places = destinations.map((d) => ({ href: `/destinations/${d.slug}`, label: d.name, group: REGIONS[d.region] }));
  return (
    <>
      <a href="#main" className="sr-only z-50 rounded-control bg-white px-4 py-3 text-navy focus:not-sr-only focus:fixed focus:top-3 focus:left-3">Skip to content</a>
      <JsonLd data={organizationLd(settings)} />
      <Header logo={<Logo name={settings.companyName} src={resolveImage(settings.logo)} />} logoLight={<Logo name={settings.companyName} src={resolveImage(settings.logo)} light />} destinations={places} />
      <main id="main">{children}</main>
      <Footer
        settings={settings}
        destinations={places}
        services={[...activities.slice(0, 6).map((a) => ({ href: `/activities/${a.slug}`, label: a.name })), { href: "/transfers", label: "Transfer Services" }]}
        legal={custom.map((p) => ({ href: `/${p.slug}`, label: p.heading }))}
      />
      <QuickContact settings={settings} />
      <PlanDialog destinations={destinations.map((d) => d.name)} whatsapp={settings.whatsappNumber} online={canReceive()} />
      {settings.googleAnalyticsId && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${settings.googleAnalyticsId}`} />
          <Script id="ga">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${settings.googleAnalyticsId}');`}</Script>
        </>
      )}
    </>
  );
}
