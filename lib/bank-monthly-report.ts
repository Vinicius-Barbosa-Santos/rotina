import type { BankSnapshot } from "./bank-types.ts";
import type { FinanceMonth } from "./finance.ts";
import { prepareBankImport } from "./bank-import.ts";

export function monthlyBankReport(snapshot: BankSnapshot, month: string, savedMonth?: FinanceMonth) {
  const selected = { ...snapshot, month };
  const confirmed = prepareBankImport(selected);
  const pending = prepareBankImport({
    ...selected,
    transactions: snapshot.transactions.filter((row) => row.status === "PENDING")
      .map((row) => ({ ...row, status: "POSTED" }))
  });
  const postedIds = new Set(confirmed.map((row) => row.sourceId));
  const saved = new Map((savedMonth?.bankMovements ?? []).map((entry) => [entry.sourceId, entry]));
  const ignored = new Set(savedMonth?.ignoredBankIds ?? []);
  const all = [...confirmed, ...pending].filter((row) => !ignored.has(row.sourceId)).map((row) => ({
    ...row, confirmed: postedIds.has(row.sourceId), direction: saved.get(row.sourceId)?.kind ?? row.direction, category: saved.get(row.sourceId)?.category ?? row.category
  }));
  const sum = (kind: string) => all.filter((row) => row.direction === kind)
    .reduce((value, row) => value + Math.round(row.amount * 100), 0) / 100;
  const bank = confirmed.filter((row) => row.accountType === "BANK");
  const cashIn = bank.filter((row) => row.flow === "in").reduce((sum, row) => sum + Math.round(row.amount * 100), 0) / 100;
  const cashOut = bank.filter((row) => row.flow === "out").reduce((sum, row) => sum + Math.round(row.amount * 100), 0) / 100;
  const confirmedIds = new Set(confirmed.map((row) => row.sourceId));
  const confirmedExpenses = all.filter((row) => row.direction === "expenses" && confirmedIds.has(row.sourceId));
  const futureExpenses = all.filter((row) => row.direction === "expenses" && !confirmedIds.has(row.sourceId));
  function groupCategories(rows: typeof all) {
    const groups = new Map<string, number>();
    rows.forEach((row) => groups.set(row.category, (groups.get(row.category) ?? 0) + Math.round(row.amount * 100)));
    return [...groups].map(([name, amount]) => ({ name, amount: amount / 100 })).sort((a, b) => b.amount - a.amount);
  }
  const categories = groupCategories(all.filter((row) => row.direction === "expenses"));
  const bills = snapshot.bills.filter((bill) => bill.currency === "BRL" && bill.dueDate.startsWith(month));
  for (const card of snapshot.accounts.filter((row) => row.type === "CREDIT" && row.currency === "BRL" && row.dueDate?.startsWith(month))) {
    if (!bills.some((bill) => bill.accountName === card.name)) {
      bills.push({ id: "open:" + card.id, accountName: card.name + " · fatura aberta", dueDate: card.dueDate!, amount: card.balance, currency: "BRL", paidAmount: 0 });
    }
  }
  const billTotal = bills.length && bills.every((bill) => bill.amount !== null)
    ? bills.reduce((sum, bill) => sum + Math.round(bill.amount! * 100), 0) / 100 : null;
  const dueRemaining = bills.length && bills.every((bill) => bill.amount !== null && bill.paidAmount !== null && bill.paidAmount !== undefined)
    ? bills.reduce((sum, bill) => sum + Math.max(0, Math.round((bill.amount! - bill.paidAmount!) * 100)), 0) / 100 : null;
  return {
    month, transactionCount: confirmed.length + pending.length, cashIn, cashOut, cashFlow: cashIn - cashOut,
    income: sum("income"), expenses: sum("expenses") - sum("refund"),
    withdrawals: sum("withdrawal"), contributions: sum("contribution"), review: sum("review"),
    pendingCard: pending.filter((row) => row.direction === "expenses" && row.accountType === "CREDIT").reduce((sum, row) => sum + Math.round(row.amount * 100), 0) / 100,
    confirmedExpenseTotal: confirmedExpenses.reduce((sum, row) => sum + Math.round(row.amount * 100), 0) / 100,
    futureExpenseTotal: futureExpenses.reduce((sum, row) => sum + Math.round(row.amount * 100), 0) / 100,
    confirmedCategories: groupCategories(confirmedExpenses),
    futureCategories: groupCategories(futureExpenses),
    bills, billTotal, dueRemaining,
    categories: categories,
    entries: all
  };
}

export function bankHistoryMonths(month: string) {
  return Array.from({ length: 12 }, (_, index) =>
    new Date(Date.UTC(Number(month.slice(0, 4)), Number(month.slice(5)) - 12 + index, 1)).toISOString().slice(0, 7));
}
