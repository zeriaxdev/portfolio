import { getBlogPost } from "@/lib/blog";
import { ogCard, ogSize, ogType } from "@/lib/og";

export const alt = "A post by Egor Gaynutdinov";
export const size = ogSize;
export const contentType = ogType;

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const post = getBlogPost((await params).slug);
  if (!post) return ogCard({ title: "Writing", section: "Writing" });
  const date = new Date(post.date).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  return ogCard({ title: post.title, lede: `${date}, ${post.readingTime} min read`, section: "Writing" });
}
