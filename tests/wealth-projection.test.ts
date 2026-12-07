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

import { projectDatedWealth, ageOnDate, validPlanDate } from "../lib/wealth-projection.ts";
test("uses exact birthday and validates leap dates", () => {
  assert.equal(ageOnDate("1997-10-21", "2027-10-20"), 29);
  assert.equal(ageOnDate("1997-10-21", "2027-10-21"), 30);
  assert.equal(validPlanDate("2027-02-29"), false);
  assert.equal(validPlanDate("2028-02-29"), true);
});
test("waits until first deposit while existing wealth earns returns", () => {
  const result = projectDatedWealth(1000, 750, 1750, 12, "2026-12-07", "2027-01-15");
  assert.equal(result.targetDate, "2027-01-15");
  assert.equal(result.points[1].contribution, 750);
  assert.ok(result.points[1].balance > 1750);
});
test("keeps deposit day, handles short months and avoids replaying past deposits", () => {
  const result = projectDatedWealth(100, 100, 400, 0, "2026-12-07", "2027-01-31");
  assert.deepEqual(result.points.map((p) => p.date), ["2026-12-07", "2027-01-31", "2027-02-28", "2027-03-31"]);
  const past = projectDatedWealth(100, 100, 200, 0, "2026-12-07", "2026-01-15");
  assert.equal(past.targetDate, "2026-12-15");
});
test("can reach the goal from interest before the first deposit", () => {
  const result = projectDatedWealth(1000, 750, 1010, 12, "2026-12-07", "2027-12-07");
  assert.ok(result.targetDate! < "2027-12-07");
  assert.equal(result.points.at(-1)!.contribution, 0);
});
