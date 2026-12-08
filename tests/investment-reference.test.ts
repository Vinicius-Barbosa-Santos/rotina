import test from "node:test";
import assert from "node:assert/strict";
import { investmentReference } from "../lib/investment-reference.ts";
import type { BankInvestment } from "../lib/bank-types.ts";
const item = (date?: string): BankInvestment => ({ id: "a", name: "RDB", balance: 100, currency: "BRL", status: "ACTIVE", referenceDate: date });
test("shows asset dates rather than connection update time and flags incomplete dates", () => {
  assert.equal(investmentReference([item()]), "Data da posição não informada pelo banco");
  assert.equal(investmentReference([item("2026-12-04T00:00:00Z")]), "Posição dos investimentos: 04/12/2026");
  assert.equal(investmentReference([item("2026-12-07"), item("2026-12-04"), item()]), "Posição dos investimentos: 04/12/2026 a 07/12/2026 · algumas aplicações sem data informada");
});
