import "server-only";
import type { Metadata } from "next";
import { cache } from "react";
import { db } from "./db";
import { resolveImage } from "./images";
import { getSettings, type Settings } from "./queries";
import { absoluteUrl, SITE_URL } from "./site";

export const getSeo = cache((path: string) => db.sEOSetting.findUnique({ where: { path } }));

type Input = {
  path: string;
  title: string;
  description?: string | null;
  image?: string | null;
  canonical?: string | null;
  /** Use the title exactly as written instead of adding the company name. */
  exactTitle?: boolean;
  article?: { publishedTime?: string; modifiedTime?: string; author?: string };
};

export async function buildMetadata({ path, title, description, image, canonical, exactTitle, article }: Input): Promise<Metadata> {
  const [settings, seo] = await Promise.all([getSettings(), getSeo(path)]);
  const fullTitle = seo?.title || (exactTitle || title.includes(settings.companyName) ? title : `${title} | ${settings.companyName}`);
  const desc = seo?.description || description || settings.defaultSeoDescription;
  const url = absoluteUrl(seo?.canonicalUrl || canonical || path);
  const img = resolveImage(seo?.ogImage) ?? image ?? resolveImage(settings.defaultOgImage) ?? resolveImage(null, "hero/home");
  const images = img ? [{ url: absoluteUrl(img) }] : undefined;
  const og = { title: fullTitle, description: desc, url, siteName: settings.companyName, locale: "en_IN", images };
  return {
    title: { absolute: fullTitle },
    description: desc,
    alternates: { canonical: url },
    robots: seo?.noindex ? { index: false, follow: true } : undefined,
    openGraph: article
      ? { ...og, type: "article", publishedTime: article.publishedTime, modifiedTime: article.modifiedTime, authors: article.author ? [article.author] : undefined }
      : { ...og, type: "website" },
    twitter: { card: img ? "summary_large_image" : "summary", title: fullTitle, description: desc, images: images?.map((i) => i.url) },
  };
}

const ORG_ID = `${SITE_URL}/#organization`;

export function organizationLd(s: Settings) {
  const logo = resolveImage(s.logo) ?? resolveImage("/images/logo-ladakh.png");
  const sameAs = [s.facebookUrl, s.instagramUrl, s.youtubeUrl, s.tripadvisorUrl].filter(Boolean);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["Organization", "TravelAgency"],
        "@id": ORG_ID,
        name: s.companyName,
        url: SITE_URL,
        description: s.defaultSeoDescription,
        telephone: s.phones[0],
        email: s.emails[0],
        address: { "@type": "PostalAddress", streetAddress: s.address, addressLocality: "Leh", addressRegion: "Ladakh", addressCountry: "IN" },
        contactPoint: s.phones.map((telephone) => ({ "@type": "ContactPoint", telephone, contactType: "customer enquiries" })),
        areaServed: ["Ladakh, India", "Kashmir, India"].map((name) => ({ "@type": "AdministrativeArea", name })),
        ...(logo ? { logo: absoluteUrl(logo), image: absoluteUrl(logo) } : {}),
        ...(sameAs.length ? { sameAs } : {}),
      },
      { "@type": "WebSite", "@id": `${SITE_URL}/#website`, url: SITE_URL, name: s.companyName, publisher: { "@id": ORG_ID }, inLanguage: "en" },
    ],
  };
}

export type Crumb = { name: string; path: string };
export const breadcrumbLd = (crumbs: Crumb[]) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: absoluteUrl(c.path) })),
});

export const faqLd = (faqs: { question: string; answer: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })),
});

export const publisherRef = { "@id": ORG_ID };
