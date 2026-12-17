import type { Metadata } from "next";
import { pageMeta } from "@/lib/meta";
import NewPost from "@/components/NewPost";
import PageHead from "@/components/PageHead";
import Rows from "@/components/Rows";
import { getBlogPosts } from "@/lib/blog";

export const metadata: Metadata = pageMeta({
  title: "Writing",
  description: "Posts by Egor Gaynutdinov (zeriax).",
  path: "/blog",
});

export default function BlogPage() {
  const posts = getBlogPosts();
  return (
    <>
      <div className="blog-head">
        <PageHead title="Writing" />
        {process.env.NODE_ENV === "development" && <NewPost />}
      </div>
      {posts.length === 0 ? (
        <p className="project-section-text">Nothing here yet. Posts will show up here once they’re published.</p>
      ) : (
        <Rows
          items={posts.map((post) => ({
            name: post.draft ? <>{post.title} <span className="draft-tag">Draft</span></> : post.title,
            href: `/blog/${post.slug}`,
            meta: (
              <time dateTime={post.date}>
                {new Date(post.date).toLocaleDateString("en-GB", { month: "short", year: "numeric" })}
              </time>
            ),
          }))}
        />
      )}
    </>
  );
}
