"use client";

import { useEffect, useRef } from "react";

// Measured off a90.com at 120fps: the dot glides between rows with an
// exponential ease (≈20% of the remaining distance per 16ms frame, τ≈75ms)
// and keeps going when retargeted mid-move; it fades in and out in place (τ≈45ms).
const TAU_MOVE = 75;
const TAU_FADE = 45;

/** One dot per page that follows the hovered or focused `a.row`. */
export default function RowDot() {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const dot = ref.current;
    const main = dot?.parentElement;
    if (!dot || !main) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    let x = 0, y = 0, o = 0, tx = 0, ty = 0, to = 0, raf = 0, last = 0;

    const paint = () => {
      dot.style.transform = `translate(${x}px, ${y}px) scale(${0.6 + 0.4 * o})`;
      dot.style.opacity = String(o);
    };
    const step = (t: number) => {
      const dt = last ? Math.min(t - last, 64) : 16.7;
      last = t;
      const km = reduce.matches ? 1 : 1 - Math.exp(-dt / TAU_MOVE);
      const kf = reduce.matches ? 1 : 1 - Math.exp(-dt / TAU_FADE);
      x += (tx - x) * km;
      y += (ty - y) * km;
      o += (to - o) * kf;
      const done = Math.abs(tx - x) + Math.abs(ty - y) < 0.05 && Math.abs(to - o) < 0.004;
      if (done) { x = tx; y = ty; o = to; }
      paint();
      raf = done ? 0 : requestAnimationFrame(step);
    };
    const kick = () => {
      if (!raf) { last = 0; raf = requestAnimationFrame(step); }
    };

    const show = (row: Element) => {
      const name = row.querySelector(".row-name");
      const base = row.querySelector(".row-base");
      if (!name || !base) return;
      const m = main.getBoundingClientRect();
      const fs = parseFloat(getComputedStyle(name).fontSize);
      tx = name.getBoundingClientRect().left - m.left - 0.75 * fs;
      ty = base.getBoundingClientRect().top - m.top - 0.34 * fs; // between x-height and cap height
      if (o < 0.05) { x = tx; y = ty; } // entering from nothing: appear in place
      to = 1;
      kick();
    };
    const hide = () => { to = 0; kick(); };

    const onOver = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const row = (e.target as Element).closest("a.row");
      if (row) show(row);
      else hide();
    };
    const onFocus = (e: FocusEvent) => {
      const row = (e.target as Element).closest("a.row");
      if (row && (e.target as Element).matches(":focus-visible")) show(row);
    };

    main.addEventListener("pointerover", onOver);
    main.addEventListener("pointerleave", hide);
    main.addEventListener("focusin", onFocus);
    main.addEventListener("focusout", hide);
    return () => {
      cancelAnimationFrame(raf);
      main.removeEventListener("pointerover", onOver);
      main.removeEventListener("pointerleave", hide);
      main.removeEventListener("focusin", onFocus);
      main.removeEventListener("focusout", hide);
    };
  }, []);

  return <span ref={ref} className="row-dot" aria-hidden />;
}
