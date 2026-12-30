import Link from "next/link";
import { notFound } from "next/navigation";
import { NoteForm, StatusSelect } from "@/components/admin/enquiry-tools";
import { DeleteButton } from "@/components/admin/row-actions";
import { AdminHead, panel } from "@/components/admin/ui";
import { buttonClass } from "@/components/ui/button";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { ENQUIRY_KINDS, formatDate, formatDateTime, telHref } from "@/lib/site";

export const metadata = { title: "Enquiry" };

export default async function EnquiryPage({ params }: PageProps<"/admin/enquiries/[id]">) {
  const user = await requireUser();
  const { id } = await params;
  if (!/^[1-9]\d{0,8}$/.test(id)) notFound();
  const e = await db.enquiry.findUnique({ where: { id: Number(id) }, include: { notes: { orderBy: { createdAt: "desc" }, include: { author: { select: { name: true } } } } } });
  if (!e) notFound();
  const facts: [string, React.ReactNode][] = [
    ["Type", ENQUIRY_KINDS[e.kind]],
    ["Phone", <a key="p" href={telHref(e.phone)} className="text-link">{e.phone}</a>], ["Email", e.email ? <a key="e" href={`mailto:${e.email}`} className="text-link break-all">{e.email}</a> : "Not given"],
    ["Destination", e.destination ?? "Not sure yet"], ["Service", e.serviceType ?? "Not sure yet"], ["Travel date", e.travelDate ? formatDate(e.travelDate) : "Not given"],
    ["Travellers", e.travellers ?? "Not given"], ["Received", formatDateTime(e.createdAt)], ["Sent from", e.source ?? "Website"],
  ];
  return (
    <>
      <p className="mb-3"><Link href="/admin/enquiries" className="text-link">Back to enquiries</Link></p>
      <AdminHead title={e.name}>{user.role === "ADMIN" && <DeleteButton target={{ kind: "enquiry" }} id={e.id} name={`Enquiry from ${e.name}`} after="/admin/enquiries" className={buttonClass("secondary")} />}</AdminHead>
      <div className="grid items-start gap-6 lg:grid-cols-[1fr_20rem]">
        <div className={`${panel} p-5 sm:p-7`}>
          <dl className="grid gap-x-8 gap-y-5 sm:grid-cols-2">{facts.map(([k, v]) => <div key={k}><dt className="text-sm text-soft">{k}</dt><dd className="mt-0.5 text-navy">{v}</dd></div>)}</dl>
          <h2 className="mt-8 border-t border-line pt-6 text-xl">Message</h2>
          <p className="mt-3 leading-relaxed break-words whitespace-pre-wrap">{e.message || "No message"}</p>
        </div>
        <div className="space-y-6">
          <div className={`${panel} p-5`}><h2 className="mb-3 text-xl">Status</h2><StatusSelect id={e.id} status={e.status} label="Status" /></div>
          <div className={`${panel} p-5`}>
            <h2 className="mb-3 text-xl">Internal notes</h2>
            <NoteForm id={e.id} />
            {e.notes.length > 0 && <ul className="mt-6 space-y-4 border-t border-line pt-5">{e.notes.map((n) => <li key={n.id}><p className="leading-relaxed break-words whitespace-pre-wrap">{n.text}</p><p className="mt-1 text-sm text-soft">{n.author?.name ?? "Former user"}, {formatDateTime(n.createdAt)}</p></li>)}</ul>}
          </div>
        </div>
      </div>
    </>
  );
}
