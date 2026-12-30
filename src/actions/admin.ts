"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { Prisma } from "@/generated/prisma/client";
import { SETTINGS_FIELDS, type Resource } from "@/lib/admin/resources";
import { baseWhere, getResource, table } from "@/lib/admin/store";
import { validate } from "@/lib/admin/validate";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { hashPassword, MIN_PASSWORD } from "@/lib/password";
import { ENQUIRY_STATUSES } from "@/lib/site";

export type SaveResult = { ok: true; id?: number } | { ok: false; error: string; fields?: Record<string, string> };
type Tx = Prisma.TransactionClient;

const RESERVED = ["admin", "api", "media", "images", "about", "packages", "offers", "destinations", "activities", "trekking", "transfers", "gallery", "blog", "contact", "faq"];
const idSchema = z.number().int().positive();

/** Public pages are cached, so every saved change clears them. */
function refreshSite() {
  revalidatePath("/", "layout");
  revalidatePath("/sitemap.xml");
}

const publicPath = (r: Resource, row: Record<string, unknown>) =>
  r.model === "websitePage" ? (row.kind === "CUSTOM" ? `/${row.slug}` : null) : r.publicPath ? `${r.publicPath}/${row.slug}` : null;

/** Keeps old links working after a slug changes, without creating loops. */
async function moveAddress(tx: Tx, from: string, to: string) {
  await tx.redirect.deleteMany({ where: { fromPath: to } });
  await tx.redirect.updateMany({ where: { toPath: from }, data: { toPath: to } });
  await tx.redirect.upsert({ where: { fromPath: from }, update: { toPath: to }, create: { fromPath: from, toPath: to } });
}

export async function saveRecord(key: string, id: number | null, input: unknown): Promise<SaveResult> {
  await requireUser();
  const r = getResource(key);
  if (!r) return { ok: false, error: "Unknown content type." };
  if (id !== null && !idSchema.safeParse(id).success) return { ok: false, error: "Unknown item." };

  const model = table(r.model);
  const before = id === null ? null : await model.findUnique({ where: { id } });
  if (id !== null && !before) return { ok: false, error: "This item no longer exists. It may have been deleted." };

  let fields = r.fields;
  const fixedPage = r.model === "websitePage" && before && before.kind !== "CUSTOM";
  // Built-in pages keep their address, and standard pages cannot be hidden.
  if (fixedPage) fields = fields.filter((f) => f.name !== "slug" && !(f.name === "status" && before.kind === "SYSTEM"));

  const { data, errors } = validate(fields, input);
  if (!data) return { ok: false, error: "Some fields need attention.", fields: errors };
  if (r.model === "websitePage" && !fixedPage && RESERVED.includes(data.slug as string))
    return { ok: false, error: "Some fields need attention.", fields: { slug: "This address is used by the website. Choose another." } };
  if (r.model === "redirect" && data.fromPath === data.toPath)
    return { ok: false, error: "Some fields need attention.", fields: { toPath: "The new address must be different from the old one." } };
  if (r.model === "blog" && data.status === "PUBLISHED" && !data.publishedAt) data.publishedAt = new Date();

  const { faqs, destinations, ...values } = data as Record<string, unknown> & { faqs?: { question: string; answer: string }[]; destinations?: number[] };
  const write: Record<string, unknown> = { ...values };
  if (destinations) {
    const ids = destinations.map((d) => ({ id: d }));
    write.destinations = id === null ? { connect: ids } : { set: ids };
  }

  try {
    const saved = await db.$transaction(async (tx) => {
      const t = table(r.model, tx);
      const row = id === null ? await t.create({ data: write }) : await t.update({ where: { id }, data: write });
      if (faqs) {
        const parent = r.model === "package" ? { packageId: row.id } : { destinationId: row.id };
        await tx.fAQ.deleteMany({ where: parent });
        if (faqs.length) await tx.fAQ.createMany({ data: faqs.map((f, i) => ({ ...f, ...parent, sortOrder: i, status: "PUBLISHED" as const })) });
      }
      const from = before && publicPath(r, before);
      const to = publicPath(r, row);
      if (to && from && from !== to && before.status === "PUBLISHED") await moveAddress(tx, from, to);
      return row;
    });
    refreshSite();
    return { ok: true, id: saved.id };
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError) {
      if (e.code === "P2002") {
        const name = ["slug", "path", "fromPath"].find((n) => r.fields.some((f) => f.name === n)) ?? "form";
        return { ok: false, error: "Some fields need attention.", fields: { [name]: "This address is already in use. Choose another." } };
      }
      if (e.code === "P2003" || e.code === "P2025") return { ok: false, error: "A linked destination or category no longer exists. Reload the page and choose again." };
    }
    console.error("saveRecord failed", e);
    return { ok: false, error: "The changes could not be saved. Try again." };
  }
}

