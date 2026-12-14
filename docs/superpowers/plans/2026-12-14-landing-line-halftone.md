# Landing line halftone: Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the dithered-sky hero with a live line-halftone bar field that draws the word "zeriax", and carry the same thick/thin/gap system through colour, rules, type and the work list.

**Architecture:** A pure module `lib/bars.ts` turns a luminance value, noise and a pointer bump into a quantised bar width. A client component `components/BarField.tsx` rasterises the word offscreen at one pixel per cell, then draws one centred vertical bar per cell on a canvas. The same module seeds static SVG thumbnails for the work list. Tokens in `styles/tokens.css` carry the colours and a 1/2/4/8 px rule scale; no new dependency.

**Tech Stack:** Next 16.1.6, React 19, Tailwind 4 (CSS in `styles/*.css`), `next/font/google`, Node 26 built-in test runner (types stripped natively, no test framework added).

**Spec:** `docs/superpowers/specs/2026-12-14-landing-line-halftone-design.md`

## Global Constraints

- Keep the public name **zeriax**; keep portfolio, blog, socials, theme toggle, command palette and the DollarDeploy case content exactly as they are.
- Rejected, do not add: standalone Z logo, faux-technical numbering, generic slogans, blue grid, any Helsinki/location content on the landing.
- No new npm dependency. `three` and `gsap` are not used by the hero.
- Do not ship or commit a licensed or trial font. Söhne trial is local only (`public/fonts/trial/`, gitignored).
- Bars are 1-bit: pure `--fg` on the page colour, no greys, no gradients.
- One accent, orange, used only as the fill of the single primary action per view.
- Rule widths come only from `--rule-1` (1px), `--rule-2` (2px), `--rule-4` (4px), `--rule-8` (8px).
- Type: two families only (neo-grotesk + mono). Reuse the existing five-step `--text-*` scale. Body 16px/1.5.
- Accessibility: canvas is `aria-hidden`; the real `<h1>zeriax</h1>` stays in the DOM; `prefers-reduced-motion` draws one still frame.
- Logical properties (`margin-inline`, `padding-block`) in new CSS.
- Commit steps run only after the user has said committing is OK.

## Spec deltas (these supersede the spec where they differ; found while reading the code)

