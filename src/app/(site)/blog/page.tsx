import type { Metadata } from "next";
import Link from "next/link";
import { PostCard } from "@/components/site/cards";
import { PageHero } from "@/components/site/page-hero";
import { EmptyState } from "@/components/site/sections";
import { buttonClass } from "@/components/ui/button";
import { getBlogCategories, getPage, getPosts } from "@/lib/queries";
import { buildMetadata } from "@/lib/seo";

const read = async (sp: PageProps<"/blog">["searchParams"]) => {
  const { category, tag, page } = await sp;
  const n = Number(page);
  return { category: typeof category === "string" ? category : undefined, tag: typeof tag === "string" ? tag : undefined, page: Number.isInteger(n) && n > 0 && n < 10000 ? n : 1 };
};
const href = (q: { category?: string; tag?: string; page?: number }) => {
  const s = new URLSearchParams(Object.entries(q).filter(([k, v]) => v && !(k === "page" && v === 1)).map(([k, v]) => [k, String(v)])).toString();
  return s ? `/blog?${s}` : "/blog";
};

export async function generateMetadata({ searchParams }: PageProps<"/blog">): Promise<Metadata> {
  const [p, q] = await Promise.all([getPage("blog"), read(searchParams)]);
  return buildMetadata({ path: "/blog", title: p.heading, description: p.intro, canonical: q.page > 1 && !q.category && !q.tag ? href({ page: q.page }) : undefined });
}

export default async function BlogPage({ searchParams }: PageProps<"/blog">) {
  const q = await read(searchParams);
  const [p, { posts, pages }, categories] = await Promise.all([getPage("blog"), getPosts(q), getBlogCategories()]);
  const chip = (on: boolean) => `inline-flex min-h-11 items-center rounded-control border px-4 text-[0.9375rem] transition-colors ${on ? "border-navy bg-navy text-white" : "border-line hover:border-mountain"}`;
  return (
    <>
      <PageHero title={p.heading} intro={p.intro} image={p.image} alt={p.imageAlt ?? undefined} crumbs={[{ name: "Travel Blog", path: "/blog" }]} slot="hero/blog" />
      <section className="section wrap">
        {categories.length > 0 && (
          <nav aria-label="Article categories" className="-mx-5 mb-7 flex gap-2.5 overflow-x-auto px-5 py-1 [scrollbar-width:none] sm:mx-0 sm:mb-9 sm:flex-wrap sm:px-0 [&::-webkit-scrollbar]:hidden [&>a]:shrink-0 [&>a]:whitespace-nowrap">
            <Link href="/blog" className={chip(!q.category && !q.tag)}>All articles</Link>
            {categories.map((c) => <Link key={c.id} href={href({ category: c.slug })} className={chip(q.category === c.slug)}>{c.name}</Link>)}
          </nav>
        )}
        {q.tag && <p className="mb-8 text-soft">Articles tagged “{q.tag}”. <Link href="/blog" className="text-link">Show all</Link></p>}
        {posts.length ? <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">{posts.map((x) => <PostCard key={x.id} p={x} level="h2" />)}</div>
          : q.category || q.tag || q.page > 1 ? <EmptyState title="No articles here" text="Try another category, or go back to all articles." action={{ href: "/blog", label: "All articles" }} />
          : <EmptyState title="The first articles are being written" text="We will share notes on places, seasons and planning here. If you have a question now, ask us directly." action={{ href: "/contact", label: "Ask a question" }} />}
        {pages > 1 && (
          <nav aria-label="Pages" className="mt-14 flex items-center justify-between gap-4">
            {q.page > 1 ? <Link href={href({ ...q, page: q.page - 1 })} className={buttonClass("secondary")}>Newer articles</Link> : <span />}
            <span className="text-soft">Page {q.page} of {pages}</span>
            {q.page < pages ? <Link href={href({ ...q, page: q.page + 1 })} className={buttonClass("secondary")}>Older articles</Link> : <span />}
          </nav>
        )}
      </section>
    </>
  );
}
