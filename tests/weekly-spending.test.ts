import test from "node:test";
import assert from "node:assert/strict";
import { weeklySpending } from "../lib/weekly-spending.ts";
test("divides current balance until next fifth including partial week", () => {
  const result = weeklySpending(1182.93, "2026-12-07");
  assert.equal(result.targetDate, "2027-01-05");
  assert.equal(result.days, 29);
  assert.equal(result.daily, 40.79);
  assert.equal(result.weekly, 285.53);
  assert.equal(result.periods.at(-1)!.days, 1);
  assert.ok(result.periods.reduce((sum, p) => sum + p.amount, 0) <= 1182.93);
});
test("fifth begins new cycle and year/leap boundaries work", () => {
  assert.equal(weeklySpending(100, "2027-01-05").targetDate, "2027-02-05");
  assert.equal(weeklySpending(100, "2028-02-28").days, 6);
  assert.equal(weeklySpending(100, "2027-01-04").weekly, 100);
});
test("does not propose spending missing balances or overdrafts", () => {
  assert.equal(weeklySpending(null, "2027-01-01").weekly, null);
  assert.equal(weeklySpending(-100, "2027-01-01").weekly, 0);
  assert.equal(weeklySpending(100, "2027-01-01").weekly, 100);
});
