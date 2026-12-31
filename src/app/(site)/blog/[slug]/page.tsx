import type { Metadata } from "next";
import Link from "next/link";
import { PostCard } from "@/components/site/cards";
import { PageHero } from "@/components/site/page-hero";
import { EnquiryCta, SectionHead } from "@/components/site/sections";
import { JsonLd } from "@/components/ui/json-ld";
import { Markdown } from "@/components/ui/markdown";
import { asStrings } from "@/lib/content";
import { resolveImage } from "@/lib/images";
import { getPost, getPosts, getRelatedPosts, getSettings, notFoundOrRedirect } from "@/lib/queries";
import { buildMetadata, publisherRef } from "@/lib/seo";
import { absoluteUrl, formatDate } from "@/lib/site";

export const generateStaticParams = async () => (await getPosts()).posts.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = await getPost(slug);
  if (!p) return notFoundOrRedirect(`/blog/${slug}`);
  return buildMetadata({ path: `/blog/${slug}`, title: p.seoTitle || p.title, exactTitle: !!p.seoTitle, description: p.seoDescription || p.excerpt, canonical: p.canonicalUrl, image: resolveImage(p.image, `blog/${slug}`), article: { publishedTime: p.publishedAt?.toISOString(), modifiedTime: p.updatedAt.toISOString(), author: p.author } });
}

export default async function PostPage({ params }: PageProps<"/blog/[slug]">) {
  const { slug } = await params;
  const p = await getPost(slug);
  if (!p) return notFoundOrRedirect(`/blog/${slug}`);
  const [related, s] = await Promise.all([getRelatedPosts(p.id, p.categoryId), getSettings()]);
  const image = resolveImage(p.image, `blog/${slug}`);
  const tags = asStrings(p.tags);
  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "Article", headline: p.title, description: p.excerpt, datePublished: p.publishedAt?.toISOString(), dateModified: p.updatedAt.toISOString(), author: p.author === s.companyName ? publisherRef : { "@type": "Person", name: p.author }, publisher: publisherRef, mainEntityOfPage: absoluteUrl(`/blog/${slug}`), ...(image ? { image: absoluteUrl(image) } : {}) }} />
      <article>
        <PageHero title={p.title} image={p.image} alt={p.imageAlt ?? undefined} slot={`blog/${slug}`} tall crumbs={[{ name: "Travel Blog", path: "/blog" }, { name: p.title, path: `/blog/${slug}` }]}>
          <p className="mt-5 text-white/85">By {p.author}{p.publishedAt && <>, <time dateTime={p.publishedAt.toISOString()}>{formatDate(p.publishedAt)}</time></>}{p.category && <> in <Link href={`/blog?category=${p.category.slug}`} className="underline underline-offset-4">{p.category.name}</Link></>}</p>
        </PageHero>
        <div className="mx-auto max-w-[760px] px-5 py-14 sm:px-8 md:py-20">
          <p className="mb-8 font-display text-xl leading-relaxed text-navy sm:text-2xl">{p.excerpt}</p>
          <Markdown text={p.content} className="text-[1.0625rem]" />
          {tags.length > 0 && <ul aria-label="Tags" className="mt-12 flex flex-wrap gap-2.5 border-t border-line pt-7">{tags.map((t) => <li key={t}><Link href={`/blog?tag=${encodeURIComponent(t)}`} className="inline-block rounded-control bg-mist px-3.5 py-2 text-sm hover:text-mountain">{t}</Link></li>)}</ul>}
        </div>
      </article>
      {related.length > 0 && <section className="wrap pb-11 md:pb-14"><SectionHead title="Related articles" /><div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">{related.map((x) => <PostCard key={x.id} p={x} />)}</div></section>}
      <EnquiryCta />
    </>
  );
}
