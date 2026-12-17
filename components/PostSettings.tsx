"use client";

import { useState, useTransition } from "react";
import { trashPost, updatePost, type PostMeta } from "@/app/blog/actions";

/** Dev-only post settings: title, date, description, draft, delete. Writes the .mdx frontmatter. */
export default function PostSettings({ slug, meta }: { slug: string; meta: PostMeta }) {
  const [open, setOpen] = useState(false);
  const [m, setM] = useState(meta);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const set = <K extends keyof PostMeta>(k: K, v: PostMeta[K]) => { setM((x) => ({ ...x, [k]: v })); setError(""); };

  const save = () => start(async () => {
    const r = await updatePost(slug, m);
    if (r.error) return setError(r.error);
    setTimeout(() => window.location.reload(), 300);
  });
  const remove = () => {
    if (!window.confirm(`Move “${meta.title}” to content/.trash? It disappears from the site; you can move it back.`)) return;
    start(async () => {
      const r = await trashPost(slug);
      if (r.error) return setError(r.error);
      window.location.assign("/blog");
    });
  };

  return (
    <>
      <button type="button" className="post-btn" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        {meta.draft && <span className="draft-dot" aria-hidden />}{meta.draft ? "Draft" : "Settings"}
      </button>
      {open && (
        <form className="post-settings" onSubmit={(e) => { e.preventDefault(); save(); }}>
          <label><span>Title</span><input value={m.title} onChange={(e) => set("title", e.target.value)} autoComplete="off" data-1p-ignore data-lpignore="true" data-bwignore /></label>
          <label><span>Date</span><input type="date" value={m.date} onChange={(e) => set("date", e.target.value)} /></label>
          <label><span>Description</span><textarea rows={2} value={m.description} onChange={(e) => set("description", e.target.value)} placeholder="One line for search results and link previews" /></label>
          <div className="post-settings-row">
            <span>Status</span>
            <div className="segmented" role="radiogroup" aria-label="Status">
              <button type="button" role="radio" aria-checked={!m.draft} onClick={() => set("draft", false)}>Published</button>
              <button type="button" role="radio" aria-checked={m.draft} onClick={() => set("draft", true)}>Draft</button>
            </div>
          </div>
          <p className="post-settings-note">Drafts show here in dev only; the live site never lists or serves them. File: content/blog/{slug}.mdx</p>
          <div className="post-settings-actions">
            <button type="button" className="danger" onClick={remove} disabled={pending}>Delete</button>
            {error && <span className="muted">{error}</span>}
            <span style={{ flex: 1 }} />
            <button type="button" className="quiet" onClick={() => { setOpen(false); setM(meta); }}>Cancel</button>
            <button type="submit" className="primary" disabled={pending}>{pending ? "Saving…" : "Save"}</button>
          </div>
        </form>
      )}
    </>
  );
}
