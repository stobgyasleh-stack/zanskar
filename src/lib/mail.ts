import "server-only";
import nodemailer from "nodemailer";
import type { Enquiry } from "@/generated/prisma/client";
import { smtpConfig } from "./delivery";
import { SITE_URL, formatDate } from "./site";

export async function sendEnquiryEmail(enquiry: Enquiry, to: string[]) {
  const smtp = smtpConfig();
  if (!smtp || to.length === 0) {
    console.warn(`Enquiry ${enquiry.id} stored. Email skipped: SMTP is not configured.`);
    return;
  }
  const transport = nodemailer.createTransport({
    host: smtp.host,
    port: smtp.port,
    secure: smtp.port === 465,
    auth: smtp.auth,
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
    from: smtp.from,
    to,
    ...(enquiry.email ? { replyTo: { name: enquiry.name, address: enquiry.email } } : {}),
    subject: `${enquiry.kind === "BOOKING" ? "Booking request" : "New enquiry"} from ${enquiry.name.replace(/[\r\n]+/g, " ")}`,
    text: `${lines.filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join("\n")}\n\n${enquiry.message}${enquiry.id ? `\n\nOpen in admin: ${SITE_URL}/admin/enquiries/${enquiry.id}` : ""}`,
  });
}
