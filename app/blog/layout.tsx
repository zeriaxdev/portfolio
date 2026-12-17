import { notFound } from "next/navigation";

// Writing is dev-only until there are real posts.
export default function BlogLayout({ children }: { children: React.ReactNode }) {
  if (process.env.NODE_ENV === "production") notFound();
  return children;
}
