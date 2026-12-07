import assert from "node:assert/strict";
import test from "node:test";
import { applyBankImport, prepareBankImport } from "../lib/bank-import.ts";
import { budgetRow, createFinanceMonth, investment, investmentBalance, isFinanceData, summarizeFinance } from "../lib/finance.ts";
import type { BankSnapshot } from "../lib/bank-types.ts";

function snapshot(): BankSnapshot {
  return {
    fetchedAt: "2026-12-07", updatedAt: "2026-12-07", status: "UPDATED", month: "2026-12",
    warnings: [], accounts: [], bills: [],
    transactions: [
      { id: "a", accountName: "Conta", accountType: "BANK", date: "2026-12-01", description: "Mercado", category: "Supermercado", amount: -30, currency: "BRL", status: "POSTED" },
      { id: "b", accountName: "Conta", accountType: "BANK", date: "2026-12-01", description: "PIX pessoal", category: "Transfers", amount: -100, currency: "BRL", status: "POSTED" },
      { id: "c", accountName: "Cartão", accountType: "CREDIT", date: "2026-12-02", description: "Compra", category: "Food", amount: 60, type: "DEBIT", currency: "BRL", status: "POSTED" }
    ],
    investments: [{ id: "i", name: "Caixinha", balance: 500, currency: "BRL", status: "ACTIVE" }]
  };
}

test("imports selected transactions idempotently without replacing manual entries", () => {
  const bank = snapshot();
  const entries = prepareBankImport(bank);
  assert.deepEqual(entries.map((row) => row.selected), [true, false, false]);
  assert.equal(entries[2].direction, "expenses");
  const month = createFinanceMonth();
  month.expenses = [{ ...budgetRow("Supermercado"), planned: 80, actual: 10, transactions: [] }];
  const first = applyBankImport(month, entries, bank, true);
  const second = applyBankImport(first, entries, bank, true);
  assert.equal(summarizeFinance(second).expenses, 40);
  assert.equal(second.expenses[0].planned, 80);
  assert.equal(second.investments.length, 1);
  assert.equal(month.expenses[0].transactions.length, 0);
  assert.ok(isFinanceData({ version: 1, goal: 1000000, months: { "2026-12": second } }));

  entries[0].category = "Compras";
  const moved = applyBankImport(second, entries, bank, false);
  assert.equal(summarizeFinance(moved).expenses, 40);
  assert.equal(moved.expenses.find((row) => row.name === "Compras")?.transactions.length, 1);
});

test("refreshes imported balances, preserves manual positions, and removes closed positions", () => {
  const bank = snapshot();
  const month = applyBankImport(createFinanceMonth(), [], bank, true);
  month.investments[0].contribution = 100;
  bank.investments[0].balance = 700;
  const updated = applyBankImport(month, [], bank, true);
  assert.equal(updated.investments[0].contribution, 100);
  assert.equal(investmentBalance(updated.investments[0]), 700);

  updated.investments.push({ ...investment("Manual"), opening: 200 });
  bank.investments = [];
  const closed = applyBankImport(updated, [], bank, true);
  assert.equal(closed.investments.length, 1);
  assert.equal(closed.investments[0].name, "Manual");
});

test("rejects incomplete investment imports before modifying the budget", () => {
  const bank = snapshot();
  bank.warnings = ["Consulta parcial"];
  const month = createFinanceMonth();
  assert.throws(() => applyBankImport(month, [], bank, true), /incompleta/);
  assert.equal(month.investments.length, 0);
});