export async function deleteRecord(key: string, id: number): Promise<SaveResult> {
  await requireUser();
  const r = getResource(key);
  if (!r || !idSchema.safeParse(id).success) return { ok: false, error: "Unknown item." };
  const row = await table(r.model).findUnique({ where: { id, ...baseWhere(r) } });
  if (!row) return { ok: false, error: "This item has already been deleted." };
  if (r.model === "websitePage" && row.kind !== "CUSTOM") return { ok: false, error: "Built-in pages cannot be deleted." };
  await table(r.model).delete({ where: { id } });
  refreshSite();
  return { ok: true };
}

export async function setPublished(key: string, id: number, published: boolean): Promise<SaveResult> {
  await requireUser();
  const r = getResource(key);
  if (!r?.hasStatus || !idSchema.safeParse(id).success) return { ok: false, error: "Unknown item." };
  const row = await table(r.model).findUnique({ where: { id } });
  if (!row) return { ok: false, error: "This item no longer exists." };
  if (row.kind === "SYSTEM") return { ok: false, error: "This page is always visible." };
  const data: Record<string, unknown> = { status: published ? "PUBLISHED" : "DRAFT" };
  if (r.model === "blog" && published && !row.publishedAt) data.publishedAt = new Date();
  await table(r.model).update({ where: { id }, data });
  refreshSite();
  return { ok: true };
}

export async function saveSettings(input: unknown): Promise<SaveResult> {
  await requireUser("ADMIN");
  const { data, errors } = validate(SETTINGS_FIELDS, input);
  if (!data) return { ok: false, error: "Some fields need attention.", fields: errors };
  const fields: Record<string, string> = {};
  const isEmail = (v: unknown) => z.email().safeParse(v).success;
  if (!(data.emails as string[]).every(isEmail)) fields.emails = "Check that every email address is complete.";
  if (data.notificationEmail && !isEmail(data.notificationEmail)) fields.notificationEmail = "Enter a complete email address.";
  if (!(data.phones as string[]).every((p) => /^\+?[\d\s().-]{7,}$/.test(p))) fields.phones = "Use only digits, spaces and a leading +.";
  const wa = data.whatsappNumber ? String(data.whatsappNumber).replace(/\D/g, "") : "";
  if (data.whatsappNumber && (wa.length < 11 || wa.length > 15)) fields.whatsappNumber = "Enter the full number with its country code, for example +91 and ten digits.";
  if (data.googleAnalyticsId && !/^G-[A-Z0-9]{4,20}$/.test(String(data.googleAnalyticsId))) fields.googleAnalyticsId = "This should look like G-XXXXXXXXXX.";
  if (data.googleVerification && !/^[\w-]{10,100}$/.test(String(data.googleVerification))) fields.googleVerification = "Paste only the code inside content=\"...\".";
  if (Object.keys(fields).length) return { ok: false, error: "Some fields need attention.", fields };
  await db.websiteSetting.update({ where: { id: 1 }, data });
  refreshSite();
  return { ok: true };
}

