import Image from "next/image";
import { resolveImage } from "@/lib/images";
import { Placeholder } from "./placeholder";

type Props = {
  /** Path saved in the admin panel */
  src?: string | null;
  /** Fallback file in public/images without its extension, for example "destinations/hanle" */
  slot?: string;
  alt: string;
  sizes: string;
  /** Sets the size of the frame. The image always fills it, so nothing shifts while loading. */
  className?: string;
  imageClassName?: string;
  dark?: boolean;
  priority?: boolean;
};

export function SmartImage({ src, slot, alt, sizes, className = "", imageClassName = "", dark, priority }: Props) {
  const file = resolveImage(src, slot);
  return (
    <div className={`overflow-hidden ${/\babsolute\b/.test(className) ? "" : "relative"} ${className}`}>
      {file ? (
        <Image src={file} alt={alt} fill sizes={sizes} preload={priority} fetchPriority={priority ? "high" : undefined} className={`object-cover ${imageClassName}`} />
      ) : (
        <Placeholder seed={slot ?? alt} dark={dark} />
      )}
    </div>
  );
}
