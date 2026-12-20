// Selic target verified against BCB on 2026-12-07. This is a dated
// benchmark scenario, not the portfolio's measured return or a forecast.
// BCB SGS 12 observation verified on 2026-12-07. Dated fallback only.
export const fallbackCdi = { rate: 0.050788, date: "2026-12-04", checkedAt: "2026-12-07T00:00:00.000Z" };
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

export function validPlanDate(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const time = Date.parse(value + "T00:00:00Z");
  return Number.isFinite(time) && new Date(time).toISOString().slice(0, 10) === value;
}
export function ageOnDate(birth: string, date: string) {
  return Number(date.slice(0, 4)) - Number(birth.slice(0, 4)) - (date.slice(5) < birth.slice(5) ? 1 : 0);
}
function addCalendarMonths(date: string, months: number) {
  const [year, month, day] = date.split("-").map(Number);
  const last = new Date(Date.UTC(year, month + months, 0)).getUTCDate();
  return new Date(Date.UTC(year, month - 1 + months, Math.min(day, last))).toISOString().slice(0, 10);
}
export function projectDatedWealth(balance: number, contribution: number, goal: number, annualRate: number, today: string, start: string, limit = 1440) {
  const points = [{ date: today, balance, contribution: 0 }];
  let previous = today;
  let next = start;
  // Past start dates do not recreate deposits already included in today's balance.
  let offset = 0;
  while (next < today) { offset++; next = addCalendarMonths(start, offset); }
  if (balance >= goal) return { targetDate: today, points };
  const logRate = Math.log1p(annualRate / 100);
  for (let index = 0; index < limit; index++) {
    const days = (Date.parse(next) - Date.parse(previous)) / 86400000;
    const grown = balance * Math.exp(logRate * days / 365.25);
    if (grown >= goal && logRate > 0 && balance > 0) {
      const daysNeeded = Math.ceil(Math.log(goal / balance) / logRate * 365.25);
      const date = new Date(Date.parse(previous) + daysNeeded * 86400000).toISOString().slice(0, 10);
      points.push({ date, balance: balance * Math.exp(logRate * daysNeeded / 365.25), contribution: 0 });
      return { targetDate: date, points };
    }
    balance = grown + contribution;
    points.push({ date: next, balance, contribution });
    if (balance >= goal) return { targetDate: next, points };
    if (contribution === 0 && annualRate === 0) break;
    previous = next;
    offset++;
    next = addCalendarMonths(start, offset);
  }
  return { targetDate: null, points };
}

// Simplified net reinvestment scenario: the selected hypothetical IR is deducted
// from each month's interest, never from principal or new contributions.
// This does not model each lot's actual withholding at redemption.
export function netReturnRates(grossAnnualRate: number, incomeTaxPercent: number) {
  const grossMonthly = Math.expm1(Math.log1p(grossAnnualRate / 100) / 12);
  const netMonthly = grossMonthly * (1 - incomeTaxPercent / 100);
  return { monthly: netMonthly, annual: Math.expm1(12 * Math.log1p(netMonthly)) * 100 };
}

export function balanceOnDate(balance: number, contribution: number, annualRate: number, today: string, start: string, target: string) {
  if (target <= today) return balance;
  const logRate = Math.log1p(annualRate / 100);
  const grow = (amount: number, from: string, to: string) => amount * Math.exp(logRate * (Date.parse(to) - Date.parse(from)) / 86400000 / 365.25);
  let previous = today, offset = 0, next = start;
  while (next < today) { offset++; next = addCalendarMonths(start, offset); }
  while (next <= target) {
    balance = grow(balance, previous, next) + contribution;
    previous = next;
    offset++;
    next = addCalendarMonths(start, offset);
  }
  return grow(balance, previous, target);
}
