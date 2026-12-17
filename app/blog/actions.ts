"use server";

import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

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

const DIR = path.join(process.cwd(), "content/blog");
const fileOf = (slug: string) => {
  if (!/^[a-z0-9-]+$/.test(slug)) throw new Error("Bad slug");
  return path.join(DIR, `${slug}.mdx`);
};

export type PostMeta = { title: string; date: string; description: string; draft: boolean };

/** Dev only: rewrite a post's frontmatter, keeping its body and any other fields. */
export async function updatePost(slug: string, meta: PostMeta): Promise<{ error?: string }> {
  if (process.env.NODE_ENV !== "development") return { error: "Posts are edited in dev only." };
  const file = fileOf(slug);
  if (!fs.existsSync(file)) return { error: "That post is gone." };
  if (!meta.title.trim()) return { error: "Give it a title." };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(meta.date)) return { error: "Date should be YYYY-MM-DD." };
  const { data, content } = matter(fs.readFileSync(file, "utf8"));
  const next: Record<string, unknown> = { ...data, title: meta.title.trim(), date: meta.date };
  if (meta.description.trim()) next.description = meta.description.trim(); else delete next.description;
  if (meta.draft) next.draft = true; else delete next.draft;
  // Quote the date so YAML keeps it a string, not a Date.
  const out = matter.stringify(content, next).replace(/^date: (\d{4}-\d{2}-\d{2})$/m, 'date: "$1"');
  fs.writeFileSync(file, out);
  return {};
}

/** Dev only: move a post to content/.trash (gitignored) instead of deleting it outright. */
export async function trashPost(slug: string): Promise<{ error?: string }> {
  if (process.env.NODE_ENV !== "development") return { error: "Posts are deleted in dev only." };
  const file = fileOf(slug);
  if (!fs.existsSync(file)) return { error: "That post is gone." };
  const trash = path.join(process.cwd(), "content/.trash");
  fs.mkdirSync(trash, { recursive: true });
  fs.renameSync(file, path.join(trash, `${slug}-${Date.now()}.mdx`));
  return {};
}
