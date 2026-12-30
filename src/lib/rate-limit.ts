import "server-only";
import crypto from "node:crypto";
import { headers } from "next/headers";
import { db, hasDatabase } from "./db";

// Without a database the counts live in memory, so they are per server and reset with it.
const counts = new Map<string, { count: number; resetAt: number }>();
const temporarySecret = crypto.randomBytes(32).toString("hex");

function countInMemory(key: string, limit: number, windowSeconds: number) {
  const now = Date.now();
  if (counts.size > 5000) for (const [k, v] of counts) if (v.resetAt < now) counts.delete(k);
  const hit = counts.get(key);
  if (!hit || hit.resetAt < now) { counts.set(key, { count: 1, resetAt: now + windowSeconds * 1000 }); return limit >= 1; }
  return ++hit.count <= limit;
}

/** Hashed visitor address. Raw IPs are never stored. */
export async function clientKey() {
  // The last entry is the one added by our own proxy, so visitors cannot forge it.
  const ip = (await headers()).get("x-forwarded-for")?.split(",").at(-1)?.trim() || "unknown";
  const secret = process.env.APP_SECRET || (hasDatabase ? "" : temporarySecret);
  if (!secret) throw new Error("APP_SECRET is not set.");
  return crypto.createHmac("sha256", secret).update(ip).digest("hex").slice(0, 32);
}

/** Counts one hit and returns false once the limit is exceeded. */
export async function rateLimit(key: string, limit: number, windowSeconds: number) {
  if (!hasDatabase) return countInMemory(key, limit, windowSeconds);
  const now = new Date();
  const resetAt = new Date(now.getTime() + windowSeconds * 1000);
  // Single atomic statement, so parallel requests cannot slip past the counter.
  // MySQL assigns left to right: `count` must be computed before `resetAt` changes.
  await db.$executeRaw`
    INSERT INTO RateLimit (\`key\`, \`count\`, resetAt) VALUES (${key}, 1, ${resetAt})
    ON DUPLICATE KEY UPDATE
      \`count\` = IF(resetAt < ${now}, 1, \`count\` + 1),
      resetAt = IF(resetAt < ${now}, ${resetAt}, resetAt)`;
  const row = await db.rateLimit.findUnique({ where: { key } });
  if (Math.random() < 0.02) await db.rateLimit.deleteMany({ where: { resetAt: { lt: now } } });
  return (row?.count ?? 1) <= limit;
}
