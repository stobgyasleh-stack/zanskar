"use server";

import { after } from "next/server";
import type { Enquiry } from "@/generated/prisma/client";
import { db, hasDatabase } from "@/lib/db";
import { canReceive } from "@/lib/delivery";
import { bookingSchema, enquirySchema, quickSchema, type EnquiryInput } from "@/lib/enquiry-schema";
import { sendEnquiryEmail } from "@/lib/mail";
import { getSettings } from "@/lib/queries";
import { clientKey, rateLimit } from "@/lib/rate-limit";

type Result = { ok: true } | { ok: false; error: string; fields?: Partial<Record<keyof EnquiryInput, string>> };

export async function submitEnquiry(input: EnquiryInput, meta: { source: string; website: string; elapsed: number; booking?: boolean; quick?: boolean }): Promise<Result> {
  // Bots fill the hidden field or submit instantly. Answer as if it worked, so they learn nothing.
  if (meta?.website) return { ok: true };
  if (typeof meta?.elapsed !== "number" || meta.elapsed < 2000)
    return { ok: false, error: "That was very quick. Please wait a moment and send it again." };

  const parsed = (meta.booking ? bookingSchema : meta.quick ? quickSchema : enquirySchema).safeParse(input);
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const i of parsed.error.issues) fields[String(i.path[0])] ??= i.message;
    return { ok: false, error: "Check the highlighted fields and send again.", fields };
  }

  if (!(await rateLimit(`enquiry:${await clientKey()}`, 5, 3600)))
    return { ok: false, error: "You have sent several enquiries in the last hour. Please try later, or call us." };

  const v = parsed.data;
  const data = {
    kind: meta.booking === true ? "BOOKING" as const : "ENQUIRY" as const,
    name: v.name,
    phone: v.phone,
    email: v.email,
    message: v.message,
    destination: v.destination || null,
    serviceType: v.serviceType || null,
    travelDate: v.travelDate ? new Date(`${v.travelDate}T00:00:00Z`) : null,
    travellers: v.travellers ? Number(v.travellers) : null,
    source: String(meta.source ?? "").slice(0, 255) || null,
  };
  const email = async (enquiry: Enquiry) => {
    const s = await getSettings();
    await sendEnquiryEmail(enquiry, process.env.ENQUIRY_TO ? [process.env.ENQUIRY_TO] : s.notificationEmail ? [s.notificationEmail] : s.emails);
  };

  // Without a database the email is the only copy, so the visitor must know if it fails.
  if (!hasDatabase) {
    try {
      if (!canReceive()) throw new Error("There is no database and SMTP is not configured.");
      const now = new Date();
      await email({ id: 0, status: "NEW", createdAt: now, updatedAt: now, ...data });
      return { ok: true };
    } catch (e) {
      console.error("Enquiry could not be delivered:", e);
      return { ok: false, error: "Your enquiry could not be sent. Please call us or use WhatsApp." };
    }
  }

  const enquiry = await db.enquiry.create({ data });

  // The enquiry is safe in the database, so a mail problem must not fail the request.
  after(async () => {
    try {
      await email(enquiry);
    } catch (e) {
      console.error(`Email for enquiry ${enquiry.id} failed:`, e);
    }
  });
  return { ok: true };
}