const userSchema = z.object({
  name: z.string().trim().min(1, "Enter a name.").max(120),
  email: z.email("Enter a complete email address.").max(190).transform((e) => e.toLowerCase()),
  role: z.enum(["ADMIN", "EDITOR"]),
  active: z.boolean(),
  password: z.string().max(200).refine((p) => p === "" || p.length >= MIN_PASSWORD, `Use at least ${MIN_PASSWORD} characters.`),
});

export async function saveUser(id: number | null, input: unknown): Promise<SaveResult> {
  const me = await requireUser("ADMIN");
  const parsed = userSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Some fields need attention.", fields: Object.fromEntries(parsed.error.issues.map((i) => [String(i.path[0]), i.message])) };
  const { password, ...data } = parsed.data;
  if (id === null && !password) return { ok: false, error: "Some fields need attention.", fields: { password: "Set a password for the new user." } };
  if (id === me.id && (data.role !== "ADMIN" || !data.active)) return { ok: false, error: "You cannot remove your own administrator access." };
  try {
    const passwordHash = password ? await hashPassword(password) : undefined;
    if (id === null) {
      const u = await db.adminUser.create({ data: { ...data, passwordHash: passwordHash! } });
      return { ok: true, id: u.id };
    }
    await db.adminUser.update({
      where: { id: idSchema.parse(id) },
      data: { ...data, ...(passwordHash ? { passwordHash } : {}), ...((passwordHash && id !== me.id) || !data.active ? { sessions: { deleteMany: {} } } : {}) },
    });
    revalidatePath("/admin/users");
    return { ok: true, id };
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") return { ok: false, error: "Some fields need attention.", fields: { email: "Another user has this email address." } };
    console.error("saveUser failed", e);
    return { ok: false, error: "The user could not be saved. Try again." };
  }
}

export async function deleteUser(id: number): Promise<SaveResult> {
  const me = await requireUser("ADMIN");
  if (id === me.id) return { ok: false, error: "You cannot delete your own account." };
  await db.adminUser.deleteMany({ where: { id: idSchema.parse(id) } });
  revalidatePath("/admin/users");
  return { ok: true };
}

export async function setEnquiryStatus(id: number, status: string): Promise<SaveResult> {
  await requireUser();
  if (!Object.hasOwn(ENQUIRY_STATUSES, status)) return { ok: false, error: "Unknown status." };
  const { count } = await db.enquiry.updateMany({ where: { id: idSchema.parse(id) }, data: { status: status as keyof typeof ENQUIRY_STATUSES } });
  if (!count) return { ok: false, error: "This enquiry no longer exists." };
  revalidatePath("/admin", "layout");
  return { ok: true };
}

export async function addEnquiryNote(id: number, text: string): Promise<SaveResult> {
  const me = await requireUser();
  const note = z.string().trim().min(1).max(5000).safeParse(text);
  if (!note.success) return { ok: false, error: "Write a note first (up to 5,000 characters)." };
  if (!(await db.enquiry.findUnique({ where: { id: idSchema.parse(id) }, select: { id: true } }))) return { ok: false, error: "This enquiry no longer exists." };
  await db.enquiryNote.create({ data: { enquiryId: id, authorId: me.id, text: note.data } });
  revalidatePath(`/admin/enquiries/${id}`);
  return { ok: true };
}

export async function deleteSubscriber(id: number): Promise<SaveResult> {
  await requireUser();
  await db.newsletterSubscriber.deleteMany({ where: { id: idSchema.parse(id) } });
  revalidatePath("/admin/newsletter");
  return { ok: true };
}

export async function deleteEnquiry(id: number): Promise<SaveResult> {
  await requireUser("ADMIN");
  await db.enquiry.deleteMany({ where: { id: idSchema.parse(id) } });
  revalidatePath("/admin", "layout");
  return { ok: true };
}
