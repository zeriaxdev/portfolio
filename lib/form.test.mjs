import test from "node:test";
import assert from "node:assert/strict";
import { balls, fieldAt, coverage, lineThickness } from "./form.ts";

test("balls: deterministic, three, positive radii, inside the stage", () => {
  for (const [w, h] of [[1440, 560], [375, 400]]) {
    assert.deepEqual(balls(1234, w, h), balls(1234, w, h));
    for (let t = 0; t <= 60000; t += 1000) {
      const bs = balls(t, w, h);
      assert.equal(bs.length, 3);
      for (const b of bs) {
        assert.ok(b.r > 0);
        assert.ok(b.cx >= 0 && b.cx <= w);
        assert.ok(b.cy >= 0 && b.cy <= h);
      }
    }
  }
  assert.notDeepEqual(balls(0, 1440, 560), balls(5000, 1440, 560));
});

test("fieldAt: non-negative and peaks at a ball centre", () => {
  const bs = balls(3000, 1440, 560);
  for (let x = 0; x <= 1440; x += 60) for (let y = 0; y <= 560; y += 40) assert.ok(fieldAt(bs, x, y) >= 0);
  const b = bs[1];
  assert.ok(fieldAt([b], b.cx, b.cy) > fieldAt([b], b.cx + 4 * b.r, b.cy));
});

test("coverage: 0 below, 1 above, monotonic, in range", () => {
  assert.equal(coverage(0.5), 0);
  assert.equal(coverage(0), 0);
  assert.equal(coverage(1.5), 1);
  assert.equal(coverage(9), 1);
  let prev = 0;
  for (let i = 0; i <= 50; i++) {
    const c = coverage(i * 0.04);
    assert.ok(c >= 0 && c <= 1 && c >= prev);
    prev = c;
  }
});

test("lineThickness: bounds, endpoints, monotonic", () => {
  let prev = 0;
  for (let i = 0; i <= 20; i++) {
    const th = lineThickness(9, i / 20, 0.75);
    assert.ok(th >= 0.75 && th <= 0.94 * 9 + 1e-9 && th >= prev);
    prev = th;
  }
  assert.equal(lineThickness(9, 0, 0.75), 0.75);
  assert.ok(Math.abs(lineThickness(9, 1, 0.75) - 0.94 * 9) < 1e-9);
});
