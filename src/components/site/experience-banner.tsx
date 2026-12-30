import { ArrowUpRight, Camera, Compass, Footprints, Landmark, type LucideIcon, Mountain, Route, Tent, Waves } from "lucide-react";
import Link from "next/link";
import type { Activity } from "@/generated/prisma/client";
import type { PageContent } from "@/lib/page-defaults";
import { SmartImage } from "../ui/smart-image";

const ICONS: Partial<Record<Activity["category"], LucideIcon>> = {
  SIGHTSEEING: Compass, CULTURAL: Landmark, PHOTOGRAPHY: Camera, TREKKING: Footprints, CAMPING: Tent, WATER_SPORTS: Waves, ADVENTURE: Mountain,
};

/** A photo that fades into a dark band, with links to four activities. */
export function ExperienceBanner({ page, activities }: { page: PageContent; activities: Activity[] }) {
  return (
    <section className="on-dark relative isolate overflow-hidden bg-night text-white">
      <div className="relative h-88 sm:h-96 lg:absolute lg:inset-y-0 lg:left-0 lg:-z-10 lg:h-auto lg:w-[48%]">
        <SmartImage src={page.image} slot="hero/home-experiences" alt={page.imageAlt || ""} sizes="(min-width: 1024px) 48vw, 100vw" className="absolute inset-0" imageClassName="object-[50%_60%]" dark />
        <div className="absolute inset-0 bg-linear-to-t from-night from-8% via-night/60 via-40% to-transparent to-75% lg:bg-linear-to-l lg:from-0% lg:via-night/50 lg:via-28% lg:to-55%" />
      </div>
      <div className="wrap relative -mt-40 pb-10 lg:mt-0 lg:py-14">
        <div className="lg:ml-auto lg:w-[56%]">
          <h2 className="h-section max-w-[20ch] text-white">{page.heading}</h2>
          {page.intro && <p className="mt-3 max-w-[56ch] text-lg leading-relaxed text-white/80">{page.intro}</p>}
          <ul className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:mt-8 lg:gap-x-4 lg:gap-y-6">
            {activities.map((a) => {
              const Icon = ICONS[a.category] ?? Route;
              return (
                <li key={a.id}>
                  <Link href={`/activities/${a.slug}`} className="group relative flex h-full flex-col items-start gap-4 rounded-panel border border-white/12 bg-[#1a2a40] p-4 font-medium transition-colors active:border-accent lg:gap-3 lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0">
                    <span className="grid size-12 place-items-center rounded-full bg-accent text-navy transition-colors lg:size-14 lg:border lg:border-accent/60 lg:bg-transparent lg:text-accent group-hover:bg-accent group-hover:text-navy"><Icon size={25} aria-hidden="true" /></span>
                    <ArrowUpRight size={18} aria-hidden="true" className="absolute top-4 right-4 text-white/60 lg:hidden" />
                    <span className="text-[0.9375rem] leading-snug transition-colors group-hover:text-accent">{a.name}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
