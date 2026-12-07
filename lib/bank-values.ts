import type { BankInvestment } from "./bank-types.ts";

export function investmentTotals(investments: BankInvestment[]) {
  function sum(field: "balance" | "grossBalance") {
    if (investments.some((item) => item[field] === null || item[field] === undefined || !Number.isFinite(item[field]))) return null;
    return investments.reduce((value, item) => value + Math.round(item[field]! * 100), 0) / 100;
  }
  const gross = sum("grossBalance");
  const net = sum("balance");
  return { gross, net, displayed: gross ?? net, basis: gross === null ? "líquido" : "bruto" };
}
