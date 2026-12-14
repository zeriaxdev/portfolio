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
