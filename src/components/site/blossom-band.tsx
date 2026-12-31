import { ArrowRight, CalendarDays, MapPin } from "lucide-react";
import type { getPost } from "@/lib/queries";
import { ButtonLink } from "../ui/button";
import { SmartImage } from "../ui/smart-image";

/** Spring invitation on the homepage: the apricot flower beside its dates and villages. */
export function BlossomBand({ post }: { post: NonNullable<Awaited<ReturnType<typeof getPost>>> }) {
  return (
    <section className="wrap pb-10 md:pb-12">
      <div className="grid overflow-hidden rounded-panel bg-[#fbe9ea] md:grid-cols-[0.8fr_1.2fr]">
        <SmartImage src={post.image} slot={`blog/${post.slug}`} alt={post.imageAlt || ""} sizes="(min-width: 768px) 40vw, 100vw" className="h-56 md:h-full md:min-h-72" imageClassName="object-[50%_55%]" />
        <div className="p-6 sm:p-9">
          <h2 className="font-serif text-2xl font-semibold sm:text-4xl">{post.title}</h2>
          <p className="mt-3 max-w-[56ch] leading-relaxed text-charcoal sm:text-lg">In spring the lower villages of Ladakh turn soft pink. The flowers last only for a short time, so plan ahead.</p>
          <dl className="mt-5 grid gap-x-8 gap-y-3 sm:grid-cols-[auto_1fr]">
            <div className="flex gap-3"><CalendarDays size={21} aria-hidden="true" className="mt-0.5 shrink-0 text-[#b0405c]" /><div><dt className="text-sm text-charcoal">Best time</dt><dd className="font-semibold text-navy">10 to 25 April</dd></div></div>
            <div className="flex gap-3"><MapPin size={21} aria-hidden="true" className="mt-0.5 shrink-0 text-[#b0405c]" /><div><dt className="text-sm text-charcoal">Where</dt><dd className="font-semibold text-navy">Saspol, Alchi, Dha, Garkone and more villages</dd></div></div>
          </dl>
          <ButtonLink href={`/blog/${post.slug}`} className="mt-6">Read about the blossom <ArrowRight size={18} aria-hidden="true" /></ButtonLink>
        </div>
      </div>
    </section>
  );
}
