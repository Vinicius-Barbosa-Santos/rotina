import test from "node:test";
import assert from "node:assert/strict";
import { trajectoryAssessment } from "../lib/trajectory-assessment.ts";
import { balanceOnDate } from "../lib/wealth-projection.ts";
test("uses visible goal-based thresholds without declaring financial health", () => {
  assert.equal(trajectoryAssessment(1000000, 1000000).status, "good");
  assert.equal(trajectoryAssessment(999999, 1000000).status, "improve");
  assert.equal(trajectoryAssessment(800000, 1000000).status, "improve");
  assert.equal(trajectoryAssessment(799999, 1000000).status, "attention");
  assert.equal(trajectoryAssessment(NaN, 1000000).status, "unknown");
});
test("evaluates exactly at deadline without adding later deposits", () => {
  assert.equal(balanceOnDate(1000, 100, 0, "2027-01-01", "2027-02-01", "2027-02-15"), 1100);
  assert.equal(balanceOnDate(1000, 100, 0, "2027-01-01", "2027-02-01", "2027-02-01"), 1100);
  assert.equal(balanceOnDate(1000, 100, 0, "2027-01-01", "2027-02-01", "2026-12-01"), 1000);
  assert.equal(balanceOnDate(1000, 100, 0, "2027-01-01", "2028-01-01", "2027-12-31"), 1000);
});
test("changing the contribution or deadline changes the projected outcome", () => {
  const low = balanceOnDate(10000, 100, 8, "2027-01-01", "2027-02-01", "2030-01-01");
  const high = balanceOnDate(10000, 1000, 8, "2027-01-01", "2027-02-01", "2030-01-01");
  const later = balanceOnDate(10000, 100, 8, "2027-01-01", "2027-02-01", "2031-01-01");
  assert.ok(high > low);
  assert.ok(later > low);
});
