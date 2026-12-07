import test from "node:test";
import assert from "node:assert/strict";
import { investmentTotals } from "../lib/bank-values.ts";

test("uses the reported gross amount and retains net values for comparison", () => {
  const values = investmentTotals([
    { id: "a", name: "Caixinha", balance: 37907.49, grossBalance: 38508, currency: "BRL", status: "ACTIVE" }
  ]);
  assert.equal(values.displayed, 38508);
  assert.equal(values.net, 37907.49);
  assert.equal(values.basis, "bruto");
});

test("falls back to complete net totals when any gross value is missing", () => {
  const values = investmentTotals([
    { id: "a", name: "A", balance: 100, grossBalance: 120, currency: "BRL", status: "ACTIVE" },
    { id: "b", name: "B", balance: 200, currency: "BRL", status: "ACTIVE" }
  ]);
  assert.equal(values.gross, null);
  assert.equal(values.displayed, 300);
  assert.equal(values.basis, "líquido");
  assert.equal(investmentTotals([{ id: "c", name: "C", balance: null, currency: "BRL", status: "ACTIVE" }]).displayed, null);
});
