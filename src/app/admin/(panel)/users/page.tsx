import Link from "next/link";
import { DeleteButton } from "@/components/admin/row-actions";
import { AdminHead, panel, td, th } from "@/components/admin/ui";
import { ButtonLink } from "@/components/ui/button";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatDateTime } from "@/lib/site";

export const metadata = { title: "Users" };

export default async function UsersPage() {
  const me = await requireUser("ADMIN");
  const users = await db.adminUser.findMany({ orderBy: { name: "asc" }, omit: { passwordHash: true } });
  return (
    <>
      <AdminHead title="Users" text="People who can sign in to this panel."><ButtonLink href="/admin/users/new">Add user</ButtonLink></AdminHead>
      <div className={`${panel} overflow-x-auto`}>
        <table className="w-full min-w-[40rem] text-[0.9375rem]">
          <thead className="border-b border-line"><tr><th className={th}>Name</th><th className={th}>Email</th><th className={th}>Role</th><th className={th}>Last sign-in</th><th className={th}><span className="sr-only">Actions</span></th></tr></thead>
          <tbody className="divide-y divide-line">
            {users.map((u) => (
              <tr key={u.id}><td className={`${td} font-medium text-navy`}>{u.name}{!u.active && <span className="block text-sm font-normal text-soft">Sign-in disabled</span>}</td><td className={td}>{u.email}</td><td className={td}>{u.role === "ADMIN" ? "Administrator" : "Editor"}</td><td className={td}>{u.lastLoginAt ? formatDateTime(u.lastLoginAt) : "Never"}</td>
                <td className={td}><div className="flex justify-end gap-5"><Link href={`/admin/users/${u.id}`} className="text-link" aria-label={`Edit ${u.name}`}>Edit</Link>{u.id !== me.id && <DeleteButton target={{ kind: "user" }} id={u.id} name={u.name} />}</div></td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
