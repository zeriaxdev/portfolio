"use client";

import { useEffect } from "react";

type Box = { x: number; y: number; w: number; h: number; round: boolean };
type Tittle = Box & { cut: number };

/** The dot of the wordmark's i, found in the live font: draw "i" on a canvas,
 *  take the ink above the first blank row. Offsets are from the glyph origin (x)
 *  and the baseline (y), in CSS px; `cut` is the gap between dot and stem.
 *  Works for any font, no dotless ı needed. Null if the i has no separate dot. */
function measureTittle(el: HTMLElement): Tittle | null {
  const cs = getComputedStyle(el);
  const fs = parseFloat(cs.fontSize);
  const k = 4; // supersample
  const S = Math.ceil(fs * 2);
  const W = S * k;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const g = canvas.getContext("2d", { willReadFrequently: true });
  if (!g) return null;
  g.scale(k, k);
  g.font = `${cs.fontStyle} ${cs.fontWeight} ${fs}px ${cs.fontFamily}`;
  const ox = fs * 0.5, oy = fs * 1.4;
  g.fillText("i", ox, oy);
  const px = g.getImageData(0, 0, W, W).data;
  const inkRow = (y: number) => { for (let x = 0; x < W; x++) if (px[(y * W + x) * 4 + 3] > 96) return true; return false; };
  let y = 0;
  while (y < W && !inkRow(y)) y++;
  const top = y;
  while (y < W && inkRow(y)) y++;
  const bottom = y; // first blank row under the dot
  while (y < W && !inkRow(y)) y++;
  const stem = y;
  if (top >= W || stem >= W || stem === bottom) return null;
  let x0 = W, x1 = -1, n = 0;
  for (let yy = top; yy < bottom; yy++)
    for (let x = 0; x < W; x++)
      if (px[(yy * W + x) * 4 + 3] > 96) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); n++; }
  const w = (x1 - x0 + 1) / k, h = (bottom - top) / k;
  return {
    x: x0 / k - ox,
    y: top / k - oy,
    w,
    h,
    // A circle fills π/4 ≈ 0.79 of its box, a square ~1: match the font's dot shape.
    round: n / (k * k) / (w * h) < 0.88,
    cut: (bottom + stem) / 2 / k - oy,
  };
}

/** One dot for the whole page. It rests on the i of "zeriax" in the header and
 *  flies to the hovered or focused row (a90's 0.45s ease), then flies home. */
export default function RowDot() {
  useEffect(() => {
    const dot = document.createElement("span");
    dot.className = "hover-dot";
    dot.setAttribute("aria-hidden", "true");
    document.body.append(dot);

    let home: Box | null = null;
    let at: Box | null = null;
    let away = false;

    const put = (b: Box, opts: { instant?: boolean; opacity?: number } = {}) => {
      const dist = at ? Math.hypot(b.x - at.x, b.y - at.y) : 0;
      dot.style.transitionDuration = opts.instant ? "0s" : `${Math.min(0.45 + dist / 1600, 0.8)}s, 0.3s, 0.2s`;
      dot.style.transform = `translate(${b.x}px, ${b.y}px) scale(${b.w}, ${b.h})`;
      dot.style.borderRadius = b.round ? "50%" : "0";
      dot.style.opacity = String(opts.opacity ?? 1);
      at = b;
    };

    const locateHome = () => {
      const i = document.querySelector<HTMLElement>(".wm-i");
      const base = i?.querySelector(".row-base");
      if (!i || !base) return;
      const t = measureTittle(i);
      if (!t) { home = null; i.style.clipPath = ""; if (!away) dot.style.opacity = "0"; return; }
      const r = i.getBoundingClientRect(), bl = base.getBoundingClientRect();
      // Clip the font's own dot off the i; the moving dot takes its place.
      i.style.clipPath = `inset(${bl.top - r.top + t.cut}px -1px 0 -1px)`;
      home = { x: r.left + scrollX + t.x, y: bl.top + scrollY + t.y, w: t.w, h: t.h, round: t.round };
      if (!away) put(home, { instant: true });
    };

    const goHome = () => {
      if (!away) return;
      away = false;
      if (!home) { dot.style.opacity = "0"; return; }
      const visible = home.y > scrollY - 40 && home.y < scrollY + innerHeight;
      if (visible) return put(home);
      // Header is off-screen: fade out where it is, then slip back onto the i.
      dot.style.opacity = "0";
      setTimeout(() => { if (!away && home) put(home, { instant: true }); }, 220);
    };

    const toRow = (row: Element) => {
      const name = row.querySelector(".row-name");
      const base = row.querySelector(".row-base");
      if (!name || !base) return;
      const fs = parseFloat(getComputedStyle(name).fontSize);
      const d = 0.25 * fs; // a90: 5px at 20px
      // Two-line rows with a logo: left of the logo, centred on it. Otherwise
      // a90's spot: 0.75em left of the name, at x-height middle.
      const logo = row.classList.contains("has-mark") ? row.querySelector(".mark")?.getBoundingClientRect() : undefined;
      const x = (logo ? logo.left : name.getBoundingClientRect().left) + scrollX - 0.75 * fs - d / 2;
      const y = logo
        ? logo.top + logo.height / 2 + scrollY - d / 2
        : base.getBoundingClientRect().top + scrollY - 0.34 * fs - d / 2;
      const wasAway = away;
      away = true;
      if (!home && !wasAway) put({ x, y, w: d, h: d, round: true }, { instant: true, opacity: 0 });
      requestAnimationFrame(() => put({ x, y, w: d, h: d, round: true }));
    };

    const onOver = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const row = (e.target as Element).closest?.("a.row");
      if (row) toRow(row);
      else goHome();
    };
    const onFocus = (e: FocusEvent) => {
      const row = (e.target as Element).closest?.("a.row");
      if (row && (e.target as Element).matches(":focus-visible")) toRow(row);
      else goHome();
    };

    locateHome();
    document.fonts.ready.then(locateHome);
    const ro = new ResizeObserver(locateHome);
    const wm = document.querySelector(".site-nav-name");
    if (wm) ro.observe(wm);
    addEventListener("resize", locateHome);
    document.addEventListener("pointerover", onOver);
    document.addEventListener("focusin", onFocus);
    document.documentElement.addEventListener("pointerleave", goHome);
    return () => {
      ro.disconnect();
      removeEventListener("resize", locateHome);
      document.removeEventListener("pointerover", onOver);
      document.removeEventListener("focusin", onFocus);
      document.documentElement.removeEventListener("pointerleave", goHome);
      dot.remove();
      const i = document.querySelector<HTMLElement>(".wm-i");
      if (i) i.style.clipPath = "";
    };
  }, []);

  return null;
}
