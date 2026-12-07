import test from "node:test";
import assert from "node:assert/strict";
import { bankHistoryMonths, monthlyBankReport } from "../lib/bank-monthly-report.ts";
import { automaticCategory } from "../lib/bank-labels.ts";
import type { BankSnapshot, BankTransaction } from "../lib/bank-types.ts";

function data(): BankSnapshot {
  const transaction = (id: string, amount: number, category: string, accountType = "BANK", status = "POSTED", type = "DEBIT"): BankTransaction => ({
    id, amount, category, accountType, status, type, date: "2026-12-05",
    description: category, accountName: "Nubank", currency: "BRL"
  });
  return {
    month: "2026-12", fetchedAt: "2026-12-07", updatedAt: null, status: "UPDATED", warnings: [],
    investments: [], accounts: [{ id: "bank", name: "Conta", type: "BANK", balance: 4400, currency: "BRL" }],
    bills: [{ id: "bill", accountName: "Cartão", dueDate: "2026-12-20", amount: 500, paidAmount: 100, currency: "BRL" }],
    transactions: [
      transaction("salary", 5600, "Salary"), transaction("grocery", -800, "Groceries"),
      transaction("deposit", -750, "Mutual funds"), transaction("redemption", 1000, "Resgate"),
      transaction("card", 400, "Shopping", "CREDIT"), transaction("bill", -400, "Credit card payment"),
      transaction("pending", 100, "Clothing", "CREDIT", "PENDING"), transaction("next", 50, "Food", "CREDIT", "PENDING")
    ]
  };
}

test("calculates cash, purchases, open card transactions and invoice amounts automatically", () => {
  const snapshot = data();
  snapshot.transactions.find((row) => row.id === "next")!.date = "2027-01-05";
  const report = monthlyBankReport(snapshot, "2026-12");
  assert.equal(report.cashIn, 6600);
  assert.equal(report.cashOut, 1950);
  assert.equal(report.income, 5600);
  assert.equal(report.expenses, 1300);
  assert.equal(report.pendingCard, 100);
  assert.equal(report.withdrawals, 1000);
  assert.equal(report.contributions, 750);
  assert.equal(report.billTotal, 500);
  assert.equal(report.dueRemaining, 400);
  assert.ok(report.categories.some((row) => row.name === "Supermercado" && row.amount === 800));
});

test("uses the current open invoice only when its due date belongs to the selected month", () => {
  const snapshot = data();
  snapshot.bills = [];
  snapshot.accounts.push({ id: "card", name: "Cartão", type: "CREDIT", balance: 500, dueDate: "2026-12-20", currency: "BRL" });
  assert.equal(monthlyBankReport(snapshot, "2026-12").billTotal, 500);
  assert.equal(monthlyBankReport(snapshot, "2026-11").billTotal, null);
});

test("provides twelve calendar months and categorizes merchant descriptions", () => {
  assert.equal(bankHistoryMonths("2026-12")[0], "2026-01");
  assert.equal(bankHistoryMonths("2026-12")[11], "2026-12");
  assert.equal(bankHistoryMonths("2026-01")[0], "2025-02");
  assert.equal(automaticCategory({ description: "Compra GIASSI", category: "Sem categoria" }), "Supermercado");
  assert.equal(automaticCategory({ description: "Pedido", merchantName: "Farmácia Panvel", category: "" }), "Farmácia");
  assert.equal(automaticCategory({ description: "Não identificado", category: "" }), "A classificar");
});

test("keeps confirmed and future expense categories separate", () => {
  const snapshot = data();
  snapshot.transactions.find((row) => row.id === "next")!.date = "2027-01-05";
  const report = monthlyBankReport(snapshot, "2026-12");
  assert.equal(report.confirmedExpenseTotal, 1200);
  assert.equal(report.futureExpenseTotal, 100);
  assert.ok(report.confirmedCategories.some((row) => row.name === "Supermercado" && row.amount === 800));
  assert.ok(report.futureCategories.some((row) => row.name === "Roupas e acessórios" && row.amount === 100));
  assert.ok(!report.confirmedCategories.some((row) => row.name === "Roupas e acessórios"));
});
