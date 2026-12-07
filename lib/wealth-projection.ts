// Selic target verified against BCB on 2026-12-07. This is a dated
// benchmark scenario, not the portfolio's measured return or a forecast.
export const benchmarkRate = 13.75;
export const benchmarkDate = "07/12/2026";
export const benchmarkSource = "https://www.bcb.gov.br/controleinflacao/historicotaxasjuros";

export function projectWealth(balance: number, contribution: number, goal: number, annualRate: number, limit = 1440) {
  const rate = Math.expm1(Math.log1p(annualRate / 100) / 12);
  const balances = [balance];
  let months = 0;
  while (balance < goal && months < limit) {
    const next = balance * (1 + rate) + contribution;
    if (next <= balance) break;
    balance = next;
    balances.push(balance);
    months++;
  }
  return { months: balance >= goal ? months : null, balances };
}
