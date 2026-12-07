import { budgetRow, investment, type FinanceMonth, type BudgetRow, type MovementKind } from "./finance.ts";
import { investmentTotals } from "./bank-values.ts";
import { categoryLabel, automaticCategory } from "./bank-labels.ts";
import type { BankSnapshot, BankTransaction } from "./bank-types.ts";

export type BankImportEntry = {
  sourceId: string;
  date: string;
  description: string;
  category: string;
  amount: number;
  direction: MovementKind;
  flow: "in" | "out";
  accountType: "BANK" | "CREDIT";
  selected: boolean;
  review: boolean;
  edited?: boolean;
};

export const movementLabels: Record<MovementKind, string> = {
  income: "Receita", expenses: "Despesa", contribution: "Aporte em investimento",
  withdrawal: "Resgate de investimento", transfer: "Transferência entre contas próprias",
  card_payment: "Pagamento de fatura", refund: "Estorno", review: "A revisar"
};

function isOutgoing(row: BankTransaction) {
  if (row.accountType === "CREDIT") return row.type ? row.type === "DEBIT" : (row.amount ?? 0) > 0;
  return (row.amount ?? 0) < 0;
}

export function classifyBankMovement(row: BankTransaction): MovementKind {
  const text = row.category + " " + row.description + " " + (row.merchantName ?? "");
  const outgoing = isOutgoing(row);
  if (row.operationType === "PAGAMENTO_FATURA") return "card_payment";
  if (row.operationType === "RESGATE_APLIC_FINANCEIRA") return "withdrawal";
  if (["FOLHA_PAGAMENTO", "PORTABILIDADE_SALARIO", "RENDIMENTO_APLIC_FINANCEIRA"].includes(row.operationType ?? "")) return "income";
  if (row.operationType === "ESTORNO") return "refund";
  if (row.operationType === "OPERACAO_CREDITO") return "review";
  if (/credit card payment|pagamento.*fatura|pagamento.*cart[aã]o|pagamento recebido/i.test(text)) return "card_payment";
  if (/refund|estorno|reembolso/i.test(text)) return "refund";
  if (/investment income|dividend|rendimento|juros recebidos/i.test(text)) return "income";
  if (/resgat|redemption|investment withdrawal/i.test(text)) return "withdrawal";
  if (/mutual funds|fixed income|investments?|fundos de investimento|renda fixa|aplica[çc][aã]o|aporte|rdb|cdb/i.test(text)) {
    return outgoing ? "contribution" : "withdrawal";
  }
  if (/same person|internal transfer|contas pr[oó]prias|mesma titularidade/i.test(text)) return "transfer";
  if (/transfer|pix/i.test(text)) {
    const category = automaticCategory(row);
    if (!["A classificar", "Sem categoria", "Outras movimentações", "Transferências", "Pix"].includes(category)) {
      return outgoing ? "expenses" : "income";
    }
    return "review";
  }
  if (row.accountType === "CREDIT" && !outgoing) return "review";
  return outgoing ? "expenses" : "income";
}

export function prepareBankImport(snapshot: BankSnapshot): BankImportEntry[] {
  const seen = new Set<string>();
  return snapshot.transactions.flatMap((row) => {
    const date = row.date.slice(0, 10);
    if (!row.id || seen.has(row.id) || row.status !== "POSTED" || row.currency !== "BRL"
      || row.amount === null || !Number.isFinite(row.amount) || row.amount === 0
      || !date.startsWith(snapshot.month + "-")) return [];
    seen.add(row.id);
    const category = automaticCategory(row);
    const direction = classifyBankMovement(row);
    const outgoing = isOutgoing(row);
    const review = direction === "review";
    return [{
      sourceId: "pluggy:transaction:" + row.id,
      date, description: (row.merchantName ? row.merchantName + " · " : "") + row.description + " · " + row.accountName,
      category, amount: Math.round(Math.abs(row.amount) * 100) / 100,
      direction, flow: outgoing ? "out" : "in", accountType: row.accountType === "CREDIT" ? "CREDIT" : "BANK", selected: true, review
    }];
  });
}

