import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DeleteButton, PublishToggle } from "@/components/admin/row-actions";
import { AdminHead, Badge, Pager, panel, td, th } from "@/components/admin/ui";
import { ButtonLink, buttonClass } from "@/components/ui/button";
import { baseWhere, getResource, table } from "@/lib/admin/store";
import { requireUser } from "@/lib/auth";

const PER_PAGE = 25;

export async function generateMetadata({ params }: PageProps<"/admin/[resource]">): Promise<Metadata> {
  return { title: getResource((await params).resource)?.plural ?? "Not found" };
}

export default async function ListPage({ params, searchParams }: PageProps<"/admin/[resource]">) {
  await requireUser();
  const { resource } = await params;
  const r = getResource(resource);
  if (!r) notFound();
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim().slice(0, 100) : "";
  const status = sp.status === "PUBLISHED" || sp.status === "DRAFT" ? sp.status : "";
  const page = Math.max(1, Math.min(100000, Math.trunc(Number(sp.page)) || 1));
  const where = { ...baseWhere(r), ...(q ? { OR: r.search.map((f) => ({ [f]: { contains: q } })) } : {}), ...(status && r.hasStatus ? { status } : {}) };
  const [rows, total] = await Promise.all([table(r.model).findMany({ where, orderBy: r.orderBy, skip: (page - 1) * PER_PAGE, take: PER_PAGE }), table(r.model).count({ where })]);
  const select = r.fields.find((f) => f.name === r.subtitle);
  const sub = (v: unknown) => (select?.type === "select" ? select.options[String(v)] : String(v ?? ""));
  const publicUrl = (row: Record<string, unknown>) => (row.status !== "PUBLISHED" ? null : r.publicPath ? `${r.publicPath}/${row.slug}` : row.kind === "CUSTOM" ? `/${row.slug}` : null);

  return (
    <>
      <AdminHead title={r.plural} text={r.description}>
        {resource === "blog" && <ButtonLink href="/admin/blog-categories" variant="secondary">Categories</ButtonLink>}
        {resource === "blog-categories" && <ButtonLink href="/admin/blog" variant="secondary">Articles</ButtonLink>}
        <ButtonLink href={`/admin/${resource}/new`}>Add {r.singular}</ButtonLink>
      </AdminHead>
      <form className="mb-5 flex flex-wrap gap-2.5">
        <input type="search" name="q" defaultValue={q} aria-label={`Search ${r.plural.toLowerCase()}`} placeholder="Search" className="field max-w-xs" />
        {r.hasStatus && <select name="status" defaultValue={status} aria-label="Visibility" className="field w-auto"><option value="">All</option><option value="PUBLISHED">Published</option><option value="DRAFT">Draft</option></select>}
        <button type="submit" className={buttonClass("secondary")}>Search</button>
      </form>
      <div className={`${panel} overflow-x-auto`}>
        {rows.length ? (
          <table className="w-full min-w-[38rem] text-[0.9375rem]">
            <thead className="border-b border-line"><tr>{r.model === "galleryImage" && <th className={th}>Image</th>}<th className={th}>Name</th>{r.subtitle && <th className={th}>Details</th>}{r.hasStatus && <th className={th}>Visibility</th>}<th className={th}><span className="sr-only">Actions</span></th></tr></thead>
            <tbody className="divide-y divide-line">
              {rows.map((row) => {
                const name = String(row[r.title]);
                const url = publicUrl(row);
                const live = row.status === "PUBLISHED";
                return (
                  <tr key={row.id}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {r.model === "galleryImage" && <td className={td}><img src={String(row.image)} alt="" loading="lazy" className="h-14 w-20 rounded-md bg-mist object-cover" /></td>}
                    <td className={`${td} max-w-sm`}><Link href={`/admin/${resource}/${row.id}`} className="font-medium text-navy hover:underline">{name}</Link></td>
                    {r.subtitle && <td className={`${td} max-w-xs text-soft`}>{sub(row[r.subtitle])}</td>}
                    {r.hasStatus && <td className={td}><Badge value={String(row.status)} label={live ? "Published" : "Draft"} /></td>}
                    <td className={td}>
                      <div className="flex justify-end gap-5 whitespace-nowrap">
                        {url && <Link href={url} target="_blank" className="text-link" aria-label={`View ${name} on the website`}>View</Link>}
                        <Link href={`/admin/${resource}/${row.id}`} className="text-link" aria-label={`Edit ${name}`}>Edit</Link>
                        {r.hasStatus && row.kind !== "SYSTEM" && <PublishToggle resource={resource} id={row.id} published={live} name={name} />}
                        {(row.kind === undefined || row.kind === "CUSTOM") && <DeleteButton target={{ kind: "record", resource }} id={row.id} name={name} />}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : <p className="p-8 text-soft">{q || status ? "Nothing matches your search." : `Nothing here yet. Use “Add ${r.singular}” to create the first one.`}</p>}
      </div>
      <Pager page={page} pages={Math.ceil(total / PER_PAGE)} href={(p) => `/admin/${resource}?${new URLSearchParams({ q, status, page: String(p) })}`} />
    </>
  );
}