1. Token names follow the existing system: the spec's `--bg` is the existing `--surface`. Existing `--fg`, `--fg-muted`, `--rule` stay.
2. Accent: existing `--accent` (cobalt) currently colours links, focus rings and selection. It becomes ink (`--fg`) so the page stays 1-bit. A new `--action` / `--action-fg` pair is the orange fill.
3. Type scale: reuse the existing five-step `--text-*` scale (no new display token); the canvas word is sized in JS to 90% of the stage width. Add a `.t-label` mono style.
4. Work rows show name, stack tags and a bar thumbnail. There is no year column: project data has no years and none are invented.
5. Task 6 (added at the user's request after Task 5) removed the work showcase from the homepage; Task 4's spec rows are built but unused. Global Constraint 'keep the DollarDeploy case content exactly as it is' applies to /portfolio, not the homepage.

## File Structure

- Create `lib/bars.ts`: pure bar maths. `hash`, `valueNoise`, `barWidth`, `seedFrom`, `thumbWidths`.
- Create `lib/bars.test.mjs`: node:test checks for the above.
- Create `components/BarField.tsx`: client canvas hero (`"use client"`).
- Create `components/BarThumb.tsx`: server SVG thumbnail.
- Modify `package.json`: add `"test"` script.
- Modify `styles/tokens.css`: colours, `--action`, rule scale; remove sky tokens.
- Modify `styles/base.css`: selection colours.
- Modify `styles/typography.css`: `.t-label`; rule widths on link underlines.
- Modify `styles/site.css`: replace the Home hero block with the field hero; spec-row styles; remove sky rules.
- Modify `styles/components.css`: rule widths on borders/outlines.
- Modify `app/layout.tsx`, `app/globals.css`: Inter Tight, optional trial font.
- Modify `app/page.tsx`: new hero markup, spec list.
- Modify `app/dev/page.tsx`: token table (add `--action`, drop sky rows).
- Modify `components/work/client.tsx`: delete `SkyOverscroll`.
- Modify `components/work/parts.tsx`: add `SpecRow`.
- Modify `.gitignore`: `/public/fonts/trial/`.
- Delete `public/work/sky-cirrus-*.png` once nothing references them.

---

### Task 1: Bar maths (pure, tested)

**Files:**
- Create: `lib/bars.ts`
- Create: `lib/bars.test.mjs`
- Modify: `package.json` (scripts)

**Interfaces:**
- Consumes: nothing.
- Produces (used by Tasks 3 and 4):
  - `hash(seed: number, x: number, y: number): number` → `[0, 1)`
  - `valueNoise(seed: number, x: number, y: number): number` → `[0, 1)`
  - `barWidth(lum: number, noise: number, bump: number, colW: number): number` → `0..colW`, one of 6 steps
  - `seedFrom(s: string): number` → unsigned 32-bit
  - `thumbWidths(slug: string, cols: number, rows: number): number[]` → `cols*rows` fractions in `0..1`

- [ ] **Step 1: Create a branch**

Run in `~/src/portfolio/zeriaxnext`:

```bash
git switch -c landing-line-halftone
```
Expected: `Switched to a new branch 'landing-line-halftone'`

- [ ] **Step 2: Write the failing test**

Create `lib/bars.test.mjs`:

```js
import test from "node:test";
import assert from "node:assert/strict";
import { barWidth, hash, seedFrom, thumbWidths, valueNoise } from "./bars.ts";

test("hash and valueNoise are deterministic and in [0,1)", () => {
  assert.equal(hash(7, 3, 4), hash(7, 3, 4));
  for (let i = 0; i < 200; i++) {
    const h = hash(7, i, i * 3);
    const n = valueNoise(7, i * 0.37, i * 0.11);
    assert.ok(h >= 0 && h < 1, `hash ${h}`);
    assert.ok(n >= 0 && n < 1, `noise ${n}`);
  }
});

test("barWidth: empty, full, and bounded", () => {
  assert.equal(barWidth(0, 0, 0, 14), 0);
  assert.equal(barWidth(1, 1, 1, 14), 14);
  for (const lum of [0, 0.2, 0.5, 0.8, 1]) {
    for (const n of [0, 0.5, 1]) {
      for (const b of [0, 0.5, 1]) {
        const w = barWidth(lum, n, b, 14);
        assert.ok(w >= 0 && w <= 14, `w=${w}`);
      }
    }
  }
});

test("barWidth: brighter never gives a thinner bar", () => {
  let prev = -1;
  for (let lum = 0; lum <= 1.0001; lum += 0.05) {
    const w = barWidth(lum, 0.3, 0, 14);
    assert.ok(w >= prev, `lum=${lum} w=${w} prev=${prev}`);
    prev = w;
  }
});

test("barWidth only returns the six steps", () => {
  const steps = [0, 0.06, 0.12, 0.25, 0.5, 1].map((s) => s * 100);
  for (let i = 0; i < 300; i++) {
    const w = barWidth(hash(1, i, 0), hash(2, i, 0), hash(3, i, 0), 100);
    assert.ok(steps.some((s) => Math.abs(s - w) < 1e-9), `w=${w}`);
  }
});

test("thumbWidths is deterministic per slug and differs between slugs", () => {
  const a = thumbWidths("mcmove", 24, 6);
  const b = thumbWidths("mcmove", 24, 6);
  const c = thumbWidths("menu-api", 24, 6);
  assert.equal(a.length, 24 * 6);
  assert.deepEqual(a, b);
  assert.notDeepEqual(a, c);
  assert.ok(a.every((f) => f >= 0 && f <= 1));
  assert.equal(seedFrom("x"), seedFrom("x"));
  assert.notEqual(seedFrom("x"), seedFrom("y"));
});
```

- [ ] **Step 3: Add the test script and run it to see it fail**

In `package.json`, add inside `"scripts"` after `"lint": "eslint"`:

```json
    "lint": "eslint",
    "test": "node --test lib/bars.test.mjs"
```
(add the comma after `"eslint"`). Run:

```bash
npm test
```
Expected: FAIL with `Cannot find module` / `ERR_MODULE_NOT_FOUND` for `./bars.ts`.

- [ ] **Step 4: Write the implementation**

Create `lib/bars.ts` (only erasable TypeScript: no enums, no parameter properties, relative imports would need `.ts`, and there are none):

```ts
/** Line-halftone maths. Pure, so it is testable and the same on server and client. */

/** Deterministic hash of three integers to [0, 1). */
export function hash(seed: number, x: number, y: number): number {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(seed | 0, 2246822519);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const smooth = (t: number): number => t * t * (3 - 2 * t);

/** Smooth 2D value noise in [0, 1). */
export function valueNoise(seed: number, x: number, y: number): number {
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const fx = smooth(x - x0);
  const fy = smooth(y - y0);
  const a = hash(seed, x0, y0);
  const b = hash(seed, x0 + 1, y0);
  const c = hash(seed, x0, y0 + 1);
  const d = hash(seed, x0 + 1, y0 + 1);
  const top = a + (b - a) * fx;
  const bottom = c + (d - c) * fx;
  return top + (bottom - top) * fy;
}

/** The six thicknesses a bar can have, as fractions of its column: gap, hairline, thin, medium, thick, solid. */
const LEVELS = [0, 0.06, 0.12, 0.25, 0.5, 1];

/**
 * Bar width for one cell. `lum` is the word's coverage (0..1), `noise` the
 * drifting texture, `bump` the pointer's pull. Quantised to six steps so the
 * field reads as rhythm, not as a gradient.
 */
export function barWidth(lum: number, noise: number, bump: number, colW: number): number {
  const v = lum * 0.8 + noise * 0.3 + bump * 0.4;
  const i = Math.min(LEVELS.length - 1, Math.max(0, Math.floor(v * 6)));
  return colW * LEVELS[i];
}

/** FNV-1a: a string to an unsigned 32-bit seed. */
export function seedFrom(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Bar widths (fractions of a column) for a static thumbnail seeded by a slug. */
export function thumbWidths(slug: string, cols: number, rows: number): number[] {
  const seed = seedFrom(slug);
  const out: number[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      out.push(barWidth(valueNoise(seed, c * 0.3, r * 0.6) * 1.1, 0, 0, 1));
    }
  }
  return out;
}
```

- [ ] **Step 5: Run the test to verify it passes**

```bash
npm test
```
Expected: 5 tests pass, 0 fail.

- [ ] **Step 6: Commit (only if the user has OK'd committing)**

```bash
git add docs/superpowers lib/bars.ts lib/bars.test.mjs package.json
git commit -m "feat: line-halftone bar maths with tests"
```

---

### Task 2: Tokens, fonts and the orange action

**Files:**
- Modify: `styles/tokens.css`
- Modify: `styles/base.css` (the `::selection` rule)
- Modify: `styles/typography.css`
- Modify: `styles/site.css` (add `.quiet-btn.is-action`)
- Modify: `app/layout.tsx`, `app/globals.css`
- Modify: `app/dev/page.tsx`
- Modify: `.gitignore`

**Interfaces:**
- Consumes: nothing from Task 1.
- Produces (used by Tasks 3 and 4): CSS custom properties `--action`, `--action-fg`, `--rule-1`, `--rule-2`, `--rule-4`, `--rule-8`; class `.t-label`; class `.quiet-btn.is-action`; CSS var `--font-inter-tight`.

- [ ] **Step 1: Record the baseline**

With `npm run dev` running, run a mobile Lighthouse audit on `http://localhost:3000/` (chrome-devtools `lighthouse_audit`) and write the performance and accessibility scores into the PR notes. Expected: two numbers recorded; used in Task 5.

- [ ] **Step 2: Colour and rule tokens**

In `styles/tokens.css`, inside `:root`, replace these existing lines:

```css
  --fg:             #17181F;          /* 17.6:1  ALL reading text   */
  --fg-muted:       #5E606C;          /*  6.3:1  notes, meta        */
```
with:
```css
  --fg:             #0B0B0C;          /* ink: all reading text and the bars */
  --fg-muted:       #55555B;          /* notes, meta (measured in Task 5)   */
```
and replace:
```css
  --accent:         #1F34D6;          /*  8.3:1  cobalt: links, focus, selection */
```
with:
```css
  --accent:         var(--fg);        /* links, focus: ink, so the page stays 1-bit */
  --action:         #FF5B1F;          /* the one orange: fill of the primary action */
  --action-fg:      #0B0B0C;          /* label on the orange                        */
```
Still in `:root`, add after the `--radius-full` line:
```css
  /* ── Rule widths. The line-weight scale; nothing else sets a border. ─── */
  --rule-1: 1px;
  --rule-2: 2px;
  --rule-4: 4px;
  --rule-8: 8px;
```
In the `.dark` block replace:
```css
  --fg:             #EDEDED;          /* 17.3:1 */
  --fg-muted:       #A1A1A6;          /*  7.6:1 */
```
with:
```css
  --fg:             #F4F4F4;
  --fg-muted:       #A1A1A6;
```
and replace `--accent:         #7D8CFF;          /*  6.6:1 */` with `--accent:         var(--fg);`. Orange needs no dark override.

- [ ] **Step 3: Selection and the action button**

In `styles/base.css` replace the `::selection` rule with:

```css
  ::selection {
    background: var(--action);
    color: var(--action-fg);
  }
```
In `styles/site.css`, directly after the `.quiet-btn:focus-visible { ... }` line, add:

```css
  /* The one filled, orange action per view. */
  .quiet-btn.is-action { background: var(--action); color: var(--action-fg); font-weight: 500; }
  .quiet-btn.is-action:hover { background: color-mix(in srgb, var(--action) 88%, var(--fg)); }
```

- [ ] **Step 4: `.t-label`**

In `styles/typography.css`, inside `@layer components { ... }` after the `.t-display` rule, add:

```css
  /* Small mono caption: roles, years, metadata. */
  .t-label {
    margin: 0;
    font-family: var(--font-geist-mono), ui-monospace, monospace;
    font-size: var(--text-xs);
    font-weight: 400;
    line-height: 1.4;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--fg-muted);
  }
```

- [ ] **Step 5: Fonts**

In `app/layout.tsx` replace the Inter import and definition:

```tsx
import { Geist_Mono, Inter } from "next/font/google";
```
→
```tsx
import { Geist_Mono, Inter_Tight } from "next/font/google";
```
and the block
```tsx
// Inter Variable with its optical-size axis: text cuts at body sizes,
// display cuts on headings, chosen automatically by size.
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  axes: ["opsz"],
});
```
→
```tsx
// Inter Tight: the free stand-in for the neo-grotesk. A licensed Söhne
// replaces it by loading /fonts/trial/trial.css locally (never committed).
const interTight = Inter_Tight({
  variable: "--font-inter-tight",
  subsets: ["latin"],
});
```
Change `${inter.variable}` in the `<body className=...>` to `${interTight.variable}`. Inside `<html ...>` before `<body>`, add:

```tsx
      <head>
        {process.env.NEXT_PUBLIC_TRIAL_FONTS === "1" && (
          <link rel="stylesheet" href="/fonts/trial/trial.css" />
        )}
      </head>
```
In `app/globals.css` replace `--font-sans: "Inter Arrows", var(--font-inter);` with:
```css
  --font-sans: "Inter Arrows", var(--font-trial, var(--font-inter-tight));
```
Run `grep -rn "font-inter" app styles components` and replace any remaining `var(--font-inter)` with `var(--font-inter-tight)`. Expected afterwards: only `--font-inter-tight` matches.

Append to `.gitignore`:
```
# local-only trial fonts (never commit or deploy)
/public/fonts/trial/
```

- [ ] **Step 6: `/dev` token table**

In `app/dev/page.tsx` change the token list near line 15: keep `["--accent", "links, focus"]` (rename its note from "links, focus, selection"), add `["--action", "the one orange fill"]` and `["--action-fg", "label on the orange"]`. `--action-fg` is not a text-on-surface pair, so leave `TEXT` unchanged. Remove the `["--sky-top", ...]` entry (also remove the sky row in Task 3).

- [ ] **Step 7: Verify**

```bash
npm run lint && npm run build
```
Expected: both succeed. Then open `/` and `/dev`: page is black ink on white, links are ink, no cobalt anywhere, the "See the work" button is still the old style (it gets orange in Task 3).

- [ ] **Step 8: Commit (only if OK'd)**

```bash
git add -A styles app .gitignore
git commit -m "feat: 1-bit colour tokens, orange action, rule scale, Inter Tight"
```

---

### Task 3: The bar-field hero

**Files:**
- Create: `components/BarField.tsx`
- Modify: `styles/site.css` (replace the Home hero block)
- Modify: `app/page.tsx` (hero markup and imports)
- Modify: `components/work/client.tsx` (delete `SkyOverscroll`)
- Modify: `styles/tokens.css` (delete sky tokens)
- Modify: `app/dev/page.tsx` (delete sky row)
- Delete: `public/work/sky-cirrus-*.png`

**Interfaces:**
- Consumes: `barWidth`, `valueNoise` from `@/lib/bars` (Task 1); `.t-label`, `.quiet-btn.is-action` (Task 2).
- Produces: default export `BarField({ text }: { text: string })`; CSS classes `.field-hero`, `.field-stage`, `.field-canvas`, `.field-h1`, `.field-meta`.

- [ ] **Step 1: Create the component**

Create `components/BarField.tsx`:

```tsx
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
```

- [ ] **Step 2: Replace the hero CSS**

In `styles/site.css`, delete everything from the line `/* ── Home hero ── */` through the line that starts `.home-sub {` (inclusive). That removes `.home-hero`, `.home-sky*`, `@keyframes sky-drift`, `hero-leave`, all `.on-sky` rules, `html.sky-in`, `.home-credit`, `.home-title` and `.home-sub`. Confirm first with `grep -n "Home hero\|home-sub" styles/site.css`. In its place insert (keep the two-space indentation, it sits inside a layer):

```css
  /* ── Home hero: the bar field ── */
  .field-hero { position: relative; z-index: 41; margin-inline: calc(-1 * var(--gutter)); }
  .field-stage { position: relative; height: min(78svh, 56rem); overflow: clip; }
  .field-canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
  .field-h1 { margin: 0; font-size: var(--text-xl); font-weight: 500; letter-spacing: -0.04em; }
  /* With scripting on, the canvas draws the word; the real h1 stays for assistive tech and crawlers. */
  @media (scripting: enabled) {
    .field-h1 { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
  }
  .field-meta {
    display: grid;
    grid-template-columns: repeat(12, minmax(0, 1fr));
    column-gap: var(--space-4);
    row-gap: var(--space-4);
    padding: var(--space-8) var(--gutter) 0;
  }
  .field-label { grid-column: 1 / span 8; }
  .field-year { grid-column: 9 / -1; text-align: end; }
  .field-sub { grid-column: 1 / span 7; max-width: 33rem; margin: var(--space-8) 0 0; font-size: var(--text-base); line-height: 1.5; text-wrap: pretty; }
  .field-actions { grid-column: 1 / -1; display: flex; flex-wrap: wrap; gap: var(--space-2); }
  @media (max-width: 48rem) {
    .field-label, .field-year, .field-sub { grid-column: 1 / -1; text-align: start; }
    .field-stage { height: min(64svh, 36rem); }
  }
```

- [ ] **Step 3: Replace the hero markup**

In `app/page.tsx`: change the first import line to
```tsx
import BarField from "@/components/BarField";
import { Compare, Motion } from "@/components/work/client";
```
Replace everything from `<div className="span-all">` through the closing `</section>` of the old hero (the one with `home-title` … the two `A` buttons) with:

```tsx
    <div className="span-all">
      <section className="field-hero" aria-label="Introduction">
        <BarField text="zeriax" />
        <div className="field-meta">
          <p className="t-label field-label">Product design / Software engineering</p>
          <p className="t-label field-year">2026</p>
          <p className="field-sub">
            I&apos;m a student and a part-time product designer at DollarDeploy. I also build small
            tools for things people use every day.
          </p>
          <div className="field-actions">
            <A href="#work" className="quiet-btn is-action">See the work</A>
            <A href="mailto:contact@zeriax.com" className="quiet-btn">Email me</A>
          </div>
        </div>
      </section>
```
Leave the `#work` section and everything after unchanged.

- [ ] **Step 4: Remove the sky code and assets**

1. In `components/work/client.tsx` delete the `SkyOverscroll` function and the doc comment above it. If `useEffect` is no longer used elsewhere in the file, remove it from the import (lint will say).
2. In `styles/tokens.css` delete the three lines defining `--sky-top`, `--sky` (with its two comment lines above) and `--sky-h`, and the `.dark` overrides of `--sky*` if present (`grep -n "sky" styles/tokens.css` must return nothing afterwards).
3. In `app/dev/page.tsx` delete the `<div className="dev-row dev-sky on-sky">` row (about line 160) and its content, and any `.dev-sky` CSS found with `grep -rn "dev-sky" styles app`.
4. Check the images are unused, then delete them:

```bash
grep -rn "sky-cirrus" app components styles lib || echo "unused"
git rm public/work/sky-cirrus-*.png
```
Expected: `unused`, then three files removed.

- [ ] **Step 5: Verify build and behaviour**

```bash
npm run lint && npm run build
```
Expected: pass. Then with `npm run dev`, open `http://localhost:3000/` and check (browser tools):
- A canvas fills the stage; thick bars spell "zeriax" over a field of hairlines; moving the mouse thickens bars near it.
- `document.querySelector('h1').textContent === 'zeriax'` and the canvas has `aria-hidden="true"`.
- Toggle the theme: bars flip to white-on-black with no reload.
- Console has no errors; no request to `sky-cirrus`.
- With reduced motion emulated, the field is drawn once and the pointer does nothing.
- If the corner nav text is hard to read over the bars, add `background: var(--surface);` to the nav item class in `styles/components.css`.

- [ ] **Step 6: Commit (only if OK'd)**

```bash
git add -A components app styles public
git commit -m "feat: bar-field hero replaces the dithered sky"
```

---

### Task 4: Work list as spec-sheet rows with bar thumbnails

**Files:**
- Create: `components/BarThumb.tsx`
- Modify: `components/work/parts.tsx` (add `SpecRow`)
- Modify: `app/page.tsx` (the "More" list)
- Modify: `styles/site.css` (spec-row styles)

**Interfaces:**
- Consumes: `thumbWidths` from `@/lib/bars` (Task 1); `projects`, `Project` from `@/lib/projects`; `A` from `components/work/parts.tsx`; `.t-label`, `--rule-1`.
- Produces: `BarThumb({ slug }: { slug: string })`; `SpecRow({ slug, name, href, stack }: { slug: string; name: string; href: string; stack: string[] })`.

- [ ] **Step 1: Confirm the slugs exist**

```bash
grep -n "slug:" lib/projects.ts
```
Expected: the list contains `solidtime-cli`, `mcmove`, `k-ruoka-scraper`, `mac-schoolmenu`. If one is missing, drop it from the `moreSlugs` array in Step 4 and note it.

- [ ] **Step 2: Create the thumbnail**

Create `components/BarThumb.tsx`:

```tsx
import { thumbWidths } from "@/lib/bars";

const COLS = 24;
const ROWS = 6;

/** A small static bar field seeded by the project slug: the same system as the hero, no image asset needed. */
export default function BarThumb({ slug }: { slug: string }) {
  const widths = thumbWidths(slug, COLS, ROWS);
  return (
    <svg className="bar-thumb" viewBox={`0 0 ${COLS} ${ROWS * 2}`} aria-hidden="true" focusable="false">
      {widths.map((f, i) =>
        f > 0 ? (
          <rect key={i} x={(i % COLS) + (1 - f) / 2} y={Math.floor(i / COLS) * 2} width={f} height={1.7} />
        ) : null,
      )}
    </svg>
  );
}
```

- [ ] **Step 3: Add `SpecRow`**

In `components/work/parts.tsx` add the import at the top:
```tsx
import BarThumb from "@/components/BarThumb";
```
and append at the end of the file:

```tsx
/** One line of the work list: bar thumbnail, name, stack in mono. */
export function SpecRow({ slug, name, href, stack }: { slug: string; name: string; href: string; stack: string[] }) {
  return (
    <li className="spec-row">
      <BarThumb slug={slug} />
      <h3 className="spec-name"><A href={href} className="t-link">{name}</A></h3>
      <p className="t-label spec-stack">{stack.join(" · ")}</p>
    </li>
  );
}
```

- [ ] **Step 4: Use it on the home page**

In `app/page.tsx` replace the imports and the `more` constant at the top:

```tsx
import { A, Console, Row, SpecRow } from "@/components/work/parts";
import { consoles, ddCase, pricingMotion } from "@/lib/work";
import { projects, type Project } from "@/lib/projects";

const moreSlugs = ["solidtime-cli", "mcmove", "k-ruoka-scraper", "mac-schoolmenu"];
const more: Project[] = moreSlugs
  .map((slug) => projects.find((p) => p.slug === slug))
  .filter((p): p is Project => Boolean(p));
```
(keep the `BarField` and `Compare, Motion` imports from Task 3). Replace the whole `<p className="work-also"> ... </p>` block with:

```tsx
        <ul className="spec-list">
          {more.map((p) => (
            <SpecRow key={p.slug} slug={p.slug} name={p.name} href={`/portfolio/${p.slug}`} stack={p.tags} />
          ))}
        </ul>
        <p className="work-also"><A href="/portfolio" className="t-link">See all work</A></p>
```

- [ ] **Step 5: Styles**

In `styles/site.css`, directly after the `.work-row-note` rules, add:

```css
  /* ── Spec list: thumbnail, name, stack ── */
  .spec-list { container-type: inline-size; list-style: none; margin: var(--space-8) 0 0; padding: 0; border-block-start: var(--rule-1) solid var(--rule); }
  .spec-row {
    display: grid;
    grid-template-columns: 5.5rem minmax(0, 1fr);
    align-items: center;
    column-gap: var(--space-4);
    row-gap: var(--space-1);
    padding-block: var(--space-4);
    border-block-end: var(--rule-1) solid var(--rule);
  }
  .spec-name { margin: 0; font-size: var(--text-sm); font-weight: 500; }
  .bar-thumb { grid-row: 1 / span 2; width: 100%; height: auto; fill: var(--fg); aspect-ratio: 2 / 1; }
  .spec-stack { grid-column: 2; }
  @container (min-width: 40rem) {
    .spec-row { grid-template-columns: 7rem minmax(0, 1fr) minmax(0, 1fr); }
    .bar-thumb { grid-row: 1; }
    .spec-stack { grid-column: 3; text-align: end; }
  }
  .work-also { margin-block-start: var(--space-6); font-size: var(--text-sm); }
```
If `.work-also` already has rules in `site.css`, merge instead of duplicating.

- [ ] **Step 6: Verify**

```bash
npm run lint && npm run build
```
Expected: pass. In the browser at 375 px and 1440 px, the "More" section shows four rows, each with a distinct bar thumbnail (same page reload gives identical thumbnails), the name as a link and the stack in small mono caps; the thumbnail is left of the text on narrow screens and the stack moves right on wide.

- [ ] **Step 7: Commit (only if OK'd)**

```bash
git add -A components app styles
git commit -m "feat: spec-sheet work rows with bar thumbnails"
```

---

### Task 5: Apply the rule scale, then verify everything

**Files:**
- Modify: `styles/typography.css`, `styles/components.css`, `styles/site.css`, `styles/prose.css` (literal border/outline/underline widths)

**Interfaces:**
- Consumes: `--rule-1/2/4/8` (Task 2), everything from Tasks 3–4.
- Produces: nothing new; this task is the acceptance pass.

- [ ] **Step 1: List literal widths**

```bash
grep -nE "(border|outline)[a-z-]*:[^;]*[0-9.]+px|text-decoration-thickness:[^;]*[0-9.]+px" styles/*.css | grep -v "var(--rule-" | grep -v "radius"
```
Expected: a list of declarations still using literal pixel widths.

- [ ] **Step 2: Convert them**

For each line listed: use `var(--rule-1)` for `1px`, `var(--rule-2)` for `2px`, `var(--rule-4)` for `3px`–`4px`, `var(--rule-8)` for larger emphasis. Link underlines in `styles/typography.css` (the `:is(.t-link, .prose a, ...)` rules near lines 75–90) use `text-decoration-thickness: var(--rule-1)` at rest and `var(--rule-2)` on hover/focus. Focus rings are `var(--rule-2)`. Re-run the Step 1 command. Expected: no output.

- [ ] **Step 3: Contrast**

Run:

```bash
node -e '
const lin=c=>{c/=255;return c<=0.04045?c/12.92:((c+0.055)/1.055)**2.4};
const L=h=>{const n=parseInt(h.slice(1),16);return 0.2126*lin(n>>16)+0.7152*lin((n>>8)&255)+0.0722*lin(n&255)};
const cr=(a,b)=>{const x=L(a),y=L(b);return ((Math.max(x,y)+0.05)/(Math.min(x,y)+0.05)).toFixed(2)};
console.log("light fg on surface", cr("#0B0B0C","#FFFFFF"));
console.log("light muted on surface", cr("#55555B","#FFFFFF"));
console.log("dark fg on surface", cr("#F4F4F4","#0B0B0C"));
console.log("dark muted on surface", cr("#A1A1A6","#0B0B0C"));
console.log("action-fg on action", cr("#0B0B0C","#FF5B1F"));
console.log("action vs light surface (non-text)", cr("#FF5B1F","#FFFFFF"));
console.log("action vs dark surface (non-text)", cr("#FF5B1F","#0B0B0C"));
'
```
Expected: text pairs at least 4.5, the non-text action edge at least 3. If `--fg-muted` (light) is below 4.5, darken it in `styles/tokens.css` until it passes. Report any pair that still fails instead of changing hues.

- [ ] **Step 4: Full checks**

```bash
npm run lint && npm test && npm run build
```
Expected: all pass.

- [ ] **Step 5: Browser acceptance**

With `npm run dev`, at 375, 768 and 1440 px, in light and dark, and with reduced motion on:
- Hero, "DollarDeploy" case, "More" rows, footer, `/portfolio`, a project page and `/blog` all render with no layout break and no cobalt.
- Console: zero errors. `Network`: no 404s other than the optional `/fonts/trial/trial.css` (only requested when `NEXT_PUBLIC_TRIAL_FONTS=1`).
- Tab through the page: every focus ring is a 2px ink outline and visible on both themes.
- Mobile Lighthouse on `/`: performance and accessibility no worse than the Task 2 baseline.

- [ ] **Step 6: Optional, local only: try Söhne**

If you have the trial files, put them in `public/fonts/trial/` with a `trial.css` that declares `@font-face { font-family: "Sohne Trial"; src: url("./sohne-trial.woff2") format("woff2"); font-weight: 100 900; }` and `:root { --font-trial: "Sohne Trial", var(--font-inter-tight); }`, then run `NEXT_PUBLIC_TRIAL_FONTS=1 npm run dev`. Confirm `git status` shows nothing under `public/fonts/trial/`.

- [ ] **Step 7: Commit (only if OK'd)**

```bash
git add -A styles
git commit -m "style: apply the 1/2/4/8 rule scale"
```

---

## Self-review (spec coverage)

- Hero bar field, word as luminance, pointer, drift, reduced motion, aria, h1 in DOM, DPR cap, visibility pause, resize debounce, remove sky: Task 3.
- Thickness scale tokens and use everywhere: Tasks 2 and 5.
- Work rows and generated thumbnails, DollarDeploy untouched: Task 4 (year column dropped, see Spec deltas).
- Type: two families, free font ships, trial local only, `.t-label`, tabular numbers not needed (no changing numbers on the page): Task 2 and Task 5 step 6.
- Layout grid, margins, grouping by space, container queries: Tasks 3 and 4.
- Colour: semantic tokens, one orange accent, measured contrast: Tasks 2 and 5.
- Tests: `lib/bars.test.mjs` (Task 1) plus manual browser checks (Task 5).
- Types are consistent: `barWidth(lum, noise, bump, colW)` is called with those four arguments in `BarField` and `thumbWidths`; `SpecRow` props match the call in `app/page.tsx`.
