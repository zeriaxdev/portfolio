"use client";

import { useEffect, useRef, useState } from "react";

type H = { id: string; text: string };

// Measured off jakub.kr's contents rail (2x screen recording, 18:34):
// rest 8.5px; on hover every line grows to 12px, the one under the cursor to
// 27px, with a 1/(1 + d²) falloff over row distance d; widths and the label
// pill ease toward their targets instead of jumping.
const REST = 8.5, BASE = 12, PEAK = 27, MAX = 28, GAP = 10;
const TAU_W = 60, TAU_Y = 70, TAU_O = 50;
// Line i centre from the rail top: 8px padding + 4px offset + 1px half stroke.
const center = (i: number) => 13 + i * GAP;

/** The contents rail: magnifies like a dock under the cursor; the label pill glides along. */
export default function Toc() {
  const [heads, setHeads] = useState<H[]>([]);
  const [active, setActive] = useState(0);
  const [near, setNear] = useState(-1);
  const rail = useRef<HTMLElement>(null);
  const lines = useRef<(HTMLSpanElement | null)[]>([]);
  const pill = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const els = [...document.querySelectorAll<HTMLElement>(".prose h2[id], .prose h3[id]")];
    // The headings are read from the rendered post, so set them a frame later.
    const frame = requestAnimationFrame(() => setHeads(els.map((e) => ({ id: e.id, text: e.textContent ?? "" }))));
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (hit) setActive(els.indexOf(hit.target as HTMLElement));
      },
      { rootMargin: "0px 0px -70% 0px" }
    );
    els.forEach((e) => io.observe(e));
    return () => { cancelAnimationFrame(frame); io.disconnect(); };
  }, []);

  useEffect(() => {
    const el = rail.current;
    if (!el || heads.length < 2) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const w = heads.map(() => REST);
    let y = 0, o = 0, cursor: number | null = null, raf = 0, last = 0, nearest = -1;

    const frame = (t: number) => {
      const dt = last ? Math.min(t - last, 64) : 16.7;
      last = t;
      const k = (tau: number) => (reduce ? 1 : 1 - Math.exp(-dt / tau));
      let moving = false;
      heads.forEach((_, i) => {
        const target = cursor == null ? REST : BASE + (PEAK - BASE) / (1 + ((cursor - center(i)) / GAP) ** 2);
        w[i] += (target - w[i]) * k(TAU_W);
        if (Math.abs(target - w[i]) > 0.05) moving = true;
        lines.current[i]?.style.setProperty("transform", `scaleX(${w[i] / MAX})`);
      });
      // The pill rides the cursor itself (clamped to the rail), like jakub.kr; only its label snaps.
      const ty = cursor == null ? y : Math.min(Math.max(cursor, center(0)), center(heads.length - 1));
      const to = cursor == null ? 0 : 1;
      if (o < 0.02 && to === 1) y = ty; // first appearance: no slide in from elsewhere
      y += (ty - y) * k(TAU_Y);
      o += (to - o) * k(TAU_O);
      if (Math.abs(ty - y) > 0.1 || Math.abs(to - o) > 0.01) moving = true;
      pill.current?.style.setProperty("transform", `translateY(calc(${y}px - 50%)) scale(${0.96 + 0.04 * o})`);
      pill.current?.style.setProperty("opacity", String(o));
      raf = moving ? requestAnimationFrame(frame) : 0;
      if (!raf) last = 0;
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };

    const onMove = (e: PointerEvent) => {
      cursor = e.clientY - el.getBoundingClientRect().top;
      nearest = Math.max(0, Math.min(heads.length - 1, Math.round((cursor - center(0)) / GAP)));
      setNear(nearest);
      kick();
    };
    const onLeave = () => { cursor = null; setNear(-1); kick(); };
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
    };
  }, [heads]);

  if (heads.length < 2) return null;
  const go = (i: number) => document.getElementById(heads[i].id)?.scrollIntoView({ behavior: "smooth", block: "start" });

  return (
    <nav ref={rail} className="toc" aria-label="Contents">
      {heads.map((h, i) => (
        <a
          key={h.id}
          href={`#${h.id}`}
          className={i === near || (near < 0 && i === active) ? "is-on" : undefined}
          onClick={(e) => { e.preventDefault(); go(i); }}
        >
          <span ref={(n) => { lines.current[i] = n; }} className="toc-line" />
          <span className="sr-only">{h.text}</span>
        </a>
      ))}
      <span ref={pill} className="toc-pill" aria-hidden>{near >= 0 ? heads[near].text : ""}</span>
    </nav>
  );
}
