"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { saveUser } from "@/actions/admin";
import { buttonClass } from "../ui/button";

type User = { name: string; email: string; role: string; active: boolean };

export function UserForm({ id, initial }: { id: number | null; initial: User }) {
  const router = useRouter();
  const [v, setV] = useState({ ...initial, password: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [saving, setSaving] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const res = await saveUser(id, v).catch(() => ({ ok: false as const, error: "The user could not be saved. Try again.", fields: undefined }));
    setSaving(false);
    setErrors(res.ok ? {} : (res.fields ?? {}));
    if (!res.ok) return setMessage({ ok: false, text: res.error });
    if (id === null) return router.push("/admin/users");
    setV((x) => ({ ...x, password: "" }));
    setMessage({ ok: true, text: "Changes saved." });
    router.refresh();
  };
  const input = (name: "name" | "email" | "password", label: string, type: string, help?: string) => (
    <div>
      <label htmlFor={`u-${name}`} className="mb-1.5 block font-medium text-navy">{label}</label>
      <input id={`u-${name}`} type={type} autoComplete={name === "password" ? "new-password" : "off"} value={v[name]} onChange={(e) => setV({ ...v, [name]: e.target.value })} aria-invalid={!!errors[name]} className="field" />
      {errors[name] && <p className="mt-1.5 text-sm text-[#9b2c2c]">{errors[name]}</p>}
      {help && <p className="mt-1.5 text-sm text-soft">{help}</p>}
    </div>
  );
  return (
    <form onSubmit={submit} noValidate className="max-w-xl space-y-5 rounded-card border border-line bg-white p-5 sm:p-7">
      {input("name", "Name", "text")}
      {input("email", "Email", "email")}
      {input("password", id === null ? "Password" : "New password", "password", id === null ? "At least 12 characters." : "Leave empty to keep the current password.")}
      <div>
        <label htmlFor="u-role" className="mb-1.5 block font-medium text-navy">Role</label>
        <select id="u-role" value={v.role} onChange={(e) => setV({ ...v, role: e.target.value })} className="field"><option value="EDITOR">Editor</option><option value="ADMIN">Administrator</option></select>
        <p className="mt-1.5 text-sm text-soft">Editors manage content and enquiries. Administrators also manage settings and users, and can delete enquiries.</p>
      </div>
      <label className="flex min-h-10 items-center gap-3 font-medium text-navy"><input type="checkbox" className="size-4.5 accent-navy" checked={v.active} onChange={(e) => setV({ ...v, active: e.target.checked })} />Can sign in</label>
      <div className="flex flex-wrap items-center gap-4"><button type="submit" disabled={saving} className={buttonClass("primary")}>{saving ? "Saving" : "Save user"}</button><p role="status" className={message && !message.ok ? "text-[#9b2c2c]" : "text-soft"}>{message?.text}</p></div>
    </form>
  );
}
