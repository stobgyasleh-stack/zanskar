import { ArrowRight } from "lucide-react";
import Link from "next/link";
import type { PackageCardData } from "@/lib/queries";
import { SmartImage } from "../ui/smart-image";

/** The Kashmir tours in one compact row of photo tiles. Ladakh has the full package section above it. */
export function KashmirStrip({ items }: { items: PackageCardData[] }) {
  return (
    <section id="kashmir-packages" className="wrap py-10 md:py-12">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-x-8 gap-y-2">
        <div>
          <h2 className="font-serif text-2xl font-semibold sm:text-3xl">Kashmir <em className="text-azure">Tour Packages</em></h2>
          <p className="mt-1 text-soft">On their own, or added to a Ladakh journey.</p>
        </div>
        <Link href="/packages" className="group inline-flex min-h-11 items-center gap-2 font-medium text-azure hover:text-navy">View all packages <ArrowRight size={18} aria-hidden="true" className="transition-transform group-hover:translate-x-1" /></Link>
      </div>
      <ul className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
        {items.map((p) => (
          <li key={p.id}>
            <Link href={`/packages/${p.slug}`} className="group relative isolate flex h-32 items-end overflow-hidden rounded-card p-4 text-white md:h-36">
              <SmartImage src={p.image} slot={`packages/${p.slug}`} alt="" sizes="(min-width: 1024px) 25vw, 50vw" className="absolute inset-0 -z-10" imageClassName="transition-transform duration-500 group-hover:scale-105" dark />
              <span aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-t from-night/90 to-night/10" />
              <span className="leading-snug font-semibold">{p.name}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
