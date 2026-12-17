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
      ["rehype-highlight", { plainText: ["quote", "definition", "prompt"] }],
      local("rehype-code-lines.mjs"),
      local("rehype-kbd.mjs"),
      "rehype-slug",
      ["rehype-autolink-headings", { behavior: "wrap", properties: { className: ["heading-anchor"] } }],
    ],
  },
});

// Esqia edits headings, paragraphs, lists and code on the page; components are
// blocks it can only move. So the boxes are written as code blocks with a
// special language (rendered as boxes by lib/mdx), shortcuts as a list, and
// these "/" snippets insert them ready to edit. A code block's file name lives
// in the fence (title="…"), which Esqia keeps but can't edit: pick the snippet
// with the right name, or change it in the .mdx file.
const fence = (lang: string, body: string, meta = "") => "```" + lang + (meta ? " " + meta : "") + "\n" + body + "\n```";
const snippets = [
  { name: "Code: TypeScript file", source: fence("ts", "export const example = true;", 'title="example.ts"') },
  { name: "Code: shell", source: fence("bash", "npm install") },
  { name: "Code: diff", source: fence("diff", ' unchanged line\n-removed line\n+added line', 'title="file.ts"') },
  { name: "Quote", source: fence("quote", "The quote.\n— Who · Where") },
  { name: "Definition", source: fence("definition", "word /wɜːd/\nFirst meaning.\nSecond meaning.") },
  { name: "Prompt", source: fence("prompt", "The prompt to copy.") },
  { name: "Shortcuts", source: "- Open the menu `kbd:⌘ K`\n- Edit the page `kbd:⌘ ⌥ E`" },
  { name: "Output", source: '<Output name="mcmove" />' },
  { name: "Demo", source: '<Demo caption="What this shows">\n  <Rows items={[{ name: "Name", note: "Note", meta: "Meta" }]} />\n</Demo>' },
];

export default withDialKit(withEsqia(withMDX(nextConfig), { snippets }));
