import assert from "node:assert/strict";
import test from "node:test";
import { applyBankImport, prepareBankImport } from "../lib/bank-import.ts";
import { synchronizeBankBudget } from "../lib/bank-budget-sync.ts";
import { createFinanceMonth, summarizeFinance } from "../lib/finance.ts";
import { categoryLabel, bankStatusLabel } from "../lib/bank-labels.ts";
import type { BankSnapshot } from "../lib/bank-types.ts";

test("synchronizes new movements while preserving classifications and exclusions", () => {
  const snapshot: BankSnapshot = {
    fetchedAt: "2026-12-07", updatedAt: "2026-12-07", month: "2026-12", status: "UPDATED",
    accounts: [], investments: [], bills: [], warnings: [], transactions: [
      { id: "pix", amount: -50, category: "Transfers", description: "Pix loja", accountName: "Conta", accountType: "BANK", currency: "BRL", status: "POSTED", date: "2026-12-01" },
      { id: "excluded", amount: -100, category: "Shopping", description: "Compra", accountName: "Conta", accountType: "BANK", currency: "BRL", status: "POSTED", date: "2026-12-01" }
    ]
  };
  const entries = prepareBankImport(snapshot);
  entries[0].direction = "expenses";
  entries[0].category = "Supermercado";
  entries[1].selected = false;
  const imported = applyBankImport(createFinanceMonth(), entries, snapshot, false);
  imported.syncBankData = true;
  const data = { version: 1 as const, goal: 1000000, months: { "2026-12": imported } };
  snapshot.transactions.push({ ...snapshot.transactions[0], id: "salary", amount: 1000, category: "Salary", description: "Salário" });
  const synced = synchronizeBankBudget(data, snapshot)!;
  assert.equal(summarizeFinance(synced.months["2026-12"]).expenses, 50);
  assert.equal(summarizeFinance(synced.months["2026-12"]).income, 1000);
  assert.equal(synced.months["2026-12"].bankMovements?.find((row) => row.sourceId.endsWith("pix"))?.category, "Supermercado");
  assert.equal(summarizeFinance(synchronizeBankBudget(synced, snapshot)!.months["2026-12"]).expenses, 50);
  imported.syncBankData = false;
  assert.equal(synchronizeBankBudget(data, snapshot), null);
});

test("translates provider categories and statuses without overwriting custom categories", () => {
  assert.equal(categoryLabel("Eating out"), "Restaurantes e lanches");
  assert.equal(categoryLabel("Mutual funds"), "Fundos de investimento");
  assert.equal(categoryLabel("Minha categoria"), "Minha categoria");
  assert.equal(categoryLabel("Unmapped bank label", true), "Outras movimentações");
  assert.equal(bankStatusLabel("POSTED"), "Confirmado");
  assert.equal(bankStatusLabel("UPDATED"), "Atualizado");
});
