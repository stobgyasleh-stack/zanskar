import "server-only";
import type { EnquiryKind, EnquiryStatus, Prisma } from "@/generated/prisma/client";
import { ENQUIRY_KINDS, ENQUIRY_STATUSES } from "../site";

export type EnquiryFilters = { q: string; kind: string; status: string; service: string; destination: string; from: string; to: string };
type Params = Record<string, string | string[] | undefined>;

export function readFilters(sp: Params): EnquiryFilters {
  const s = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string).trim().slice(0, 160) : "");
  const date = (k: string) => (/^\d{4}-\d{2}-\d{2}$/.test(s(k)) && !Number.isNaN(Date.parse(s(k))) ? s(k) : "");
  return { q: s("q"), kind: Object.hasOwn(ENQUIRY_KINDS, s("kind")) ? s("kind") : "", status: Object.hasOwn(ENQUIRY_STATUSES, s("status")) ? s("status") : "", service: s("service"), destination: s("destination"), from: date("from"), to: date("to") };
}

/** Dates are whole days in India, where the office works. */
export function enquiryWhere(f: EnquiryFilters): Prisma.EnquiryWhereInput {
  const start = f.from ? new Date(`${f.from}T00:00:00+05:30`) : undefined;
  const end = f.to ? new Date(+new Date(`${f.to}T00:00:00+05:30`) + 86_400_000) : undefined;
  return {
    ...(f.kind ? { kind: f.kind as EnquiryKind } : {}),
    ...(f.status ? { status: f.status as EnquiryStatus } : {}),
    ...(f.service ? { serviceType: f.service } : {}),
    ...(f.destination ? { destination: f.destination } : {}),
    ...(start || end ? { createdAt: { gte: start, lt: end } } : {}),
    ...(f.q ? { OR: ["name", "email", "phone", "message"].map((k) => ({ [k]: { contains: f.q } })) } : {}),
  };
}
