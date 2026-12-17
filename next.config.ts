import path from "node:path";
import type { NextConfig } from "next";
import createMDX from "@next/mdx";
import { withDialKit } from "dialkit/next";
import { withEsqia } from "esqia/next";

const nextConfig: NextConfig = {
  output: "standalone",
  // Let the phone reach the dev server by the Mac's name (dev only).
  allowedDevOrigins: ["santaclara", "santaclara.local"],
};

// Blog posts are content/blog/*.mdx, compiled at build. Plugins are named as
// strings or file paths so Turbopack can load them in its MDX loader. Local
// plugins need absolute paths: the loader resolves from Turbopack's root, which
// is above this project (there is a lockfile in a parent folder).
const local = (file: string) => path.join(process.cwd(), "lib/mdx", file);
const withMDX = createMDX({
  options: {
    remarkPlugins: [
      "remark-frontmatter", // the YAML header is for lib/blog.ts, not the page
      "remark-gfm",
      // Esqia: edit a post on the page in `next dev` (⌘⌥E). Must come last.
      ...(process.env.NODE_ENV === "development" ? ["esqia/remark"] : []),
    ],
    rehypePlugins: [
      local("rehype-code-title.mjs"),
      "rehype-highlight",
      local("rehype-code-lines.mjs"),
      "rehype-slug",
      ["rehype-autolink-headings", { behavior: "wrap", properties: { className: ["heading-anchor"] } }],
    ],
  },
});

export default withDialKit(withEsqia(withMDX(nextConfig)));
