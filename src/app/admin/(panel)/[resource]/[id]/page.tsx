import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { RecordForm, type Values } from "@/components/admin/record-form";
import { DeleteButton } from "@/components/admin/row-actions";
import { AdminHead } from "@/components/admin/ui";
import { ButtonLink, buttonClass } from "@/components/ui/button";
import type { Field } from "@/lib/admin/resources";
import { getOptions, getResource, table } from "@/lib/admin/store";
import { requireUser } from "@/lib/auth";

export async function generateMetadata({ params }: PageProps<"/admin/[resource]/[id]">): Promise<Metadata> {
  const { resource, id } = await params;
  return { title: `${id === "new" ? "Add" : "Edit"} ${getResource(resource)?.singular ?? ""}` };
}

const blank = (f: Field): unknown =>
  f.type === "checkbox" ? false : f.type === "number" ? 0 : ["images", "strings", "pairs", "faqs", "relations"].includes(f.type) ? [] : f.name === "status" ? "DRAFT" : "";

export default async function EditPage({ params, searchParams }: PageProps<"/admin/[resource]/[id]">) {
  await requireUser();
  const { resource, id: raw } = await params;
  const r = getResource(resource);
  if (!r || !/^(new|[1-9]\d{0,8})$/.test(raw)) notFound();
  const { saved, path } = await searchParams;
  const id = raw === "new" ? null : Number(raw);

  const include = {
    ...(r.fields.some((f) => f.type === "faqs") ? { faqs: { orderBy: { sortOrder: "asc" }, select: { question: true, answer: true } } } : {}),
    ...(r.fields.some((f) => f.type === "relations") ? { destinations: { select: { id: true } } } : {}),
  };
  const row = id === null ? null : await table(r.model).findUnique({ where: { id }, ...(Object.keys(include).length ? { include } : {}) });
  if (id !== null && !row) notFound();

  const fields = r.fields.filter((f) => !(row?.kind && row.kind !== "CUSTOM" && (f.name === "slug" || (f.name === "status" && row.kind === "SYSTEM"))));
  const initial: Values = Object.fromEntries(
    fields.map((f) => {
      const v = row?.[f.name];
      if (v === undefined || v === null) return [f.name, f.name === "path" && typeof path === "string" ? path : blank(f)];
      if (f.type === "relations") return [f.name, (v as { id: number }[]).map((x) => x.id)];
      return [f.name, v instanceof Date ? v.toISOString() : v];
    }),
  );
  const name = row ? String(row[r.title]) : "";
  const url = row?.status !== "PUBLISHED" ? null : r.publicPath ? `${r.publicPath}/${row.slug}` : row.kind === "CUSTOM" ? `/${row.slug}` : null;
  const back = resource === "seo-pages" ? "/admin/seo" : `/admin/${resource}`;
  return (
    <>
      <p className="mb-3"><Link href={back} className="text-link">Back to {resource === "seo-pages" ? "SEO" : r.plural.toLowerCase()}</Link></p>
      <AdminHead title={row ? name : `Add ${r.singular}`}>
        {url && <ButtonLink href={url} variant="secondary">View on website</ButtonLink>}
        {row && (row.kind === undefined || row.kind === "CUSTOM") && <DeleteButton target={{ kind: "record", resource }} id={row.id} name={name} after={back} className={buttonClass("secondary")} />}
      </AdminHead>
      {saved && <p role="status" className="mb-6 rounded-control border border-mountain/40 bg-white px-4 py-3">Created. {row?.status === "DRAFT" && "It is a draft, so it is not visible on the website yet."}</p>}
      <RecordForm key={raw} resource={resource} id={id} fields={fields} initial={initial} options={await getOptions()} />
    </>
  );
}
