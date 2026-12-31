import Image from "next/image";

export const LOGO = "/images/logo.png";

/** The round company emblem on its own. */
export const Emblem = ({ size, alt = "", className = "" }: { size: number; alt?: string; className?: string }) => <Image src={LOGO} alt={alt} width={size} height={size} className={`shrink-0 rounded-full ${className}`} />;

/** A logo uploaded in the admin panel replaces the emblem and name. `large` stacks them for the footer. */
export function Logo({ name, src, light = false, large = false }: { name: string; src: string | null; light?: boolean; large?: boolean }) {
  if (src) return <Image src={src} alt={name} width={220} height={64} className={`w-auto max-w-[200px] object-contain ${large ? "h-32" : "h-14"}`} />;
  return (
    <span className={`flex ${large ? "flex-col items-start gap-4" : "items-center gap-2.5 max-[379px]:gap-2"} ${light ? "text-white" : "text-navy"}`}>
      <Emblem size={large ? 144 : 58} className={`${light ? "ring-1 ring-white/30" : ""} ${large ? "" : "max-sm:size-12 max-[379px]:size-10"}`} />
      <span translate="no" className={`notranslate font-display leading-none ${large ? "text-lg" : "max-[379px]:text-[0.9375rem] max-[339px]:text-[0.8125rem] text-lg"} font-bold tracking-tight whitespace-nowrap`}>{name}</span>
    </span>
  );
}
