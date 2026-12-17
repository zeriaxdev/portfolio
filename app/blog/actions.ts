"use server";

import fs from "node:fs";
import path from "node:path";

/** Dev only: create content/blog/<slug>.mdx with frontmatter and return the slug. */
export async function createPost(title: string): Promise<{ slug?: string; error?: string }> {
  if (process.env.NODE_ENV !== "development") return { error: "Posts are created in dev only." };
  const clean = title.trim().slice(0, 120);
  if (!clean) return { error: "Give it a title." };
  const base =
    clean.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "post";
  const dir = path.join(process.cwd(), "content/blog");
  let slug = base;
  for (let n = 2; fs.existsSync(path.join(dir, `${slug}.mdx`)); n++) slug = `${base}-${n}`;
  const date = new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Helsinki" }); // YYYY-MM-DD
  const body = `---\ntitle: ${JSON.stringify(clean)}\ndate: "${date}"\n---\n\nStart writing here. Press ⌘⌥E to edit on the page, and / for boxes and code.\n`;
  fs.writeFileSync(path.join(dir, `${slug}.mdx`), body, { flag: "wx" }); // wx: never overwrite
  return { slug };
}
