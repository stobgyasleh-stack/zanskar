import { Star } from "lucide-react";
import type { Testimonial } from "@/generated/prisma/client";
import { GOOGLE_RATING } from "@/lib/site";
import { buttonClass } from "../ui/button";
import { SmartImage } from "../ui/smart-image";
import { Carousel } from "./carousel";
import { ReviewText } from "./review-text";

function GoogleMark({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 48 48" className={className}>
      <path fill="#4285F4" d="M46.1 24.6c0-1.6-.1-3.1-.4-4.6H24v8.700h12.400a10.6 10.6 0 0 1-4.6 7v5.700h7.400c4.4-4 6.9-9.9 6.9-16.800Z" />
      <path fill="#34A853" d="M24 47c6.2 0 11.4-2.1 15.2-5.600l-7.4-5.700a13.9 13.9 0 0 1-20.7-7.300H3.500v5.900A23 23 0 0 0 24 47Z" />
      <path fill="#FBBC05" d="M11.1 28.400a13.8 13.8 0 0 1 0-8.800v-5.900H3.500a23 23 0 0 0 0 20.600l7.6-5.900Z" />
      <path fill="#EA4335" d="M24 10.100c3.4 0 6.4 1.2 8.8 3.400l6.6-6.600A23 23 0 0 0 3.5 13.700l7.6 5.900A13.7 13.7 0 0 1 24 10.100Z" />
    </svg>
  );
}

const TINTS = ["bg-royal", "bg-[#9a5a10]", "bg-[#1f6b5c]", "bg-[#7a3b52]", "bg-azure"];

/** Real reviews only: they are copied into the admin panel, and the button always leads to Google. */
export function GoogleReviews({ reviews, url }: { reviews: Testimonial[]; url: string }) {
  const google = reviews.every((r) => r.fromGoogle);
  if (!reviews.length)
    return (
      <section className="section bg-cream">
        <div className="wrap">
          <div className="flex flex-col gap-7 rounded-panel bg-white px-6 py-8 shadow-card sm:px-9 md:flex-row md:items-center md:justify-between">
            <div><h2 className="h-section">Google reviews</h2><p className="mt-3 max-w-[54ch] text-lg leading-relaxed text-soft">Travelled with us? Your review on Google helps other travellers plan their journey.</p></div>
            <a href={url} target="_blank" rel="noopener" className={buttonClass("primary", "shrink-0 self-start md:self-auto")}>Find us on Google</a>
          </div>
        </div>
      </section>
    );
  return (
    <section className="on-dark relative isolate overflow-hidden bg-night py-9 text-white md:py-11">
      <SmartImage src="/images/gallery/zanskar-yaks-snowy-range.jpg" alt="" sizes="100vw" className="absolute inset-0 -z-10" imageClassName="object-[50%_30%]" dark />
      <div className="absolute inset-0 -z-10 bg-linear-to-b from-night/85 via-night/80 to-night/95 lg:bg-linear-to-r lg:from-night/95 lg:via-night/80 lg:to-night/60" />
      <div className="wrap grid gap-6 lg:grid-cols-[19rem_minmax(0,1fr)] lg:items-center lg:gap-14">
        <div>
          <h2 className="font-serif text-[2rem] leading-[1.1] font-semibold text-balance text-white sm:text-[2.5rem]">What our travellers say</h2>
          {google && (
            <div className="mt-4 flex items-center gap-4">
              <span className="font-display text-5xl leading-none font-extrabold">{GOOGLE_RATING.score}</span>
              <div>
                <p className="flex gap-0.5 text-accent"><span className="sr-only">out of 5 stars</span>{Array.from({ length: 5 }, (_, i) => <Star key={i} size={21} aria-hidden="true" fill="currentColor" />)}</p>
                <p className="mt-1.5 flex items-center gap-2 text-white/85"><GoogleMark className="size-4.5" />{GOOGLE_RATING.count} Google reviews</p>
              </div>
            </div>
          )}
          <a href={url} target="_blank" rel="noopener" className={buttonClass("primary", "mt-5 min-h-12 px-6")}>Read all on Google</a>
        </div>
        <div className="min-w-0">
          <Carousel label="Guest reviews" auto two>
            {reviews.map((r, i) => {
              // Google cuts long reviews short. Those end in an ellipsis here and link to the full text instead.
              const cut = /\s…$/.test(r.quote);
              const note = [r.location, r.trip].filter(Boolean).join(", ");
              return (
                <figure key={r.id} className="flex h-full flex-col rounded-card bg-white p-4 text-charcoal shadow-menu sm:px-6 sm:py-5">
                  <figcaption className="flex items-center gap-3">
                    <span aria-hidden="true" className={`grid size-11 shrink-0 place-items-center rounded-full font-display font-bold text-white ${TINTS[i % TINTS.length]}`}>{[...r.name][0].toUpperCase()}</span>
                    <span className="min-w-0 flex-1"><span className="block leading-snug font-semibold text-navy max-sm:truncate">{r.name}</span>{(note || r.fromGoogle) && <span className="block text-sm text-soft max-sm:truncate">{note || "Google review"}</span>}</span>
                    {r.fromGoogle && <GoogleMark className="size-5.5 shrink-0" />}
                  </figcaption>
                  {r.rating && <p className="mt-3 flex gap-0.5 text-accent"><span className="sr-only">{r.rating} out of 5 stars</span>{Array.from({ length: 5 }, (_, n) => <Star key={n} size={17} aria-hidden="true" fill={n < r.rating! ? "currentColor" : "none"} />)}</p>}
                  <ReviewText name={r.name}>{cut ? r.quote.replace(/\s…$/, "") : r.quote}{cut && <>{" "}<a href={url} target="_blank" rel="noopener" aria-label={`Read the full review by ${r.name} on Google`} className="font-sans text-[0.9375rem] whitespace-nowrap text-link">Read more</a></>}</ReviewText>
                </figure>
              );
            })}
          </Carousel>
        </div>
      </div>
    </section>
  );
}
