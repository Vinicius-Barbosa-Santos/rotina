import test from "node:test";
import assert from "node:assert/strict";
import { portfolioReturn } from "../lib/portfolio-return.ts";
import type { BankInvestment } from "../lib/bank-types.ts";
const item = (extra: Partial<BankInvestment>): BankInvestment => ({ id: "a", name: "RDB", balance: 1000, grossBalance: 1000, currency: "BRL", status: "ACTIVE", ...extra });
test("weights contracted CDI percentages by gross holdings using daily compounding", () => {
  const result = portfolioReturn([item({ rateType: "CDI", rate: 100 }), item({ id: "b", grossBalance: 3000, rateType: "CDI", rate: 120 })], 13.75, 0.05);
  const a = (Math.pow(1.0005, 252) - 1) * 100;
  const b = (Math.pow(1.0006, 252) - 1) * 100;
  assert.ok(Math.abs(result.annualRate! - (a + b * 3) / 4) < 1e-8);
  assert.equal(result.coverage, 1);
});
test("requires full portfolio coverage and never substitutes Selic for missing CDI", () => {
  assert.equal(portfolioReturn([item({ rateType: "CDI", rate: 100 })], 13.75, null).annualRate, null);
  const result = portfolioReturn([item({ fixedAnnualRate: 12 }), item({ id: "b" })], 13.75, null);
  assert.equal(result.annualRate, null);
  assert.equal(result.coverage, 0.5);
  assert.equal(portfolioReturn([item({ rateType: "IPCA", fixedAnnualRate: 6 })], 13.75, null).annualRate, null);
});
test("handles fixed rates, indexed spreads and missing balances", () => {
  assert.equal(portfolioReturn([item({ fixedAnnualRate: 12 })], 13.75, null).annualRate, 12);
  const result = portfolioReturn([item({ rateType: "SELIC", rate: 100, fixedAnnualRate: 5 })], 10, null);
  assert.ok(Math.abs(result.annualRate! - 15.5) < 1e-8);
  assert.equal(portfolioReturn([item({ grossBalance: null, fixedAnnualRate: 12 })], 13.75, null).annualRate, null);
});
