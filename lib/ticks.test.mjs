import test from "node:test";
import assert from "node:assert/strict";
import { tickRows, seedFrom } from "./ticks.ts";

const COLS = 160;
const ROWS = 10;

test("tickRows is deterministic and seed-sensitive", () => {
  assert.deepEqual(tickRows(7, COLS, ROWS), tickRows(7, COLS, ROWS));
  assert.notDeepEqual(tickRows(7, COLS, ROWS), tickRows(8, COLS, ROWS));
  assert.notEqual(seedFrom("portfolio"), seedFrom("blog"));
});

test("every tick is inside the grid with w in (0,1], h 0.8, x centred in its column", () => {
  for (const seed of [1, 2, 3, 99]) {
    for (const t of tickRows(seed, COLS, ROWS)) {
      assert.ok(t.w > 0 && t.w <= 1);
      assert.equal(t.h, 0.8);
      assert.ok(t.x >= 0 && t.x + t.w <= COLS + 1e-9);
      assert.ok(t.y >= 0 && t.y + t.h <= ROWS + 1e-9);
      assert.ok(Number.isInteger(t.y));
      const k = t.x - (1 - t.w) / 2;
      assert.ok(Math.abs(k - Math.round(k)) < 1e-9);
    }
  }
});

test("rows start at ragged x", () => {
  const ticks = tickRows(5, COLS, ROWS);
  const lefts = new Set();
  for (let r = 0; r < ROWS; r++) lefts.add(Math.min(...ticks.filter((t) => t.y === r).map((t) => t.x)));
  assert.ok(lefts.size >= 5, `got ${lefts.size}`);
});

test("ticks thin out to the right", () => {
  const ticks = tickRows(5, COLS, ROWS);
  const mean = (a) => a.reduce((s, t) => s + t.w, 0) / a.length;
  const left = ticks.filter((t) => t.x < COLS / 3);
  const right = ticks.filter((t) => t.x >= (COLS * 2) / 3);
  assert.ok(mean(left) > mean(right));
});

test("some row opens with a solid burst of 3+ ticks", () => {
  const found = [1, 2, 3].some((seed) => {
    const ticks = tickRows(seed, COLS, ROWS);
    for (let r = 0; r < ROWS; r++) {
      const row = ticks.filter((t) => t.y === r).sort((a, b) => a.x - b.x);
      let n = 0;
      while (n < row.length && row[n].w === 1) n++;
      if (n >= 3) return true;
    }
    return false;
  });
  assert.ok(found);
});
