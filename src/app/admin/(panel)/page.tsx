import Link from "next/link";
import { AdminHead, Badge, panel, td, th } from "@/components/admin/ui";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { ENQUIRY_STATUSES, formatDateTime } from "@/lib/site";

export const metadata = { title: "Dashboard" };

export default async function Dashboard({ searchParams }: PageProps<"/admin">) {
  const user = await requireUser();
  const { denied } = await searchParams;
  const [packages, published, destinations, activities, posts, enquiries, fresh, recent] = await Promise.all([
    db.package.count(), db.package.count({ where: { status: "PUBLISHED" } }), db.destination.count(), db.activity.count(), db.blog.count(), db.enquiry.count(),
    db.enquiry.count({ where: { status: "NEW" } }), db.enquiry.findMany({ orderBy: { createdAt: "desc" }, take: 6 }),
  ]);
  const stats: [string, number, string][] = [
    ["New enquiries", fresh, "/admin/enquiries?status=NEW"], ["Total enquiries", enquiries, "/admin/enquiries"], ["Total packages", packages, "/admin/packages"], ["Published packages", published, "/admin/packages?status=PUBLISHED"],
    ["Destinations", destinations, "/admin/destinations"], ["Activities", activities, "/admin/activities"], ["Blog posts", posts, "/admin/blog"],
  ];
  return (
    <>
      <AdminHead title={`Welcome, ${user.name}`} />
      {denied && <p role="alert" className="mb-6 rounded-control border border-stone bg-white px-4 py-3">Only administrators can open that screen.</p>}
      <dl className={`${panel} grid grid-cols-2 overflow-hidden sm:grid-cols-4 lg:grid-cols-7`}>
        {stats.map(([label, n, href], i) => (
          <Link key={label} href={href} className={`flex flex-col-reverse justify-end gap-1 p-5 shadow-[0_0_0_0.5px_var(--color-line)] transition-colors ${i === 0 && n > 0 ? "bg-navy text-white hover:bg-mountain" : "hover:bg-mist"}`}>
            <dt className={`text-sm ${i === 0 && n > 0 ? "text-white/85" : "text-soft"}`}>{label}</dt><dd className="font-display text-3xl">{n}</dd>
          </Link>
        ))}
      </dl>
      <div className="mt-10 mb-4 flex items-center justify-between gap-4"><h2 className="text-2xl">Recent enquiries</h2><Link href="/admin/enquiries" className="text-link">View all</Link></div>
      <div className={`${panel} overflow-x-auto`}>
        {recent.length ? (
          <table className="w-full min-w-[40rem] text-[0.9375rem]">
            <thead className="border-b border-line"><tr><th className={th}>Name</th><th className={th}>Destination</th><th className={th}>Service</th><th className={th}>Received</th><th className={th}>Status</th></tr></thead>
            <tbody className="divide-y divide-line">{recent.map((e) => <tr key={e.id}><td className={td}><Link href={`/admin/enquiries/${e.id}`} className="text-link">{e.name}</Link></td><td className={td}>{e.destination ?? "Not sure yet"}</td><td className={td}>{e.serviceType ?? "Not sure yet"}</td><td className={`${td} whitespace-nowrap`}>{formatDateTime(e.createdAt)}</td><td className={td}><Badge value={e.status} label={ENQUIRY_STATUSES[e.status]} /></td></tr>)}</tbody>
          </table>
        ) : <p className="p-8 text-soft">No enquiries yet. They will appear here as soon as someone uses a form on the website.</p>}
      </div>
    </>
  );
}
