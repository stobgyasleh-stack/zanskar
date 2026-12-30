import { Shell } from "@/components/admin/shell";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const newEnquiries = await db.enquiry.count({ where: { status: "NEW" } });
  return <Shell user={user} newEnquiries={newEnquiries}>{children}</Shell>;
}
