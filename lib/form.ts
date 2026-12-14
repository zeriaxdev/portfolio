export type Ball = { cx: number; cy: number; r: number };

const RADII = [0.22, 0.3, 0.18];
const PHASE_X = [0, 2.1, 4.2];
const PHASE_Y = [0.7, 3.3, 5.1];

/** Three balls on slow Lissajous-style paths inside a w x h stage at time t (milliseconds). Deterministic. */
export function balls(t: number, w: number, h: number): Ball[] {
  const m = Math.min(w, h);
  return RADII.map((k, i) => ({
    cx: w * (0.5 + 0.28 * Math.sin(t / 5200 + PHASE_X[i])),
    cy: h * (0.5 + 0.26 * Math.sin(t / 4300 + PHASE_Y[i])),
    r: k * m,
  }));
}

/** Metaball field: sum over balls of r*r / (dx*dx + dy*dy + 1). Always >= 0. */
export function fieldAt(bs: Ball[], x: number, y: number): number {
  let v = 0;
  for (const b of bs) {
    const dx = x - b.cx;
    const dy = y - b.cy;
    v += (b.r * b.r) / (dx * dx + dy * dy + 1);
  }
  return v;
}

/** smoothstep(0.5, 1.5, v) in [0, 1]: 0 for v <= 0.5, 1 for v >= 1.5, monotonic. */
export function coverage(v: number): number {
  const s = Math.min(1, Math.max(0, v - 0.5));
  return s * s * (3 - 2 * s);
}

/** Line thickness in px: minPx + (0.94 * pitch - minPx) * cov. */
export function lineThickness(pitch: number, cov: number, minPx: number): number {
  return minPx + (0.94 * pitch - minPx) * cov;
}
