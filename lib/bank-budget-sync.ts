import { applyBankImport, prepareBankImport } from "./bank-import.ts";
import { isFinanceData, localizeFinanceData, type FinanceData } from "./finance.ts";
import type { BankSnapshot } from "./bank-types.ts";

export function synchronizeBankBudget(value: unknown, snapshot: BankSnapshot): FinanceData | null {
  if (!isFinanceData(value)) return null;
  const data = localizeFinanceData(value);
  const month = data.months[snapshot.month];
  if (!month || month.syncBankData === false) return null;
  const hasBankImports = [...month.income, ...month.expenses].some((row) =>
    row.transactions.some((entry) => entry.sourceId?.startsWith("pluggy:transaction:")));
  if (month.syncBankData === undefined && !hasBankImports && !month.bankMovements?.length) return null;
  const saved = new Map((month.bankMovements ?? []).map((entry) => [entry.sourceId, entry]));
  const ignored = new Set(month.ignoredBankIds ?? []);
  const entries = prepareBankImport(snapshot).map((entry) => {
    const previous = saved.get(entry.sourceId);
    return {
      ...entry, selected: !ignored.has(entry.sourceId),
      direction: previous?.kind ?? entry.direction,
      category: previous?.category ?? entry.category
    };
  });
  const completeInvestments = !snapshot.warnings.some((warning) => /investimentos/i.test(warning))
    && snapshot.investments.every((item) => item.currency === "BRL" && item.balance !== null && Number.isFinite(item.balance));
  const preparedMonth = { ...month, syncBankData: true };
  if (!snapshot.warnings.some((warning) => /movimenta[çc]/i.test(warning))) {
    const available = new Set(entries.map((entry) => entry.sourceId));
    const retained = (sourceId?: string) => !sourceId?.startsWith("pluggy:transaction:") || available.has(sourceId);
    preparedMonth.income = month.income.map((row) => ({ ...row, transactions: row.transactions.filter((entry) => retained(entry.sourceId)) }));
    preparedMonth.expenses = month.expenses.map((row) => ({ ...row, transactions: row.transactions.filter((entry) => retained(entry.sourceId)) }));
    preparedMonth.bankMovements = month.bankMovements?.filter((entry) => retained(entry.sourceId));
  }
  const currentMonth = snapshot.month === snapshot.fetchedAt.slice(0, 7);
  return { ...data, months: {
    ...data.months,
    [snapshot.month]: applyBankImport(preparedMonth, entries, snapshot, Boolean((month.syncInvestments ?? month.investments.some((item) => item.sourceId?.startsWith("pluggy:investment:"))) && completeInvestments && currentMonth))
  } };
}
