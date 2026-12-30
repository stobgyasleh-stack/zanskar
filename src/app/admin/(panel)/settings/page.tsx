import { RecordForm, type Values } from "@/components/admin/record-form";
import { AdminHead } from "@/components/admin/ui";
import { SETTINGS_FIELDS } from "@/lib/admin/resources";
import { requireUser } from "@/lib/auth";
import { getSettings } from "@/lib/queries";

export const metadata = { title: "Website settings" };

export default async function SettingsPage() {
  await requireUser("ADMIN");
  const s = (await getSettings()) as unknown as Values;
  return (
    <>
      <AdminHead title="Website settings" text="Business details used across the whole website." />
      <RecordForm resource="settings" id={1} fields={SETTINGS_FIELDS} initial={Object.fromEntries(SETTINGS_FIELDS.map((f) => [f.name, s[f.name] ?? ""]))} options={{ destinations: [], blogCategories: [], packages: [] }} />
    </>
  );
}
