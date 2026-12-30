// Saves the published content of the local database in src/lib/content-snapshot.json, for
// hosting without a database. Run it again after changing content in the admin panel.
import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { db } from "../src/lib/db";

async function main() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not set, so there is nothing to export.");
  const where = { status: "PUBLISHED" } as const;
  const activities = await db.activity.findMany({ where, include: { destinations: { select: { id: true } } } });
  const settings = await db.websiteSetting.findUniqueOrThrow({ where: { id: 1 }, omit: { notificationEmail: true } });
  const content = {
    websiteSetting: [settings],
    websitePage: (await db.websitePage.findMany()).filter((p) => p.kind === "SYSTEM" || p.status === "PUBLISHED"),
    destination: await db.destination.findMany({ where }),
    package: await db.package.findMany({ where }),
    activity: activities.map(({ destinations, ...a }) => ({ ...a, destinationIds: destinations.map((d) => d.id) })),
    trek: await db.trek.findMany({ where }),
    transfer: await db.transfer.findMany({ where }),
    blogCategory: await db.blogCategory.findMany(),
    blog: await db.blog.findMany({ where }),
    galleryImage: await db.galleryImage.findMany({ where }),
    offer: await db.offer.findMany({ where }),
    testimonial: await db.testimonial.findMany({ where }),
    fAQ: await db.fAQ.findMany({ where }),
    sEOSetting: await db.sEOSetting.findMany(),
    redirect: await db.redirect.findMany(),
  };
  // Photos uploaded in the admin panel are not in Git, so the ones in use are copied to public/images.
  let copied = 0;
  const json = JSON.stringify(content, null, 1).replace(/\/media\/(\d{4}\/\d{2}\/[0-9a-f-]{36}\.(?:webp|mp4|webm))/g, (_, file: string) => {
    const to = path.join("public/images/uploads", file);
    fs.mkdirSync(path.dirname(to), { recursive: true });
    fs.copyFileSync(path.join(process.env.UPLOAD_DIR || "./uploads", file), to);
    copied++;
    return `/images/uploads/${file}`;
  });
  fs.writeFileSync("src/lib/content-snapshot.json", json + "\n");
  console.log(Object.entries(content).map(([k, v]) => `${k}: ${v.length}`).join(", "), `| uploads copied: ${copied}`);
}

main().then(() => db.$disconnect()).catch(async (e) => { console.error(e); await db.$disconnect(); process.exit(1); });
