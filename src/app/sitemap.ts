import type { MetadataRoute } from "next";
import { db } from "@/lib/db";
import { getCustomPages } from "@/lib/queries";
import { absoluteUrl } from "@/lib/site";

export const revalidate = 3600;

const STATIC = ["/", "/about", "/destinations", "/packages", "/offers", "/activities", "/trekking", "/transfers", "/gallery", "/blog", "/contact", "/faq"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const where = { status: "PUBLISHED", canonicalUrl: null } as const;
  const select = { slug: true, updatedAt: true } as const;
  const [hidden, destinations, packages, activities, treks, posts, pages] = await Promise.all([
    db.sEOSetting.findMany({ where: { noindex: true }, select: { path: true } }),
    db.destination.findMany({ where, select }),
    db.package.findMany({ where, select }),
    db.activity.findMany({ where, select }),
    db.trek.findMany({ where, select }),
    db.blog.findMany({ where: { ...where, publishedAt: { lte: new Date() } }, select }),
    getCustomPages(),
  ]);
  const skip = new Set(hidden.map((h) => h.path));
  const group = (base: string, rows: { slug: string; updatedAt: Date }[]) => rows.map((r) => ({ path: `${base}/${r.slug}`, lastModified: r.updatedAt }));
  return [
    ...STATIC.map((path) => ({ path, lastModified: undefined })),
    ...group("/destinations", destinations), ...group("/packages", packages), ...group("/activities", activities),
    ...group("/trekking", treks), ...group("/blog", posts), ...group("", pages),
  ].filter((e) => !skip.has(e.path)).map(({ path, lastModified }) => ({ url: absoluteUrl(path), lastModified }));
}
