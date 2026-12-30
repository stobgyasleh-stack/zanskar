import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminHead } from "@/components/admin/ui";
import { UserForm } from "@/components/admin/user-form";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";

export const metadata = { title: "User" };

export default async function UserPage({ params }: PageProps<"/admin/users/[id]">) {
  await requireUser("ADMIN");
  const { id: raw } = await params;
  if (!/^(new|[1-9]\d{0,8})$/.test(raw)) notFound();
  const user = raw === "new" ? null : await db.adminUser.findUnique({ where: { id: Number(raw) }, select: { id: true, name: true, email: true, role: true, active: true } });
  if (raw !== "new" && !user) notFound();
  return (
    <>
      <p className="mb-3"><Link href="/admin/users" className="text-link">Back to users</Link></p>
      <AdminHead title={user ? user.name : "Add user"} />
      <UserForm id={user?.id ?? null} initial={user ? { name: user.name, email: user.email, role: user.role, active: user.active } : { name: "", email: "", role: "EDITOR", active: true }} />
    </>
  );
}
