import Link from "next/link";
import { StatusSelect } from "@/components/admin/enquiry-tools";
import { AdminHead, Pager, panel, td, th } from "@/components/admin/ui";
import { buttonClass } from "@/components/ui/button";
import { enquiryWhere, readFilters } from "@/lib/admin/enquiries";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { ENQUIRY_KINDS, ENQUIRY_STATUSES, formatDate, formatDateTime, SERVICES } from "@/lib/site";

export const metadata = { title: "Enquiries" };
const PER_PAGE = 25;

export default async function EnquiriesPage({ searchParams }: PageProps<"/admin/enquiries">) {
  await requireUser();
  const sp = await searchParams;
  const f = readFilters(sp);
  const page = Math.max(1, Math.min(100000, Math.trunc(Number(sp.page)) || 1));
  const where = enquiryWhere(f);
  const [rows, total, destinations] = await Promise.all([
    db.enquiry.findMany({ where, orderBy: { createdAt: "desc" }, skip: (page - 1) * PER_PAGE, take: PER_PAGE }), db.enquiry.count({ where }), db.destination.findMany({ orderBy: { sortOrder: "asc" }, select: { name: true } }),
  ]);
  const active = Object.entries(f).filter(([, v]) => v);
  const query = new URLSearchParams(active).toString();
  const label = "mb-1 block text-sm text-soft";
  return (
    <>
      <AdminHead title="Enquiries" text={`${total} ${total === 1 ? "enquiry" : "enquiries"}${active.length ? ` ${total === 1 ? "matches" : "match"} these filters` : ""}`}>
        <a href={`/admin/enquiries/export${query ? `?${query}` : ""}`} download className={buttonClass("secondary")}>Export CSV</a>
      </AdminHead>
      <form className={`${panel} mb-6 grid grid-cols-2 items-end gap-3 p-4 md:grid-cols-4`}>
        <div className="col-span-2 md:col-span-1"><label htmlFor="q" className={label}>Search</label><input id="q" type="search" name="q" defaultValue={f.q} placeholder="Name, phone, email" className="field" /></div>
        <div className="max-md:col-span-2"><label htmlFor="kind" className={label}>Type</label><select id="kind" name="kind" defaultValue={f.kind} className="field"><option value="">All</option>{Object.entries(ENQUIRY_KINDS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
        <div><label htmlFor="status" className={label}>Status</label><select id="status" name="status" defaultValue={f.status} className="field"><option value="">All</option>{Object.entries(ENQUIRY_STATUSES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
        <div><label htmlFor="destination" className={label}>Destination</label><select id="destination" name="destination" defaultValue={f.destination} className="field"><option value="">All</option>{destinations.map((d) => <option key={d.name}>{d.name}</option>)}</select></div>
        <div><label htmlFor="service" className={label}>Service</label><select id="service" name="service" defaultValue={f.service} className="field"><option value="">All</option>{SERVICES.map((d) => <option key={d}>{d}</option>)}</select></div>
        <div className="max-md:order-1"><label htmlFor="from" className={label}>Received from</label><input id="from" type="date" name="from" defaultValue={f.from} className="field" /></div>
        <div className="max-md:order-1"><label htmlFor="to" className={label}>Received to</label><input id="to" type="date" name="to" defaultValue={f.to} className="field" /></div>
        <div className="flex items-center gap-4 max-md:order-2 max-md:col-span-2"><button type="submit" className={buttonClass("primary")}>Filter</button>{active.length > 0 && <Link href="/admin/enquiries" className="text-link">Clear</Link>}</div>
      </form>
      <div className={`${panel} overflow-x-auto`}>
        {rows.length ? (
          <table className="w-full min-w-[74rem] text-[0.9375rem]">
            <thead className="border-b border-line"><tr>{["Name", "Contact", "Destination", "Service", "Travel date", "Travellers", "Received", "Status"].map((h) => <th key={h} className={th}>{h}</th>)}</tr></thead>
            <tbody className="divide-y divide-line">
              {rows.map((e) => (
                <tr key={e.id}>
                  <td className={`${td} min-w-52 max-w-64`}><Link href={`/admin/enquiries/${e.id}`} className="text-link">{e.name}</Link>{e.kind === "BOOKING" && <span className="mt-1 block w-fit rounded-md bg-stone/35 px-2 text-sm text-navy">Booking request</span>}<span className="mt-1 line-clamp-2 text-sm text-soft">{e.message}</span></td>
                  <td className={td}><span className="block whitespace-nowrap">{e.phone}</span><span className="text-soft">{e.email}</span></td>
                  <td className={td}>{e.destination ?? "Not sure yet"}</td><td className={td}>{e.serviceType ?? "Not sure yet"}</td>
                  <td className={`${td} whitespace-nowrap`}>{e.travelDate ? formatDate(e.travelDate) : "Not given"}</td><td className={td}>{e.travellers ?? "Not given"}</td>
                  <td className={`${td} whitespace-nowrap`}>{formatDateTime(e.createdAt)}</td><td className={td}><StatusSelect id={e.id} status={e.status} label={`Status of enquiry from ${e.name}`} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : <p className="p-8 text-soft">{active.length ? "No enquiries match these filters." : "No enquiries yet. They will appear here as soon as someone uses a form on the website."}</p>}
      </div>
      <Pager page={page} pages={Math.ceil(total / PER_PAGE)} href={(p) => `/admin/enquiries?${new URLSearchParams([...active, ["page", String(p)]])}`} />
    </>
  );
}
