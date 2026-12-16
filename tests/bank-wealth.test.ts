import test from "node:test";
import assert from "node:assert/strict";
import { bankWealth } from "../lib/bank-wealth.ts";
import type { BankSnapshot } from "../lib/bank-types.ts";
const snapshot = (): BankSnapshot => ({ month: "2026-12", fetchedAt: "2026-12-16T12:00:00Z", updatedAt: null, status: "UPDATED", warnings: [], bills: [], transactions: [],
  accounts: [{ id: "cash", name: "Conta", type: "BANK", balance: 1167.93, currency: "BRL" }, { id: "card", name: "Cartão", type: "CREDIT", balance: 3757.3, currency: "BRL" }],
  investments: [{ id: "a", name: "RDB", balance: 37907.49, grossBalance: 38508.33, status: "ACTIVE", currency: "BRL" }] });
test("adds cash to gross and net holdings without including card balances", () => {
  const result = bankWealth(snapshot());
  assert.equal(result.totalGross, 39676.26);
  assert.equal(result.totalNet, 39075.42);
});
test("keeps incomplete gross and net totals separate and rejects missing cash", () => {
  const data = snapshot(); data.investments[0].grossBalance = null;
  assert.equal(bankWealth(data).totalGross, null);
  assert.equal(bankWealth(data).totalNet, 39075.42);
  data.accounts[0].balance = null;
  assert.equal(bankWealth(data).totalNet, null);
});
test("does not treat failed holdings queries as zero investments", () => {
  const data = snapshot(); data.investments = []; data.warnings = ["Os investimentos não puderam ser consultados."];
  assert.equal(bankWealth(data).totalGross, null);
  data.warnings = [];
  assert.equal(bankWealth(data).totalGross, 1167.93);
});
test("ignores foreign currency and withdrawn positions", () => {
  const data = snapshot();
  data.investments.push({ ...data.investments[0], id: "foreign", currency: "USD" }, { ...data.investments[0], id: "closed", status: "TOTAL_WITHDRAWAL" });
  data.accounts.push({ ...data.accounts[0], id: "usd", currency: "USD" });
  assert.equal(bankWealth(data).totalGross, 39676.26);
});
