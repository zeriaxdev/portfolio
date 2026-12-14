/** Stripe-field composition. Pure and deterministic, so it is testable and identical on server and client. */

// Local copy of bars.hash: tsc rejects the `.ts` import path node's test runner needs, and tsconfig stays untouched.
function hash(seed: number, x: number, y: number): number {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(seed | 0, 2246822519);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export type Column = { x: number; w: number; top: number; pitch: number; speed: number; bias: number; gamma: number };
export type Rect = { x: number; y: number; w: number; h: number };
export type Field = { columns: Column[]; blocks: Rect[]; cuts: Rect[] };

export function columnCount(w: number): number {
  return w < 640 ? 4 : w < 1100 ? 5 : 7;
}

/** Seeded value in [lo, hi) for slot (a, b). */
const rand = (seed: number, a: number, b: number, lo: number, hi: number): number =>
  lo + hash(seed, a, b) * (hi - lo);

export function composeField(seed: number, w: number, h: number): Field {
  const n = columnCount(w);
  const scale = w < 640 ? 0.8 : 1;

  // Column widths vary 0.6x..1.6x; cumulative edges are rounded so the columns tile [0, w] exactly.
  const weights: number[] = [];
  let total = 0;
  for (let i = 0; i < n; i++) {
    const wt = rand(seed, i, 1, 0.6, 1.6);
    weights.push(wt);
    total += wt;
  }
  const columns: Column[] = [];
  let acc = 0;
  let prev = 0;
  for (let i = 0; i < n; i++) {
    acc += weights[i];
    const edge = i === n - 1 ? w : Math.round((acc / total) * w);
    columns.push({
      x: prev,
      w: edge - prev,
      top: rand(seed, i, 2, 0, 0.5 * h),
      pitch: rand(seed, i, 3, 10, 18) * scale,
      speed: rand(seed, i, 6, 5, 12) * (i % 2 === 0 ? -1 : 1),
      bias: rand(seed, i, 4, 0.02, 0.1),
      gamma: rand(seed, i, 5, 2.2, 3.2),
    });
    prev = edge;
  }

  // Big solid masses in the lower 60% of the field, one or two whole columns wide, not snapped to the pitch.
  const blocks: Rect[] = [];
  const nb = 3 + Math.floor(hash(seed, 100, 0) * 3);
  for (let k = 0; k < nb; k++) {
    const ci = Math.floor(hash(seed, 101, k) * n);
    const span = hash(seed, 102, k) < 0.35 && ci < n - 1 ? 2 : 1;
    const c = columns[ci];
    const bw = span === 2 ? c.w + columns[ci + 1].w : c.w;
    const bh = rand(seed, 103, k, 0.08 * h, 0.24 * h);
    const y = 0.4 * h + hash(seed, 104, k) * (0.6 * h - bh);
    blocks.push({ x: c.x, y, w: bw, h: bh });
  }

  // Thin black cuts inside the first few blocks.
  const cuts: Rect[] = [];
  const nc = 2 + Math.floor(hash(seed, 110, 0) * 2);
  for (let k = 0; k < nc; k++) {
    const b = blocks[k];
    const ch = Math.min(b.h, rand(seed, 111, k, 2, 5));
    const cw = b.w * rand(seed, 112, k, 0.5, 1);
    cuts.push({
      x: b.x + hash(seed, 113, k) * (b.w - cw),
      y: b.y + hash(seed, 114, k) * (b.h - ch),
      w: cw,
      h: ch,
    });
  }

  return { columns, blocks, cuts };
}

/** Stripe thickness in px for a stripe whose top edge is at y in column c; result in [0, c.pitch]. */
export function stripeThickness(c: Column, y: number, h: number, noise: number, bump: number): number {
  const span = Math.max(1, h - c.top);
  const yn = Math.min(1, Math.max(0, (y - c.top) / span));
  let cov = c.bias + (1 - c.bias) * yn ** c.gamma;
  cov += (noise - 0.5) * 0.35 + bump * 0.5;
  return Math.min(1, Math.max(0, cov)) * c.pitch;
}

/** Vertical offset of a column's stripes in [0, pitch); even columns crawl up, odd ones down. */
export function stripePhase(c: Column, tMs: number): number {
  return (((c.speed * tMs) / 1000) % c.pitch + c.pitch) % c.pitch;
}

/** Top edge of a column at time tMs; the ragged tops slowly breathe. */
export function columnTop(c: Column, h: number, tMs: number, index: number): number {
  return Math.min(0.55 * h, Math.max(0, c.top + 0.04 * h * Math.sin(tMs / 6000 + index * 1.7)));
}
