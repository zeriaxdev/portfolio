"use client";

import { useEffect, useState } from "react";

type H = { id: string; text: string; level: number };

/** The contents rail: one short line per heading, the label on hover, the current section lit. */
export default function Toc() {
  const [heads, setHeads] = useState<H[]>([]);
  const [active, setActive] = useState("");

  useEffect(() => {
    const els = [...document.querySelectorAll<HTMLElement>(".prose h2[id], .prose h3[id]")];
    setHeads(els.map((e) => ({ id: e.id, text: e.textContent ?? "", level: e.tagName === "H3" ? 3 : 2 })));
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (hit) setActive(hit.target.id);
      },
      { rootMargin: "0px 0px -70% 0px" }
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, []);

  if (heads.length < 2) return null;
  return (
    <nav className="toc" aria-label="Contents">
      {heads.map((h) => (
        <a key={h.id} href={`#${h.id}`} data-level={h.level} className={h.id === active ? "is-active" : undefined}>
          <span>{h.text}</span>
        </a>
      ))}
    </nav>
  );
}
