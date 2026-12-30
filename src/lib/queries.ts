import "server-only";
import { cache } from "react";
import { notFound, permanentRedirect } from "next/navigation";
import type { Prisma } from "@/generated/prisma/client";
import { asPairs, asStrings } from "./content";
import { db } from "./db";
import { PAGE_DEFAULTS, type PageContent } from "./page-defaults";

// Public reads. Everything here filters on PUBLISHED.
const live = { status: "PUBLISHED" } as const;
const order = [{ sortOrder: "asc" }, { id: "asc" }] satisfies Prisma.DestinationOrderByWithRelationInput[];

export const getSettings = cache(async () => {
  const s = await db.websiteSetting.findUnique({ where: { id: 1 } });
  if (!s) throw new Error("Website settings are missing. Run `npm run db:seed`.");
  return { ...s, phones: asStrings(s.phones), emails: asStrings(s.emails) };
});
export type Settings = Awaited<ReturnType<typeof getSettings>>;

export const getPage = cache(async (slug: string): Promise<PageContent> => {
  const row = await db.websitePage.findUnique({ where: { slug } });
  if (row) return { ...row, blocks: asPairs(row.blocks) };
  return PAGE_DEFAULTS.find((p) => p.slug === slug)!;
});

/** Homepage blocks can be switched off, in which case this returns null. */
export const getSection = cache(async (slug: string): Promise<PageContent | null> => {
  const row = await db.websitePage.findFirst({ where: { slug, ...live } });
  return row && { ...row, blocks: asPairs(row.blocks) };
});

export const getCustomPage = cache((slug: string) => db.websitePage.findFirst({ where: { slug, kind: "CUSTOM", ...live } }));
export const getCustomPages = cache(() =>
  db.websitePage.findMany({ where: { kind: "CUSTOM", ...live }, orderBy: { id: "asc" }, select: { slug: true, heading: true, updatedAt: true } }),
);

export const getDestinations = cache(() => db.destination.findMany({ where: live, orderBy: order }));
export const getDestination = cache((slug: string) =>
  db.destination.findFirst({
    where: { slug, ...live },
    include: {
      packages: { where: live, orderBy: order, take: 3, include: { destination: true } },
      treks: { where: live, orderBy: order, take: 3 },
      activities: { where: live, orderBy: order, take: 4 },
      faqs: { where: live, orderBy: order },
    },
  }),
);

const withDestination = { destination: { select: { name: true, slug: true, status: true, region: true } } } as const;

export const getPackages = cache((destination?: string) =>
  db.package.findMany({
    where: { ...live, ...(destination ? { destination: { slug: destination } } : {}) },
    orderBy: order,
    include: withDestination,
  }),
);
export const getPackage = cache((slug: string) =>
  db.package.findFirst({ where: { slug, ...live }, include: { ...withDestination, faqs: { where: live, orderBy: order } } }),
);
export const getRelatedPackages = (id: number, destinationId: number | null) =>
  db.package.findMany({ where: { ...live, id: { not: id }, ...(destinationId ? { destinationId } : {}) }, orderBy: order, take: 3, include: withDestination });
export type PackageCardData = Awaited<ReturnType<typeof getPackages>>[number];

export const getOffers = cache(() =>
  db.offer.findMany({ where: { ...live, OR: [{ validUntil: null }, { validUntil: { gte: new Date() } }] }, orderBy: order, include: { package: { select: { slug: true, name: true, status: true, image: true, imageAlt: true } } } }),
);
export type OfferData = Awaited<ReturnType<typeof getOffers>>[number];

export const getActivities = cache(() => db.activity.findMany({ where: live, orderBy: order }));
export const getActivity = cache((slug: string) =>
  db.activity.findFirst({ where: { slug, ...live }, include: { destinations: { where: live, orderBy: order } } }),
);

export const getTreks = cache(() => db.trek.findMany({ where: live, orderBy: order }));
export const getTrek = cache((slug: string) => db.trek.findFirst({ where: { slug, ...live }, include: withDestination }));
export const getTransfers = cache(() => db.transfer.findMany({ where: live, orderBy: order }));

const livePost = () => ({ ...live, publishedAt: { lte: new Date() } });
const newest = { publishedAt: "desc" } as const;
export const POSTS_PER_PAGE = 9;
export async function getPosts({ category, tag, page = 1 }: { category?: string; tag?: string; page?: number } = {}) {
  const where: Prisma.BlogWhereInput = {
    ...livePost(),
    ...(category ? { category: { slug: category } } : {}),
    ...(tag ? { tags: { array_contains: tag } } : {}),
  };
  const [posts, total] = await Promise.all([
    db.blog.findMany({ where, orderBy: newest, skip: (page - 1) * POSTS_PER_PAGE, take: POSTS_PER_PAGE, include: { category: true } }),
    db.blog.count({ where }),
  ]);
  return { posts, total, pages: Math.max(1, Math.ceil(total / POSTS_PER_PAGE)) };
}
export type PostCardData = Awaited<ReturnType<typeof getPosts>>["posts"][number];
export const getPost = cache((slug: string) => db.blog.findFirst({ where: { slug, ...livePost() }, include: { category: true } }));
export const getRelatedPosts = (id: number, categoryId: number | null) =>
  db.blog.findMany({ where: { ...livePost(), id: { not: id }, ...(categoryId ? { categoryId } : {}) }, orderBy: newest, take: 3, include: { category: true } });
export const getBlogCategories = () => db.blogCategory.findMany({ where: { posts: { some: livePost() } }, orderBy: { name: "asc" } });

export const getGallery = cache((featuredFirst = false, take?: number) =>
  db.galleryImage.findMany({ where: live, orderBy: featuredFirst ? [{ featured: "desc" }, ...order] : order, take }),
);
export const getTestimonials = cache(() => db.testimonial.findMany({ where: live, orderBy: order, take: 6 }));
export const getGeneralFaqs = cache((take?: number) =>
  db.fAQ.findMany({ where: { ...live, destinationId: null, packageId: null }, orderBy: order, take }),
);

/** For missing content: follow a redirect saved in the admin panel, otherwise show the 404 page. */
export async function notFoundOrRedirect(path: string): Promise<never> {
  const hit = await db.redirect.findUnique({ where: { fromPath: path.slice(0, 190) } });
  if (hit) permanentRedirect(hit.toPath);
  notFound();
}
