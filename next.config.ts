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
      local("rehype-kbd.mjs"),
      "rehype-slug",
      ["rehype-autolink-headings", { behavior: "wrap", properties: { className: ["heading-anchor"] } }],
    ],
  },
});

// Esqia edits headings, paragraphs, lists and code on the page. Components are
// blocks it can move but not edit, so they're offered as "/" snippets instead.
const snippets = [
  { name: "Definition", source: '<Definition word="word" ipa="/wɜːd/" senses={["First meaning.", "Second meaning."]} />' },
  { name: "Quote", source: '<Quote by="Who" source="Where">The quote.</Quote>' },
  { name: "Prompt", source: "<Prompt>The prompt to copy.</Prompt>" },
  { name: "Shortcuts", source: '<Shortcuts items={[["Open the menu", "⌘ K"]]} />' },
  { name: "Output", source: '<Output name="mcmove" />' },
  { name: "Demo", source: '<Demo caption="What this shows">\n  <Rows items={[{ name: "Name", note: "Note", meta: "Meta" }]} />\n</Demo>' },
];

export default withDialKit(withEsqia(withMDX(nextConfig), { snippets }));
