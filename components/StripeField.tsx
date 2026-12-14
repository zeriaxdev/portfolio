"use client";

import { useEffect, useRef } from "react";
import { valueNoise } from "@/lib/bars";
import { composeField, stripeThickness, type Field } from "@/lib/stripes";

const RADIUS = 220; // how far the pointer reaches, css px

/** A full-bleed field of continuous horizontal stripes in tall columns, thin at the top and solid at the bottom. */
export default function StripeField({ seed = 11 }: { seed?: number }) {
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const st = stage.current!;
    const cv = canvas.current!;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

    let w = 1;
    let h = 1;
    let field: Field = { columns: [], blocks: [], cuts: [] };
    let ink = "#000";
    let raf = 0;
    let visible = true;
    let alive = true;
    const ptr = { x: -9999, y: -9999, sx: -9999, sy: -9999 };

    const readInk = () => {
      ink = getComputedStyle(document.documentElement).getPropertyValue("--fg").trim() || ink;
    };

    const layout = () => {
      const r = st.getBoundingClientRect();
      w = Math.max(1, Math.round(r.width));
      h = Math.max(1, Math.round(r.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      field = composeField(seed, w, h);
    };

    const draw = (t: number) => {
      ptr.sx += (ptr.x - ptr.sx) * 0.12;
      ptr.sy += (ptr.y - ptr.sy) * 0.12;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = ink;
      field.columns.forEach((col, ci) => {
        const cx = col.x + col.w / 2;
        for (let y = col.top; y < h; y += col.pitch) {
          const n = 0.5 + (valueNoise(seed + ci, y * 0.004, t / 9000 + ci * 3.1) - 0.5) * 0.6; // damped so the top stays hairline
          const bump = Math.max(0, 1 - Math.hypot(cx - ptr.sx, y + col.pitch / 2 - ptr.sy) / RADIUS) ** 2;
          const th = stripeThickness(col, y, h, n, bump);
          if (th >= 0.5) ctx.fillRect(col.x, y, col.w - 2, Math.max(1, th));
        }
      });
      for (const b of field.blocks) ctx.fillRect(b.x, b.y, b.w - 2, b.h);
      for (const c of field.cuts) ctx.clearRect(c.x, c.y, c.w, c.h);
    };

    const frame = (t: number) => {
      raf = 0;
      draw(t);
      if (alive && visible && !reduce.matches) raf = requestAnimationFrame(frame);
    };
    const kick = () => {
      if (alive && !raf) raf = requestAnimationFrame(frame);
    };

    const move = (e: PointerEvent) => {
      if (reduce.matches) return;
      const r = st.getBoundingClientRect();
      ptr.x = e.clientX - r.left;
      ptr.y = e.clientY - r.top;
      if (ptr.sx < -1000) {
        ptr.sx = ptr.x;
        ptr.sy = ptr.y;
      }
      kick();
    };
    const leave = () => {
      ptr.x = -9999;
      ptr.y = -9999;
    };

    let resizeTimer = 0;
    const ro = new ResizeObserver(() => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        layout();
        kick();
      }, 100);
    });
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) kick();
    });
    const mo = new MutationObserver(() => {
      readInk();
      kick();
    });

    st.addEventListener("pointermove", move);
    st.addEventListener("pointerleave", leave);
    ro.observe(st);
    io.observe(st);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    readInk();
    layout();
    kick();

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      window.clearTimeout(resizeTimer);
      st.removeEventListener("pointermove", move);
      st.removeEventListener("pointerleave", leave);
      ro.disconnect();
      io.disconnect();
      mo.disconnect();
    };
  }, [seed]);

  return (
    <div ref={stage} className="field-stage">
      <canvas ref={canvas} className="field-canvas" aria-hidden="true" />
    </div>
  );
}
