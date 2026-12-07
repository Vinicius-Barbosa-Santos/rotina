// The next 05 is the next income boundary, not a forecast of income.
// Includes today and excludes the boundary day. Integer cents never overspend.
export function weeklySpending(balance: number | null, today: string) {
  const [year, month, day] = today.split("-").map(Number);
  const boundary = new Date(Date.UTC(year, month - 1 + (day >= 5 ? 1 : 0), 5));
  const targetDate = boundary.toISOString().slice(0, 10);
  const days = Math.round((boundary.getTime() - Date.parse(today + "T00:00:00Z")) / 86400000);
  if (balance === null || !Number.isFinite(balance)) return { targetDate, days, daily: null, weekly: null, periods: [] };
  const cents = Math.max(0, Math.floor(balance * 100 + 1e-7));
  const dailyCents = Math.floor(cents / days);
  const periods = [];
  for (let offset = 0; offset < days; offset += 7) {
    const length = Math.min(7, days - offset);
    const from = new Date(Date.parse(today + "T00:00:00Z") + offset * 86400000).toISOString().slice(0, 10);
    const to = new Date(Date.parse(from + "T00:00:00Z") + (length - 1) * 86400000).toISOString().slice(0, 10);
    periods.push({ from, to, days: length, amount: dailyCents * length / 100 });
  }
  return { targetDate, days, daily: dailyCents / 100, weekly: dailyCents * Math.min(7, days) / 100, periods };
}
