import { DeleteButton } from "@/components/admin/row-actions";
import { AdminHead, Pager, panel, td, th } from "@/components/admin/ui";
import { buttonClass } from "@/components/ui/button";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatDateTime } from "@/lib/site";

export const metadata = { title: "Newsletter" };
const PER_PAGE = 50;

export default async function NewsletterPage({ searchParams }: PageProps<"/admin/newsletter">) {
  await requireUser();
  const page = Math.max(1, Math.min(100000, Math.trunc(Number((await searchParams).page)) || 1));
  const [rows, total] = await Promise.all([db.newsletterSubscriber.findMany({ orderBy: { createdAt: "desc" }, skip: (page - 1) * PER_PAGE, take: PER_PAGE }), db.newsletterSubscriber.count()]);
  return (
    <>
      <AdminHead title="Newsletter" text={`${total} ${total === 1 ? "subscriber" : "subscribers"}. Export the list to use it in your email service, and delete anyone who asks to be removed.`}>
        <a href="/admin/newsletter/export" download className={buttonClass("secondary")}>Export CSV</a>
      </AdminHead>
      <div className={`${panel} overflow-x-auto`}>
        {rows.length ? (
          <table className="w-full min-w-[30rem] text-[0.9375rem]">
            <thead className="border-b border-line"><tr><th className={th}>Email</th><th className={th}>Subscribed</th><th className={th}><span className="sr-only">Actions</span></th></tr></thead>
            <tbody className="divide-y divide-line">{rows.map((s) => <tr key={s.id}><td className={td}>{s.email}</td><td className={td}>{formatDateTime(s.createdAt)}</td><td className={`${td} text-right`}><DeleteButton target={{ kind: "subscriber" }} id={s.id} name={s.email} /></td></tr>)}</tbody>
          </table>
        ) : <p className="p-8 text-soft">No subscribers yet. People can sign up at the foot of every page.</p>}
      </div>
      <Pager page={page} pages={Math.ceil(total / PER_PAGE)} href={(p) => `/admin/newsletter?page=${p}`} />
    </>
  );
}
