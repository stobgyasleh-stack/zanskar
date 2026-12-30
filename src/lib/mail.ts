import "server-only";
import nodemailer from "nodemailer";
import type { Enquiry } from "@/generated/prisma/client";
import { SITE_URL, formatDate } from "./site";

export async function sendEnquiryEmail(enquiry: Enquiry, to: string[]) {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD, SMTP_FROM } = process.env;
  if (!SMTP_HOST || !SMTP_FROM || to.length === 0) {
    console.warn(`Enquiry ${enquiry.id} saved. Email skipped: SMTP is not configured.`);
    return;
  }
  const port = Number(SMTP_PORT || 587);
  const transport = nodemailer.createTransport({
    host: SMTP_HOST,
    port,
    secure: port === 465,
    auth: SMTP_USER ? { user: SMTP_USER, pass: SMTP_PASSWORD } : undefined,
  });
  const lines: [string, string | number | null][] = [
    ["Name", enquiry.name],
    ["Phone", enquiry.phone],
    ["Email", enquiry.email],
    ["Destination", enquiry.destination],
    ["Service", enquiry.serviceType],
    ["Travel date", enquiry.travelDate && formatDate(enquiry.travelDate)],
    ["Travellers", enquiry.travellers],
    ["Sent from", enquiry.source],
  ];
  await transport.sendMail({
    from: SMTP_FROM,
    to,
    ...(enquiry.email ? { replyTo: { name: enquiry.name, address: enquiry.email } } : {}),
    subject: `${enquiry.kind === "BOOKING" ? "Booking request" : "New enquiry"} from ${enquiry.name.replace(/[\r\n]+/g, " ")}`,
    text: `${lines.filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join("\n")}\n\n${enquiry.message}\n\nOpen in admin: ${SITE_URL}/admin/enquiries/${enquiry.id}`,
  });
}
