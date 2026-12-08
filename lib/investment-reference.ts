import type { BankInvestment } from "./bank-types.ts";
export function investmentReference(items: BankInvestment[]) {
  const dates = items.map((item) => item.referenceDate?.slice(0, 10)).filter((date): date is string => Boolean(date && /^\d{4}-\d{2}-\d{2}$/.test(date) && Number.isFinite(Date.parse(date))));
  if (!dates.length) return "Data da posição não informada pelo banco";
  dates.sort();
  const label = (date: string) => date.split("-").reverse().join("/");
  const first = dates[0], last = dates[dates.length - 1];
  return `Posição dos investimentos: ${first === last ? label(first) : `${label(first)} a ${label(last)}`}${dates.length < items.length ? " · algumas aplicações sem data informada" : ""}`;
}
