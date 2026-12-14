/** Tick-band composition (reference B). Pure and deterministic, so it is testable and identical on server and client. */

// Local copy of the hash in stripes.ts: tsc rejects `.ts` import paths, so lib files stay import-free.
function hash(seed: number, n: number): number {
  let h = Math.imul(n | 0, 374761393) ^ Math.imul(seed | 0, 2246822519);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/** FNV-1a: a stable numeric seed from a page name. */
export function seedFrom(s: string | number): number {
  const str = String(s);
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export type Tick = { x: number; y: number; w: number; h: number };

/** Rows of vertical ticks: ragged start, solid at the start, thinning to hairlines rightwards, dropping out. */
export function tickRows(seed: number, cols: number, rows: number): Tick[] {
  const out: Tick[] = [];
  for (let r = 0; r < rows; r++) {
    const xs = Math.floor(hash(seed, r) * 0.45 * cols);
    const burst = hash(seed, r + 5003) < 1 / 3 ? 3 + Math.floor(hash(seed, r + 7001) * 5) : 0;
    for (let k = xs; k < cols; k++) {
      const u = (k - xs) / (cols - xs);
      const solid = k - xs < burst;
      const f = solid ? 1 : (1 - u) ** 2.2;
      if (!solid && hash(seed, r * 977 + k) > 0.55 + 0.45 * (1 - u)) continue;
      if (f < 0.05) continue;
      out.push({ x: k + (1 - f) / 2, y: r, w: f, h: 0.8 });
    }
  }
  return out;
}
