import { csvResponse } from "@/lib/admin/csv";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET() {
  await requireUser();
  const rows = await db.newsletterSubscriber.findMany({ orderBy: { createdAt: "desc" } });
  return csvResponse("newsletter", ["Email", "Subscribed"], rows.map((r) => [r.email, r.createdAt.toISOString()]));
}
