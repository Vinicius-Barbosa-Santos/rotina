import test from "node:test";
import assert from "node:assert/strict";
import { projectWealth } from "../lib/wealth-projection.ts";

test("compounds effective annual returns monthly with end-of-month deposits", () => {
  const result = projectWealth(1000, 100, 1e9, 12, 12);
  const rate = Math.pow(1.12, 1 / 12) - 1;
  const expected = 1000 * 1.12 + 100 * (1.12 - 1) / rate;
  assert.ok(Math.abs(result.balances[12] - expected) < 1e-7);
});
test("finds first month reaching goal and responds to higher contributions", () => {
  const low = projectWealth(38508.33, 750, 1000000, 13.75);
  const high = projectWealth(38508.33, 1500, 1000000, 13.75);
  assert.ok(low.months !== null && high.months !== null && high.months < low.months);
  assert.ok(low.balances[low.months!] >= 1000000);
  assert.ok(low.balances[low.months! - 1] < 1000000);
});
test("handles zero return, achieved goal, and unreachable goal", () => {
  assert.equal(projectWealth(100, 10, 120, 0).months, 2);
  assert.equal(projectWealth(120, 0, 120, 0).months, 0);
  assert.equal(projectWealth(100, 0, 120, 0).months, null);
});
