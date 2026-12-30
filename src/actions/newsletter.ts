"use server";

import { z } from "zod";
import { db, hasDatabase } from "@/lib/db";
import { clientKey, rateLimit } from "@/lib/rate-limit";

export type NewsletterState = { ok: boolean; message: string } | null;

export async function subscribe(_prev: NewsletterState, form: FormData): Promise<NewsletterState> {
  const done = { ok: true, message: "Thank you. You are on the list." };
  if (form.get("website")) return done; // Hidden field: only bots fill it in.
  const email = z.email().max(190).safeParse(String(form.get("email") ?? "").trim().toLowerCase());
  if (!email.success) return { ok: false, message: "Enter an email address, for example name@example.com." };
  if (!(await rateLimit(`newsletter:${await clientKey()}`, 5, 3600))) return { ok: false, message: "Too many attempts. Please try again later." };
  if (!hasDatabase) return { ok: false, message: "Sign-ups are not open yet." };
  // The answer is the same for a known address, so nobody can test who is subscribed.
  await db.newsletterSubscriber.upsert({ where: { email: email.data }, update: {}, create: { email: email.data } });
  return done;
}
