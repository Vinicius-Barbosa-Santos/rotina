import { budgetRow, investment, type FinanceMonth, type BudgetRow } from "./finance.ts";
import type { BankSnapshot } from "./bank-types.ts";

export type BankImportEntry = {
  sourceId: string;
  date: string;
  description: string;
  category: string;
  amount: number;
  direction: "income" | "expenses";
  selected: boolean;
  review: boolean;
};

export function prepareBankImport(snapshot: BankSnapshot): BankImportEntry[] {
  const seen = new Set<string>();
  return snapshot.transactions.flatMap((row) => {
    const date = row.date.slice(0, 10);
    if (!row.id || seen.has(row.id) || row.status !== "POSTED" || row.currency !== "BRL"
      || row.amount === null || !Number.isFinite(row.amount) || row.amount === 0
      || !date.startsWith(snapshot.month + "-")) return [];
    seen.add(row.id);
    const category = row.category || "Sem categoria";
    const review = row.accountType === "CREDIT"
      || /transfer|pix|investment|investimento|aplica[çc]|resgat|payment|pagamento.*fatura|credit card|cart[aã]o/i.test(category + " " + row.description);
    const direction = row.accountType === "CREDIT" && row.type
      ? row.type === "DEBIT" ? "expenses" : "income"
      : row.amount < 0 ? "expenses" : "income";
    return [{
      sourceId: "pluggy:transaction:" + row.id,
      date, description: row.description + " · " + row.accountName,
      category, amount: Math.round(Math.abs(row.amount) * 100) / 100,
      direction, selected: !review, review
    }];
  });
}

export function applyBankImport(month: FinanceMonth, entries: BankImportEntry[], snapshot: BankSnapshot, importInvestments: boolean): FinanceMonth {
  const next: FinanceMonth = {
    ...month,
    income: month.income.map((row) => ({ ...row, transactions: [...row.transactions] })),
    expenses: month.expenses.map((row) => ({ ...row, transactions: [...row.transactions] })),
    investments: month.investments.map((item) => ({ ...item }))
  };
  const selected = entries.filter((entry) => entry.selected);
  const ids = new Set(selected.map((entry) => entry.sourceId));
  // Reimporting updates the same transaction even after it was moved to another category.
  for (const rows of [next.income, next.expenses]) {
    rows.forEach((row) => { row.transactions = row.transactions.filter((entry) => !entry.sourceId || !ids.has(entry.sourceId)); });
  }
  for (const entry of selected) {
    const rows: BudgetRow[] = next[entry.direction];
    const category = entry.category.trim() || "Sem categoria";
    let row = rows.find((item) => item.name.toLocaleLowerCase("pt-BR") === category.toLocaleLowerCase("pt-BR"));
    if (!row) { row = budgetRow(category); rows.push(row); }
    row.transactions.push({
      sourceId: entry.sourceId, date: entry.date, description: entry.description, amount: entry.amount
    });
  }

  if (importInvestments) {
    if (snapshot.warnings.length || snapshot.investments.some((item) =>
      item.currency !== "BRL" || item.balance === null || !Number.isFinite(item.balance) || item.balance < 0)) {
      throw new Error("A consulta de investimentos está incompleta ou contém valores indisponíveis. Desmarque a atualização dos investimentos e tente novamente.");
    }
    const activeIds = new Set(snapshot.investments.filter((item) => item.status !== "TOTAL_WITHDRAWAL")
      .map((item) => "pluggy:investment:" + item.id));
    next.investments = next.investments.filter((item) =>
      !item.sourceId?.startsWith("pluggy:investment:") || activeIds.has(item.sourceId));
    for (const item of snapshot.investments) {
      if (!item.id || item.currency !== "BRL" || item.balance === null || !Number.isFinite(item.balance)
        || item.balance < 0 || item.status === "TOTAL_WITHDRAWAL") continue;
      const sourceId = "pluggy:investment:" + item.id;
      const existing = next.investments.find((value) => value.sourceId === sourceId);
      if (existing) {
        const opening = Math.round((item.balance - existing.contribution - existing.gross + existing.taxes + existing.withdrawal) * 100) / 100;
        if (opening < 0) throw new Error("O saldo bancário de " + item.name + " é incompatível com os movimentos manuais. Revise a aplicação antes de importar.");
        existing.opening = opening;
      } else {
        if (next.investments.some((value) => !value.sourceId && value.name === item.name)) {
          throw new Error("Já existe uma aplicação manual chamada " + item.name + ". Revise-a antes de importar os investimentos.");
        }
        next.investments.push({ ...investment(item.name), sourceId, opening: item.balance });
      }
    }
  }
  return next;
}
