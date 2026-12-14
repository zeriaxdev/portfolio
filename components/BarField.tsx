"use client";

import { useEffect, useRef } from "react";
import { barWidth, valueNoise } from "@/lib/bars";

const COL = 14; // target column width, css px
const ROW = 22; // row height, css px
const GAP = 3; // break between stacked bars, css px
const RADIUS = 180; // how far the pointer reaches, css px
const SEED = 7;

/** A full-bleed field of vertical bars. Thickness is the word's coverage plus drifting noise plus the pointer. */
export default function BarField({ text }: { text: string }) {
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const st = stage.current!;
    const cv = canvas.current!;
    const h1 = heading.current!;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

    let w = 1;
    let h = 1;
    let cols = 1;
    let rows = 1;
    let lum = new Float32Array(1);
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
      cols = Math.max(1, Math.round(w / COL));
      rows = Math.max(1, Math.round(h / ROW));

      // Draw the word at one pixel per cell; the browser averages the coverage for us.
      const off = document.createElement("canvas");
      off.width = cols;
      off.height = rows;
      const o = off.getContext("2d")!;
      o.scale(cols / w, rows / h);
      const family = getComputedStyle(h1).fontFamily;
      o.font = `500 100px ${family}`;
      const fs = Math.min((100 * w * 0.9) / o.measureText(text).width, h * 0.7);
      o.font = `500 ${fs}px ${family}`;
      o.textAlign = "center";
      o.textBaseline = "middle";
      o.fillStyle = "#fff";
      o.fillText(text, w / 2, h / 2);
      const px = o.getImageData(0, 0, cols, rows).data;
      lum = new Float32Array(cols * rows);
      for (let i = 0; i < lum.length; i++) lum[i] = px[i * 4 + 3] / 255;
    };

    const draw = (t: number) => {
      ptr.sx += (ptr.x - ptr.sx) * 0.12;
      ptr.sy += (ptr.y - ptr.sy) * 0.12;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = ink;
      const cw = w / cols;
      const rh = h / rows;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const cx = (c + 0.5) * cw;
          const cy = (r + 0.5) * rh;
          const bump = Math.max(0, 1 - Math.hypot(cx - ptr.sx, cy - ptr.sy) / RADIUS) ** 2;
          const n = valueNoise(SEED, c * 0.12 + t / 8000, r * 0.3);
          const bw = barWidth(lum[r * cols + c], n, bump, cw);
          if (bw > 0) ctx.fillRect(cx - bw / 2, r * rh, bw, Math.max(1, rh - GAP));
        }
      }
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

    // Wait for the web font so the word is rasterised in the real face.
    document.fonts.ready.then(() => {
      if (!alive) return;
      readInk();
      layout();
      kick();
    });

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
  }, [text]);

  return (
    <div ref={stage} className="field-stage">
      <h1 ref={heading} className="field-h1">{text}</h1>
      <canvas ref={canvas} className="field-canvas" aria-hidden="true" />
    </div>
  );
}
