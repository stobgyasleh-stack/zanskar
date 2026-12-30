import "server-only";
import { hasDatabase } from "./db";

/** Mail server details, or null when email is not set up. For Gmail, SMTP_USER and an app password are enough. */
export function smtpConfig() {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD, SMTP_FROM } = process.env;
  const gmail = !!SMTP_USER?.trim().toLowerCase().endsWith("@gmail.com") && (!SMTP_HOST || SMTP_HOST === "smtp.gmail.com");
  const host = SMTP_HOST || (gmail ? "smtp.gmail.com" : "");
  // Google shows app passwords in groups of four letters. The spaces are not part of the password.
  const pass = gmail ? SMTP_PASSWORD?.replace(/\s/g, "") : SMTP_PASSWORD;
  const from = SMTP_FROM || (gmail ? `Zanskar Thema Tour <${SMTP_USER!.trim()}>` : "");
  if (!host || !from || (SMTP_USER && !pass)) return null;
  return { host, port: Number(SMTP_PORT || 587), from, auth: SMTP_USER ? { user: SMTP_USER.trim(), pass } : undefined };
}

/** False when an enquiry could be neither stored nor emailed. The forms then send it by WhatsApp. */
export const canReceive = () => hasDatabase || !!smtpConfig();
