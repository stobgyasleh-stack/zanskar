import "server-only";
import crypto from "node:crypto";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { AdminRole } from "@/generated/prisma/client";
import { db } from "./db";
import { SITE_URL } from "./site";

const secure = SITE_URL.startsWith("https://");
const COOKIE = secure ? "__Host-ztt_admin" : "ztt_admin";
const MAX_AGE = 60 * 60 * 12;
const sha256 = (v: string) => crypto.createHash("sha256").update(v).digest("hex");

export async function createSession(userId: number) {
  const token = crypto.randomBytes(32).toString("base64url");
  await db.adminSession.deleteMany({ where: { expiresAt: { lt: new Date() } } });
  await db.adminSession.create({
    data: { tokenHash: sha256(token), userId, expiresAt: new Date(Date.now() + MAX_AGE * 1000) },
  });
  (await cookies()).set(COOKIE, token, { httpOnly: true, sameSite: "lax", secure, path: "/", maxAge: MAX_AGE });
}

export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await db.adminSession.deleteMany({ where: { tokenHash: sha256(token) } });
  jar.set(COOKIE, "", { httpOnly: true, sameSite: "lax", secure, path: "/", maxAge: 0 });
}

export const getUser = cache(async () => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const session = await db.adminSession.findUnique({
    where: { tokenHash: sha256(token) },
    include: { user: { select: { id: true, name: true, email: true, role: true, active: true } } },
  });
  if (!session || session.expiresAt < new Date() || !session.user.active) return null;
  return session.user;
});

/** Every admin page, action and endpoint calls this. Layouts alone do not protect actions. */
export async function requireUser(role: AdminRole = "EDITOR") {
  const user = await getUser();
  if (!user) redirect("/admin/login");
  if (role === "ADMIN" && user.role !== "ADMIN") redirect("/admin?denied=1");
  return user;
}
