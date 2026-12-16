import { getBlogPost, getBlogPosts } from "@/lib/blog";
import { MDXRemote } from "next-mdx-remote/rsc";
import { notFound } from "next/navigation";
import { Metadata } from "next";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
import rehypeSlug from "rehype-slug";
import rehypeAutolinkHeadings from "rehype-autolink-headings";
import Link from "next/link";
import { Definition, Demo, Kbd, Output, P, Pre, Prompt, Quote, Shortcuts, Table } from "@/components/MDXComponents";
import CopyLink from "@/components/CopyLink";
import PageHead from "@/components/PageHead";
import Rows from "@/components/Rows";
import PierreSprite from "@/components/PierreSprite";
import Toc from "@/components/Toc";
import { rehypeCodeLines } from "@/lib/code-lines";

/** ```ts title="next.config.ts" → data-title on the <pre>, read by Pre for the panel header. */
function rehypeCodeTitle() {
  type Node = { tagName?: string; properties?: Record<string, unknown>; data?: { meta?: string }; children?: Node[] };
  return (tree: Node) => {
    const walk = (node: Node) => {
      const title = node.tagName === "pre" ? node.children?.[0]?.data?.meta?.match(/title="([^"]+)"/)?.[1] : undefined;
      if (title) node.properties = { ...node.properties, "data-title": title };
      node.children?.forEach(walk);
    };
    walk(tree);
  };
}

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

  const description = post.content.replace(/[#*`>\[\]]/g, "").substring(0, 160);

  return {
    title: post.title,
    description,
    openGraph: {
      title: post.title,
      description,
      type: "article",
      publishedTime: post.date,
      url: `https://zeriax.com/blog/${post.slug}`,
      images: [{ url: `/blog/${post.slug}/opengraph-image`, width: 1200, height: 630 }],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description,
      images: [`/blog/${post.slug}/opengraph-image`],
    },
  };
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
        <CopyLink />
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
      <PierreSprite />
      <Toc />
      <article className="prose">
        <MDXRemote
          source={post.content}
          options={{
            // Posts are our own files: allow props like items={[…]}; dangerous JS stays blocked.
            blockJS: false,
            mdxOptions: {
              remarkPlugins: [remarkGfm],
              rehypePlugins: [
                rehypeCodeTitle,
                rehypeHighlight,
                rehypeCodeLines,
                rehypeSlug,
                [rehypeAutolinkHeadings, { behavior: "wrap", properties: { className: ["heading-anchor"] } }],
              ],
            },
          }}
          components={{ pre: Pre, table: Table, p: P, Kbd, Shortcuts, Definition, Quote, Prompt, Demo, Output, Rows }}
        />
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
