"use client";

import { useState, useTransition } from "react";
import { createPost } from "@/app/blog/actions";

/** Dev-only "+ New post": type a title, get a fresh .mdx and land on it, ready for Esqia. */
export default function NewPost() {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [error, setError] = useState("");
  const [pending, start] = useTransition();

  if (!open) return <button type="button" className="post-btn new-post" onClick={() => setOpen(true)}>+ New post</button>;
  return (
    <form
      className="new-post-form"
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const r = await createPost(title);
          if (r.error) return setError(r.error);
          // A full load, a beat later: Turbopack needs a moment to see the new
          // file, and a client-side jump races it ("Cannot find module").
          setTimeout(() => window.location.assign(`/blog/${r.slug}`), 400);
        });
      }}
    >
      <input autoFocus value={title} onChange={(e) => { setTitle(e.target.value); setError(""); }} placeholder="Title" aria-label="Post title" autoComplete="off" data-1p-ignore data-lpignore="true" data-bwignore />
      <button type="submit" className="post-btn" disabled={pending}>{pending ? "Creating…" : "Create"}</button>
      <button type="button" className="post-btn" onClick={() => setOpen(false)}>Cancel</button>
      {error && <span className="muted">{error}</span>}
    </form>
  );
}
