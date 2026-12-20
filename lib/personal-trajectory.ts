export type TrajectoryStatus = "good" | "improve" | "attention" | "unknown";

// Dashboard conventions for a personal plan, not age-based population norms.
// Expenses must be disjoint: recurring registered costs + additional variables.
export function personalTrajectory(balance: number, income: number, fixed: number, contribution: number, variables: number | null) {
  if (![balance, income, fixed, contribution].every((n) => Number.isFinite(n) && n >= 0)
    || (variables !== null && (!Number.isFinite(variables) || variables < 0))) {
    return { coverage: null, margin: null, reserve: "unknown", budget: "unknown", overall: "unknown" } as const;
  }
  const expenses = fixed + (variables ?? 0);
  const coverage = expenses > 0 ? balance / expenses : null;
  const margin = income - expenses - contribution;
  const reserve: TrajectoryStatus = coverage === null ? "unknown" : coverage >= 6 ? "good" : coverage >= 3 ? "improve" : "attention";
  const budget: TrajectoryStatus = income <= 0 || fixed <= 0 ? "unknown" : margin < 0 ? "attention"
    : variables === null || contribution === 0 || margin < income * 0.1 ? "improve" : "good";
  const overall: TrajectoryStatus = reserve === "attention" || budget === "attention" ? "attention"
    : reserve === "unknown" || budget === "unknown" ? "unknown"
    : reserve === "improve" || budget === "improve" ? "improve" : "good";
  return { coverage, margin, reserve, budget, overall };
}
