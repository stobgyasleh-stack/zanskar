import type { OfferData } from "@/lib/queries";
import { formatDate } from "@/lib/site";
import { ButtonLink } from "../ui/button";
import { SmartImage } from "../ui/smart-image";

export function OfferCard({ o, level = "h3" }: { o: OfferData; level?: "h2" | "h3" }) {
  const Tag = level;
  const live = o.package?.status === "PUBLISHED" ? o.package : null;
  return (
    <article className="grid overflow-hidden rounded-card border border-line bg-white shadow-card sm:grid-cols-[0.8fr_1.2fr]">
      <SmartImage src={o.image ?? live?.image} alt={(o.image ? o.imageAlt : live?.imageAlt) || o.title} sizes="(min-width: 1024px) 260px, 100vw" className="min-h-52" />
      <div className="flex flex-col items-start p-6">
        {o.badge && <p className="mb-3 rounded-md bg-navy px-3 py-1 text-sm font-medium text-white">{o.badge}</p>}
        <Tag className="h-item">{o.title}</Tag>
        <p className="mt-2.5 leading-relaxed whitespace-pre-line text-soft">{o.description}</p>
        {o.validUntil && <p className="mt-3 text-sm font-medium text-mountain">Ends {formatDate(o.validUntil)}</p>}
        <ButtonLink href={live ? `/packages/${live.slug}` : "/contact"} variant="secondary" className="mt-5">{live ? "View package" : "Ask about this offer"}</ButtonLink>
      </div>
    </article>
  );
}
