import Link from "next/link";
import { isLarge, resolveImage } from "@/lib/images";
import { breadcrumbLd, type Crumb } from "@/lib/seo";
import { JsonLd } from "../ui/json-ld";
import { SmartImage } from "../ui/smart-image";

function Breadcrumbs({ crumbs }: { crumbs: Crumb[] }) {
  return (
    <>
      <JsonLd data={breadcrumbLd(crumbs)} />
      <nav aria-label="Breadcrumb" className="text-sm text-white/75">
        <ol className="flex flex-wrap gap-x-2 gap-y-1">
          {crumbs.map((c, i) => (
            <li key={c.path} className="flex gap-2">
              {i > 0 && <span aria-hidden="true">/</span>}
              {i < crumbs.length - 1 ? <Link href={c.path} className="hover:text-white hover:underline">{c.name}</Link> : <span aria-current="page" className="text-white">{c.name}</span>}
            </li>
          ))}
        </ol>
      </nav>
    </>
  );
}

type Props = {
  title: string;
  intro?: string | null;
  crumbs: Crumb[];
  image?: string | null;
  slot: string;
  alt?: string;
  /** Detail pages get a taller header. */
  tall?: boolean;
  children?: React.ReactNode;
};

export async function PageHero({ title, intro, crumbs, image, slot, alt, tall, children }: Props) {
  const file = resolveImage(image, slot);
  const large = await isLarge(file);
  // Smaller photos sit in a frame at their natural sharpness instead of being stretched.
  const framed = !!file && !large;
  return (
    <section className={`on-dark relative isolate flex flex-col justify-between gap-10 overflow-hidden bg-navy text-white ${tall && !framed ? "min-h-[24rem] md:min-h-[32rem]" : ""}`}>
      {!framed && (
        <>
          <SmartImage src={image} slot={slot} alt={file ? alt || title : ""} sizes="100vw" className="absolute inset-0 -z-20" dark priority={large} />
          <div className={`absolute inset-0 -z-10 ${file ? "bg-linear-to-t from-navy/90 via-navy/45 to-navy/45" : "bg-navy/55"}`} />
        </>
      )}
      <div className="wrap pt-6"><Breadcrumbs crumbs={[{ name: "Home", path: "/" }, ...crumbs]} /></div>
      <div className={`wrap pb-10 md:pb-12 ${framed ? "grid items-center gap-10 lg:grid-cols-[1fr_0.95fr] lg:gap-16" : ""}`}>
        <div>
          <h1 className="h-page max-w-[18ch] text-white">{title}</h1>
          {intro && <p className="mt-5 max-w-[56ch] text-lg leading-relaxed text-white/85">{intro}</p>}
          {children}
        </div>
        {framed && <SmartImage src={file} alt={alt || title} sizes="(min-width: 1024px) 570px, 100vw" className="aspect-[4/3] rounded-panel" priority />}
      </div>
    </section>
  );
}
