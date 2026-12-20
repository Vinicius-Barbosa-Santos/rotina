import test from "node:test";
import assert from "node:assert/strict";
import { personalTrajectory } from "../lib/personal-trajectory.ts";

test("registered costs leave a positive margin but missing variables prevent a green budget", () => {
  const result = personalTrajectory(33594.99, 6500, 3902.74, 1400, null);
  assert.equal(result.reserve, "good");
  assert.equal(result.budget, "improve");
  assert.equal(result.overall, "improve");
  assert.ok(Math.abs(result.margin! - 1197.26) < 0.001);
  assert.ok(Math.abs(result.coverage! - 8.608) < 0.001);
});
test("variables are included once and a deficit overrides missing coverage", () => {
  assert.equal(personalTrajectory(40000, 6500, 3902.74, 1400, 500).overall, "good");
  assert.equal(personalTrajectory(40000, 6500, 3902.74, 1400, 600).budget, "improve");
  assert.equal(personalTrajectory(40000, 6500, 3902.74, 1400, 1300).overall, "attention");
  assert.equal(personalTrajectory(40000, 100, 0, 1400, null).overall, "unknown");
});
test("coverage boundaries and invalid or absent data do not produce false assurance", () => {
  assert.equal(personalTrajectory(6000, 3000, 1000, 500, 0).reserve, "good");
  assert.equal(personalTrajectory(3000, 3000, 1000, 500, 0).reserve, "improve");
  assert.equal(personalTrajectory(2999, 3000, 1000, 500, 0).reserve, "attention");
  assert.equal(personalTrajectory(40000, 6500, 0, 1400, null).overall, "unknown");
  assert.equal(personalTrajectory(NaN, 6500, 3902.74, 1400, null).overall, "unknown");
  assert.equal(personalTrajectory(40000, 6500, 3902.74, 0, 0).budget, "improve");
});
