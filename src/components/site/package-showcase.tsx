import { ArrowRight } from "lucide-react";
import Link from "next/link";
import type { PackageCardData } from "@/lib/queries";
import { SmartImage } from "../ui/smart-image";
import { PackageCard } from "./cards";
import { Carousel } from "./carousel";

/** Packages of one region on a pale sky, with that region's mountains behind the heading. */
export function PackageShowcase({ id, region, text, items, photo }: { id: string; region: string; text: string; items: PackageCardData[]; photo?: string }) {
  return (
    <section id={id} className="relative isolate overflow-hidden bg-linear-to-b from-[#d7e8fa] via-[#ebf4fd] to-[#f4f8fd] py-11 md:py-14">
      {photo ? (
        <div aria-hidden="true" className="absolute top-0 right-0 -z-10 h-56 w-full opacity-45 [mask-image:linear-gradient(to_bottom,#000_35%,transparent)] md:h-80 md:w-[56%] md:opacity-80">
          <SmartImage src={photo} alt="" sizes="(min-width: 768px) 56vw, 100vw" className="absolute inset-0 [mask-image:linear-gradient(to_left,#000_40%,transparent)]" imageClassName="object-[50%_32%]" />
        </div>
      ) : (
        <svg aria-hidden="true" viewBox="0 0 800 320" preserveAspectRatio="xMaxYMin slice" className="absolute top-0 right-0 -z-10 h-56 w-full opacity-60 [mask-image:linear-gradient(to_bottom,#000_45%,transparent)] md:h-80 md:w-[60%] md:opacity-100">
          <path fill="#c3daf2" d="M0 320 90 236l48 22 92-104 40 34 66-92 58 70 44-34 96-108 60 84 38-26 78 92 90-70v216Z" />
          <path fill="#fff" d="m336 96-34 47 22-8 12 14 18-12 20 6ZM534 24l-52 58 28-8 14 20 18-16 20 14 14-20Z" />
          <path fill="#a9c8e8" d="m80 320 120-92 62 40 104-98 70 66 90-104 76 92 60-46 138 110v32Z" />
        </svg>
      )}
      <div className="mx-auto w-full max-w-[1480px] px-5 sm:px-8">
        <div className="mb-6 flex flex-col items-start gap-5 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="flex items-center gap-3 text-sm font-semibold tracking-[0.12em] text-navy uppercase">
              <svg aria-hidden="true" viewBox="0 0 34 20" className="h-5 w-8.5"><path d="m1 19 9-12 5 6" fill="none" stroke="#5f7388" strokeWidth="2" strokeLinejoin="round" /><path d="m9 19 11-17 13 17" fill="none" stroke="#f6a02d" strokeWidth="2.4" strokeLinejoin="round" /></svg>
              Explore {region}<span aria-hidden="true" className="h-px w-16 bg-linear-to-r from-navy to-transparent sm:w-40" />
            </p>
            <h2 className="mt-3 font-serif text-[2.125rem] leading-[1.08] font-semibold sm:text-5xl lg:text-[3.375rem]">{region} <em className="text-azure">Tour Packages</em></h2>
            <p className="mt-2.5 text-lg leading-relaxed text-[#46566a]">{text}</p>
          </div>
          <Link href="/packages" className="group inline-flex min-h-12 shrink-0 items-center gap-3 rounded-full bg-royal px-7 font-medium text-white shadow-menu transition-colors hover:bg-azure">View All Packages <ArrowRight size={19} aria-hidden="true" className="transition-transform group-hover:translate-x-1" /></Link>
        </div>
        <Carousel label={`${region} tour packages`}>{items.map((p) => <PackageCard key={p.id} p={p} />)}</Carousel>
      </div>
    </section>
  );
}
