"use server";

import { redirect } from "next/navigation";
import { createSession, destroySession, requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { hashPassword, MIN_PASSWORD, verifyPassword } from "@/lib/password";
import { clientKey, rateLimit } from "@/lib/rate-limit";

export type FormState = { error?: string; done?: string } | null;

// Compared against when the email is unknown, so both cases take the same time.
let dummy: Promise<string> | undefined;

export async function login(_prev: FormState, form: FormData): Promise<FormState> {
  const email = String(form.get("email") ?? "").trim().toLowerCase().slice(0, 190);
  const password = String(form.get("password") ?? "").slice(0, 200);
  if (!email || !password) return { error: "Enter your email address and password." };
  const ip = await clientKey();
  const [byIp, byAccount] = await Promise.all([rateLimit(`login:${ip}`, 20, 900), rateLimit(`login:${ip}:${email}`.slice(0, 120), 6, 900)]);
  if (!byIp || !byAccount) return { error: "Too many attempts. Wait 15 minutes and try again." };

  const user = await db.adminUser.findUnique({ where: { email } });
  const valid = await verifyPassword(password, user?.passwordHash ?? (await (dummy ??= hashPassword("unused"))));
  if (!user || !valid || !user.active) return { error: "The email address or password is incorrect." };
  await createSession(user.id);
  await db.adminUser.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
  redirect("/admin");
}

export async function logout() {
  await destroySession();
  redirect("/admin/login");
}

export async function changePassword(_prev: FormState, form: FormData): Promise<FormState> {
  const me = await requireUser();
  const next = String(form.get("next") ?? "");
  if (next.length < MIN_PASSWORD || next.length > 200) return { error: `Use at least ${MIN_PASSWORD} characters for the new password.` };
  if (next !== form.get("confirm")) return { error: "The new passwords do not match." };
  if (!(await rateLimit(`password:${me.id}`, 6, 900))) return { error: "Too many attempts. Wait 15 minutes and try again." };
  const user = await db.adminUser.findUniqueOrThrow({ where: { id: me.id } });
  if (!(await verifyPassword(String(form.get("current") ?? "").slice(0, 200), user.passwordHash))) return { error: "Your current password is incorrect." };
  await db.adminUser.update({ where: { id: me.id }, data: { passwordHash: await hashPassword(next), sessions: { deleteMany: {} } } });
  await createSession(me.id);
  return { done: "Password changed. Other devices have been signed out." };
}
