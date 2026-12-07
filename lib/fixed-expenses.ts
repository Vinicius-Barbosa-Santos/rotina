export const fixedExpensesKey = "rotina_fixed_expenses_v1";
export type FixedExpense = { id: string; name: string; amount: number; active: boolean; sourceId?: string };
export function isFixedExpenses(value: unknown): value is FixedExpense[] {
  return Array.isArray(value) && value.every((row) => row && typeof row.id === "string" && typeof row.name === "string"
    && typeof row.active === "boolean" && Number.isFinite(row.amount) && row.amount >= 0
    && (row.sourceId === undefined || typeof row.sourceId === "string"));
}
export function fixedExpenseTotal(rows: FixedExpense[]) {
  return rows.filter((row) => row.active).reduce((sum, row) => sum + Math.round(row.amount * 100), 0) / 100;
}
