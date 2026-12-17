import path from "node:path";
import type { NextConfig } from "next";
import createMDX from "@next/mdx";
import { withDialKit } from "dialkit/next";
import { withEsqia } from "esqia/next";

const nextConfig: NextConfig = {
  output: "standalone",
  // og:video files and their stills are named by content (scripts/og-video.mjs), so they never change.
  async headers() {
    return [{ source: "/og/:file*", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] }];
  },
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
      local("rehype-notices.mjs"),
      "rehype-slug",
      ["rehype-autolink-headings", { behavior: "wrap", properties: { className: ["heading-anchor"] } }],
    ],
  },
});

// Esqia edits headings, paragraphs, lists and code on the page; components are
// blocks it can only move. So the boxes are written as code blocks with a
// special language (rendered as boxes by lib/mdx), shortcuts as a list, and
// these "/" snippets insert them ready to edit. A code block's file name lives
// on the code's first line as a comment (// file.ts), which Esqia can edit.
const fence = (lang: string, body: string, meta = "") => "```" + lang + (meta ? " " + meta : "") + "\n" + body + "\n```";
const snippets = [
  { name: "File", source: fence("ts", "// example.ts\nexport const example = true;") },
  { name: "Shell", source: fence("bash", "npm install") },
  { name: "Diff", source: fence("diff", "// file.ts\n unchanged line\n-removed line\n+added line") },
  { name: "Quote", source: '"The quote." — Who · Where' },
  { name: "Definition", source: fence("definition", "word /wɜːd/\nFirst meaning.\nSecond meaning.") },
  { name: "Prompt", source: fence("prompt", "The prompt to copy.") },
  { name: "Shortcuts", source: "- Open the menu `kbd:⌘ K`\n- Edit the page `kbd:⌘ ⌥ E`" },
  { name: "Output", source: '<Output name="mcmove" />' },
  { name: "Demo", source: '<Demo caption="What this shows">\n  <Rows items={[{ name: "Name", note: "Note", meta: "Meta" }]} />\n</Demo>' },
];

export default withDialKit(withEsqia(withMDX(nextConfig), { snippets }));
