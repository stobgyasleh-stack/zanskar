import Link from "next/link";
import { AdminHead, Badge, panel, td, th } from "@/components/admin/ui";
import { ButtonLink } from "@/components/ui/button";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";

export const metadata = { title: "SEO management" };

const LISTED = ["/", "/about", "/destinations", "/packages", "/offers", "/activities", "/trekking", "/transfers", "/gallery", "/blog", "/contact", "/faq"];
type Row = { path: string; title: string | null; description: string | null; edit: string; draft?: boolean; note?: string };

function Table({ title, rows }: { title: string; rows: Row[] }) {
  if (!rows.length) return null;
  const missing = (t: string) => <span className="text-soft">{t}</span>;
  return (
    <section className="mb-10">
      <h2 className="mb-3 text-xl">{title}</h2>
      <div className={`${panel} overflow-x-auto`}>
        <table className="w-full min-w-[46rem] table-fixed text-[0.9375rem]">
          <thead className="border-b border-line"><tr><th className={`${th} w-1/4`}>Page</th><th className={th}>Title</th><th className={`${th} w-1/3`}>Description</th><th className={`${th} w-20`}><span className="sr-only">Actions</span></th></tr></thead>
          <tbody className="divide-y divide-line">
            {rows.map((r) => (
              <tr key={r.path}><td className={`${td} break-words`}>{r.path}{r.draft && <span className="mt-1 block"><Badge value="DRAFT" label="Draft" /></span>}{r.note && <span className="mt-1 block text-sm text-soft">{r.note}</span>}</td>
                <td className={td}>{r.title ?? missing("Automatic, from the name")}</td><td className={td}>{r.description ?? missing("Automatic, from the short description")}</td>
                <td className={td}><Link href={r.edit} className="text-link" aria-label={`Edit SEO for ${r.path}`}>Edit</Link></td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default async function SeoPage() {
  await requireUser();
  const select = { id: true, slug: true, status: true, seoTitle: true, seoDescription: true } as const;
  const [settings, custom, destinations, packages, activities, treks, posts] = await Promise.all([
    db.sEOSetting.findMany(), db.websitePage.findMany({ where: { kind: "CUSTOM" }, select: { slug: true } }),
    db.destination.findMany({ select }), db.package.findMany({ select }), db.activity.findMany({ select }), db.trek.findMany({ select }), db.blog.findMany({ select }),
  ]);
  const map = new Map(settings.map((s) => [s.path, s]));
  const paths = [...new Set([...LISTED, ...custom.map((c) => `/${c.slug}`), ...map.keys()])];
  const items = (base: string, admin: string, rows: typeof destinations): Row[] => rows.map((r) => ({ path: `${base}/${r.slug}`, title: r.seoTitle, description: r.seoDescription, edit: `/admin/${admin}/${r.id}#w-seoTitle`, draft: r.status === "DRAFT" }));
  return (
    <>
      <AdminHead title="SEO management" text="How each page appears in search results and when shared. The sitemap and robots.txt update by themselves."><ButtonLink href="/admin/redirects" variant="secondary">Redirects</ButtonLink></AdminHead>
      <Table title="Standard pages" rows={paths.map((path) => { const s = map.get(path); return { path, title: s?.title ?? null, description: s?.description ?? null, edit: s ? `/admin/seo-pages/${s.id}` : `/admin/seo-pages/new?path=${encodeURIComponent(path)}`, note: s?.noindex ? "Hidden from search engines" : undefined }; })} />
      <Table title="Destinations" rows={items("/destinations", "destinations", destinations)} />
      <Table title="Packages" rows={items("/packages", "packages", packages)} />
      <Table title="Activities" rows={items("/activities", "activities", activities)} />
      <Table title="Treks" rows={items("/trekking", "trekking", treks)} />
      <Table title="Blog articles" rows={items("/blog", "blog", posts)} />
    </>
  );
}
