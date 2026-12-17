import { getBlogPost, getBlogPosts } from "@/lib/blog";
import { notFound } from "next/navigation";
import { Metadata } from "next";
import { pageMeta } from "@/lib/meta";
import Link from "next/link";
import CopyLink from "@/components/CopyLink";
import PostSettings from "@/components/PostSettings";
import { canEdit } from "@/lib/can-edit";
import PageHead from "@/components/PageHead";
import Toc from "@/components/Toc";

export async function generateStaticParams() {
  const posts = getBlogPosts();
  return posts.map((post) => ({
    slug: post.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata | undefined> {
  const resolvedParams = await params;
  const post = getBlogPost(resolvedParams.slug);

  if (!post) {
    return;
  }

  const description = post.description || post.content.replace(/[#*`>\[\]]/g, "").replace(/\s+/g, " ").trim().slice(0, 160);
  return pageMeta({
    title: post.title,
    description,
    path: `/blog/${post.slug}`,
    image: `/blog/${post.slug}/opengraph-image`,
    type: "article",
    publishedTime: post.date,
  });
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const resolvedParams = await params;
  const post = getBlogPost(resolvedParams.slug);

  if (!post) {
    notFound();
  }

  // Compiled by @next/mdx (plugins in next.config.ts, components in mdx-components.tsx).
  const { default: Post } = await import(`@/content/blog/${post.slug}.mdx`);

  const posts = getBlogPosts();
  const next = posts[posts.findIndex((p) => p.slug === post.slug) + 1];

  return (
    <section>
      <script
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BlogPosting",
            headline: post.title,
            datePublished: post.date,
            dateModified: post.date,
            description: post.content.substring(0, 160),
            url: `https://zeriax.com/blog/${post.slug}`,
            author: { "@type": "Person", name: "Egor Gaynutdinov" },
          }),
        }}
      />
      <div className="post-bar">
        <Link href="/blog" className="post-btn"><span aria-hidden>←</span> Writing</Link>
        <span className="post-bar-end">
          {(await canEdit()) && (
            <PostSettings slug={post.slug} meta={{ title: post.title, date: post.date, description: post.description, draft: post.draft }} />
          )}
          <CopyLink />
        </span>
      </div>
      <PageHead
        title={post.title}
        lede={
          <>
            <time dateTime={post.date}>
              {new Date(post.date).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}
            </time>
            , {post.readingTime} min read
          </>
        }
      />
      <Toc />
      <article className="prose">
        <Post />
      </article>
      {next && (
        <Link href={`/blog/${next.slug}`} className="post-next">
          <span>Next</span>
          <strong>{next.title}</strong>
        </Link>
      )}
    </section>
  );
}
