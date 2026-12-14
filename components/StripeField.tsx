"use client";

import { useEffect, useRef } from "react";
import { balls, coverage, fieldAt, lineThickness, type Ball } from "@/lib/form";

/** A full-bleed field of fine continuous lines that swell into a drifting, morphing blob and thin to hairlines elsewhere. */
export default function StripeField({ seed = 11 }: { seed?: number }) {
  void seed;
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
    };

    const draw = (t: number) => {
      ptr.sx += (ptr.x - ptr.sx) * 0.12;
      ptr.sy += (ptr.y - ptr.sy) * 0.12;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = ink;
      const pitch = w < 640 ? 7 : 9;
      const step = w < 640 ? 6 : 4;
      const bs: Ball[] = balls(t, w, h);
      if (!reduce.matches && ptr.sx > -1000 && ptr.sx <= w && ptr.sy >= 0 && ptr.sy <= h) {
        bs.push({ cx: ptr.sx, cy: ptr.sy, r: 0.1 * Math.min(w, h) });
      }
      const n = Math.ceil(h / pitch);
      for (let i = 0; i < n; i++) {
        const yc = (i + 0.5) * pitch;
        const hs: number[] = [];
        ctx.beginPath();
        for (let x = 0; ; x = Math.min(x + step, w)) {
          const th = lineThickness(pitch, coverage(fieldAt(bs, x, yc)), 0.75);
          hs.push(th);
          ctx.lineTo(x, yc - th / 2);
          if (x >= w) break;
        }
        for (let k = hs.length - 1, x = w; k >= 0; k--) {
          ctx.lineTo(x, yc + hs[k] / 2);
          x = k > 0 ? (k - 1) * step : 0;
        }
        ctx.closePath();
        ctx.fill();
      }
    };

    const frame = (t: number) => {
      raf = 0;
      draw(reduce.matches ? 0 : t);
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
  }, []);

  return (
    <div ref={stage} className="field-stage">
      <canvas ref={canvas} className="field-canvas" aria-hidden="true" />
    </div>
  );
}
