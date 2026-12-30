import "server-only";
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import type { Img } from "./content";

export const UPLOAD_DIR = path.resolve(/*turbopackIgnore: true*/ process.cwd(), process.env.UPLOAD_DIR || "./uploads");
const PUBLIC_DIR = path.join(/*turbopackIgnore: true*/ process.cwd(), "public");
const EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp", ".avif"];

export function exists(src: string) {
  if (src.includes("..")) return false;
  if (src.startsWith("/media/")) return fs.existsSync(path.join(UPLOAD_DIR, src.slice(7)));
  if (src.startsWith("/images/")) return fs.existsSync(path.join(PUBLIC_DIR, src));
  return false;
}

/**
 * Picks the image to show: the one chosen in the admin panel, otherwise a file
 * dropped in public/images named after the item, for example
 * public/images/destinations/zanskar-valley.jpg. Returns null when neither
 * exists, and the caller shows a placeholder instead of a broken image.
 */
export function resolveImage(src: string | null | undefined, slot?: string): string | null {
  if (src && exists(src)) return src;
  if (slot) for (const ext of EXTENSIONS) if (exists(`/images/${slot}${ext}`)) return `/images/${slot}${ext}`;
  return null;
}

export const resolveGallery = <T extends Img>(images: T[]) => images.filter((i) => exists(i.src));

const widths = new Map<string, Promise<boolean>>();
/** True when a photo is large enough to fill the width of the screen without looking soft. */
export function isLarge(src: string | null) {
  if (!src) return Promise.resolve(false);
  const file = src.startsWith("/media/") ? path.join(UPLOAD_DIR, src.slice(7)) : path.join(PUBLIC_DIR, src);
  const known = widths.get(src);
  if (known) return known;
  const result = sharp(file).metadata().then((m) => (m.width ?? 0) >= 1500, () => false);
  widths.set(src, result);
  return result;
}
