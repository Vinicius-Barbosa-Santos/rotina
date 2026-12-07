import test from "node:test";
import assert from "node:assert/strict";
import { fixedExpenseTotal, isFixedExpenses } from "../lib/fixed-expenses.ts";
test("totals active fixed expenses in cents and validates saved entries", () => {
  const rows = [{ id: "a", name: "Internet", amount: 99.9, active: true }, { id: "b", name: "Aluguel", amount: 1097, active: true }, { id: "c", name: "Cancelada", amount: 100, active: false }];
  assert.equal(isFixedExpenses(rows), true);
  assert.equal(fixedExpenseTotal(rows), 1196.9);
  assert.equal(isFixedExpenses([{ ...rows[0], amount: -1 }]), false);
  assert.equal(isFixedExpenses([{ ...rows[0], active: "true" }]), false);
});
