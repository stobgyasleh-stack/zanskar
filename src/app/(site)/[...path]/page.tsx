import type { Metadata } from "next";
import { PageHero } from "@/components/site/page-hero";
import { Markdown } from "@/components/ui/markdown";
import { asPairs } from "@/lib/content";
import { getCustomPage, notFoundOrRedirect } from "@/lib/queries";
import { buildMetadata } from "@/lib/seo";

// Serves pages added in the admin panel (including the policies), then saved
// redirects, then the 404 page. Not cached, so junk addresses never fill the cache.
export const dynamic = "force-dynamic";

const find = async (params: PageProps<"/[...path]">["params"]) => {
  const { path } = await params;
  const full = `/${path.map((p) => { try { return decodeURIComponent(p); } catch { return p; } }).join("/")}`;
  return { full, page: path.length === 1 ? await getCustomPage(path[0]) : null };
};

export async function generateMetadata({ params }: PageProps<"/[...path]">): Promise<Metadata> {
  const { full, page } = await find(params);
  if (!page) return notFoundOrRedirect(full);
  return buildMetadata({ path: full, title: page.heading, description: page.intro });
}

export default async function CustomPage({ params }: PageProps<"/[...path]">) {
  const { full, page } = await find(params);
  if (!page) return notFoundOrRedirect(full);
  return (
    <>
      <PageHero title={page.heading} intro={page.intro} image={page.image} alt={page.imageAlt ?? undefined} crumbs={[{ name: page.heading, path: full }]} slot={`hero/${page.slug}`} />
      <div className="section wrap">
        {page.body && <Markdown text={page.body} />}
        {asPairs(page.blocks).map((b, i) => <section key={i} className="mt-10"><h2 className="text-2xl">{b.title}</h2><Markdown text={b.text} className="mt-3" /></section>)}
      </div>
    </>
  );
}
