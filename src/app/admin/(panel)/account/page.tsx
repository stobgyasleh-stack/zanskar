import { PasswordForm } from "@/components/admin/auth-forms";
import { AdminHead } from "@/components/admin/ui";
import { requireUser } from "@/lib/auth";

export const metadata = { title: "Your account" };

export default async function AccountPage() {
  const user = await requireUser();
  return <><AdminHead title="Your account" text={`Signed in as ${user.email}`} /><PasswordForm /></>;
}
