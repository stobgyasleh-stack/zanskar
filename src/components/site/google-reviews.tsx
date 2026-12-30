import { Star } from "lucide-react";
import type { Testimonial } from "@/generated/prisma/client";
import { buttonClass } from "../ui/button";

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

/** Real reviews only: they are copied into the admin panel, and the button always leads to Google. */
export function GoogleReviews({ reviews, url }: { reviews: Testimonial[]; url: string }) {
  const google = reviews.every((r) => r.fromGoogle);
  return (
    <section className="section bg-cream">
      <div className="wrap">
        <div className="mb-7 flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-4">
            {google && <span className="grid size-14 shrink-0 place-items-center rounded-full bg-white shadow-card"><GoogleMark className="size-7" /></span>}
            <h2 className="h-section">{google ? "Google reviews" : "Guest reviews"}</h2>
          </div>
          {reviews.length > 0 && <a href={url} target="_blank" rel="noopener" className={buttonClass("secondary", "self-start")}>Read all on Google</a>}
        </div>
        {reviews.length > 0 ? (
          <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {reviews.map((r) => (
              <li key={r.id} className="flex flex-col rounded-card bg-white p-7 shadow-card">
                <div className="flex min-h-6 items-center justify-between">
                  {r.rating ? <p className="flex gap-0.5 text-accent"><span className="sr-only">{r.rating} out of 5 stars</span>{Array.from({ length: 5 }, (_, i) => <Star key={i} size={19} aria-hidden="true" fill={i < r.rating! ? "currentColor" : "none"} />)}</p> : <span />}
                  {r.fromGoogle && <GoogleMark className="size-5" />}
                </div>
                <blockquote className="mt-4 leading-relaxed whitespace-pre-line">{r.quote}</blockquote>
                <p className="mt-auto pt-6 font-semibold text-navy">{r.name}</p>
                {(r.location || r.trip) && <p className="text-sm text-soft">{[r.location, r.trip].filter(Boolean).join(", ")}</p>}
              </li>
            ))}
          </ul>
        ) : (
          <div className="flex flex-col gap-7 rounded-panel bg-white px-6 py-8 shadow-card sm:px-9 md:flex-row md:items-center md:justify-between">
            <p className="max-w-[54ch] text-lg leading-relaxed text-soft">Travelled with us? Your review on Google helps other travellers plan their journey.</p>
            <a href={url} target="_blank" rel="noopener" className={buttonClass("primary", "shrink-0 self-start md:self-auto")}>Find us on Google</a>
          </div>
        )}
      </div>
    </section>
  );
}
