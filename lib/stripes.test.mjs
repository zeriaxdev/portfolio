import test from "node:test";
import assert from "node:assert/strict";
import { columnCount, composeField, stripeThickness } from "./stripes.ts";

const WIDTHS = [375, 900, 1440, 1920];

test("composeField is deterministic and seed-sensitive", () => {
  assert.deepEqual(composeField(11, 1440, 700), composeField(11, 1440, 700));
  assert.notDeepEqual(composeField(11, 1440, 700), composeField(12, 1440, 700));
});

test("columns tile [0,w] exactly", () => {
  for (const w of WIDTHS) {
    const { columns } = composeField(11, w, 700);
    assert.equal(columns.length, columnCount(w));
    assert.equal(columns[0].x, 0);
    let sum = 0;
    for (let i = 0; i < columns.length; i++) {
      if (i > 0) assert.equal(columns[i].x, columns[i - 1].x + columns[i - 1].w);
      assert.ok(columns[i].w > 0);
      sum += columns[i].w;
    }
    assert.ok(Math.abs(sum - w) < 1e-9, `sum ${sum} vs ${w}`);
  }
});

test("columnCount breakpoints", () => {
  assert.equal(columnCount(375), 4);
  assert.equal(columnCount(900), 5);
  assert.equal(columnCount(1440), 7);
});

test("column tops and pitches are in range", () => {
  for (const w of WIDTHS) {
    for (const seed of [1, 11, 99]) {
      for (const c of composeField(seed, w, 700).columns) {
        assert.ok(c.top >= 0 && c.top <= 350, `top ${c.top}`);
        assert.ok(c.pitch >= 24 * 0.75 - 1e-9 && c.pitch <= 44, `pitch ${c.pitch}`);
        if (w >= 640) assert.ok(c.pitch >= 24, `pitch ${c.pitch}`);
      }
    }
  }
});

test("blocks and cuts lie inside the field", () => {
  for (const w of WIDTHS) {
    for (const seed of [1, 11, 99]) {
      const h = 700;
      const { blocks, cuts } = composeField(seed, w, h);
      assert.ok(blocks.length >= 4 && blocks.length <= 6, `blocks ${blocks.length}`);
      assert.ok(cuts.length >= 2 && cuts.length <= 3, `cuts ${cuts.length}`);
      for (const r of [...blocks, ...cuts]) {
        assert.ok(r.w > 0 && r.h > 0);
        assert.ok(r.x >= 0 && r.y >= 0 && r.x + r.w <= w + 1e-9 && r.y + r.h <= h + 1e-9, JSON.stringify(r));
      }
    }
  }
});

test("stripeThickness is bounded and monotonic in y", () => {
  const h = 700;
  for (const c of composeField(11, 1440, h).columns) {
    for (let yi = 0; yi <= 20; yi++) {
      for (const noise of [0, 0.3, 0.5, 0.9, 1]) {
        for (const bump of [0, 0.5, 1]) {
          const t = stripeThickness(c, (yi / 20) * h, h, noise, bump);
          assert.ok(t >= 0 && t <= c.pitch, `t ${t}`);
        }
      }
    }
    let prev = -1;
    for (let i = 0; i < 40; i++) {
      const t = stripeThickness(c, (i / 39) * h, h, 0.5, 0);
      assert.ok(t >= prev - 1e-9, `non-monotonic at ${i}`);
      prev = t;
    }
  }
});
