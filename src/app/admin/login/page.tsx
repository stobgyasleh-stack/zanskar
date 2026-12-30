import Link from "next/link";
import { redirect } from "next/navigation";
import { Emblem } from "@/components/site/logo";
import { LoginForm } from "@/components/admin/auth-forms";
import { getUser } from "@/lib/auth";
import { hasDatabase } from "@/lib/db";

export const metadata = { title: "Sign in" };

export default async function LoginPage() {
  if (await getUser()) redirect("/admin");
  return (
    <main className="grid min-h-dvh place-items-center bg-mist px-4 py-12">
      <div className="w-full max-w-md">
        <div className="rounded-panel border border-line bg-white p-7 shadow-card sm:p-10">
          <Emblem size={104} className="mb-5" />
          <p className="font-display text-lg text-mountain">Zanskar Thema Tour</p>
          <h1 className="mt-1 mb-7 text-3xl">Sign in</h1>
          {hasDatabase ? <LoginForm /> : <p className="leading-relaxed text-soft">The admin panel is off because this site runs without a database. Connect a database to turn it on.</p>}
        </div>
        <p className="mt-5 text-center"><Link href="/" className="text-link">Go to the website</Link></p>
      </div>
    </main>
  );
}