export function applyBankImport(month: FinanceMonth, entries: BankImportEntry[], snapshot: BankSnapshot, importInvestments: boolean): FinanceMonth {
  const next: FinanceMonth = {
    ...month,
    bankMovements: [...(month.bankMovements ?? [])],
    income: month.income.map((row) => ({ ...row, transactions: [...row.transactions] })),
    expenses: month.expenses.map((row) => ({ ...row, transactions: [...row.transactions] })),
    investments: month.investments.map((item) => ({ ...item }))
  };
  const incomingIds = new Set(entries.map((entry) => entry.sourceId));
  next.ignoredBankIds = [
    ...(month.ignoredBankIds ?? []).filter((id) => !incomingIds.has(id)),
    ...entries.filter((entry) => !entry.selected).map((entry) => entry.sourceId)
  ];
  const selected = entries.filter((entry) => entry.selected);
  const ids = new Set(entries.map((entry) => entry.sourceId));
  next.bankMovements = next.bankMovements!.filter((entry) => !ids.has(entry.sourceId));
  // Reimporting updates the same transaction even after it was moved to another category.
  for (const rows of [next.income, next.expenses]) {
    rows.forEach((row) => { row.transactions = row.transactions.filter((entry) => !entry.sourceId || !ids.has(entry.sourceId)); });
  }
  for (const entry of selected) {
    next.bankMovements!.push({
      sourceId: entry.sourceId, date: entry.date, description: entry.description,
      category: entry.category, amount: entry.amount, kind: entry.direction, flow: entry.flow, accountType: entry.accountType
    });
    if (entry.direction === "income" || entry.direction === "expenses") {
      const rows: BudgetRow[] = next[entry.direction];
      const category = categoryLabel(entry.category.trim()) || "Sem categoria";
      let row = rows.find((item) => item.name.toLocaleLowerCase("pt-BR") === category.toLocaleLowerCase("pt-BR"));
      if (!row) { row = budgetRow(category); rows.push(row); }
      row.transactions.push({
        sourceId: entry.sourceId, date: entry.date, description: entry.description, amount: entry.amount
      });
    }
  }

  if (snapshot.month === snapshot.fetchedAt.slice(0, 7)) {
    const accounts = snapshot.accounts.filter((row) => row.type === "BANK" && row.currency === "BRL");
    if (accounts.length && accounts.every((row) => row.balance !== null && Number.isFinite(row.balance))) {
      next.bankBalance = accounts.reduce((sum, row) => sum + Math.round(row.balance! * 100), 0) / 100;
      next.bankBalanceUpdatedAt = snapshot.updatedAt ?? snapshot.fetchedAt;
    }
  }

  if (importInvestments) {
    if (snapshot.warnings.some((warning) => /investimentos/i.test(warning)) || snapshot.investments.some((item) =>
      item.currency !== "BRL" || item.balance === null || !Number.isFinite(item.balance) || item.balance < 0)) {
      throw new Error("A consulta de investimentos está incompleta ou contém valores indisponíveis. Desmarque a atualização dos investimentos e tente novamente.");
    }
    const activeIds = new Set(snapshot.investments.filter((item) => item.status !== "TOTAL_WITHDRAWAL")
      .map((item) => "pluggy:investment:" + item.id));
    next.investments = next.investments.filter((item) =>
      !item.sourceId?.startsWith("pluggy:investment:") || activeIds.has(item.sourceId));
    const useGross = investmentTotals(snapshot.investments).gross !== null;
    for (const item of snapshot.investments) {
      if (!item.id || item.currency !== "BRL" || item.balance === null || !Number.isFinite(item.balance)
        || item.balance < 0 || item.status === "TOTAL_WITHDRAWAL") continue;
      const sourceId = "pluggy:investment:" + item.id;
      const reportedBalance = useGross ? item.grossBalance! : item.balance;
      const existing = next.investments.find((value) => value.sourceId === sourceId);
      if (existing) {
        const opening = Math.round((reportedBalance - existing.contribution - existing.gross + existing.taxes + existing.withdrawal) * 100) / 100;
        if (opening < 0) throw new Error("O saldo bancário de " + item.name + " é incompatível com os movimentos manuais. Revise a aplicação antes de importar.");
        existing.opening = opening;
      } else {
        if (next.investments.some((value) => !value.sourceId && value.name === item.name)) {
          throw new Error("Já existe uma aplicação manual chamada " + item.name + ". Revise-a antes de importar os investimentos.");
        }
        next.investments.push({ ...investment(item.name), sourceId, opening: reportedBalance });
      }
    }
  }
  return next;
}
