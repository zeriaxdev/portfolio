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
