import type { NextRequest } from "next/server";
import { enquiryWhere, readFilters } from "@/lib/admin/enquiries";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { csvResponse } from "@/lib/admin/csv";
import { ENQUIRY_KINDS, ENQUIRY_STATUSES } from "@/lib/site";

export async function GET(req: NextRequest) {
  await requireUser();
  const rows = await db.enquiry.findMany({ where: enquiryWhere(readFilters(Object.fromEntries(req.nextUrl.searchParams))), orderBy: { createdAt: "desc" }, include: { notes: { orderBy: { createdAt: "asc" } } } });
  const head = ["Type", "Name", "Phone", "Email", "Destination", "Travel date", "Travellers", "Service type", "Message", "Enquiry date", "Status", "Sent from", "Notes"];
  const body = rows.map((e) => [ENQUIRY_KINDS[e.kind], e.name, e.phone, e.email, e.destination, e.travelDate?.toISOString().slice(0, 10), e.travellers, e.serviceType, e.message, e.createdAt.toISOString(), ENQUIRY_STATUSES[e.status], e.source, e.notes.map((n) => n.text).join("\n")]);
  return csvResponse("enquiries", head, body);
}
