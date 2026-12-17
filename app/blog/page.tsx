import type { Metadata } from "next";
import NewPost from "@/components/NewPost";
import PageHead from "@/components/PageHead";
import Rows from "@/components/Rows";
import { getBlogPosts } from "@/lib/blog";

export const metadata: Metadata = {
  title: "Writing",
  description: "Posts by zeriax.",
};

export default function BlogPage() {
  const posts = getBlogPosts();
  return (
    <>
      <div className="blog-head">
        <PageHead title="Writing" />
        {process.env.NODE_ENV === "development" && <NewPost />}
      </div>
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
    </>
  );
}
