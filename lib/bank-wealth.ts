import type { BankSnapshot } from "./bank-types.ts";
import { investmentTotals } from "./bank-values.ts";

export function bankWealth(snapshot: BankSnapshot) {
  const banks = snapshot.accounts.filter((account) => account.type === "BANK" && account.currency === "BRL");
  const cash = banks.length && banks.every((account) => account.balance !== null && Number.isFinite(account.balance))
    ? banks.reduce((sum, account) => sum + Math.round(account.balance! * 100), 0) / 100 : null;
  const investments = snapshot.investments.filter((item) => item.currency === "BRL" && item.status !== "TOTAL_WITHDRAWAL");
  const values = investmentTotals(investments);
  const unavailable = snapshot.warnings.some((warning) => /investimentos/i.test(warning));
  const investmentGross = unavailable ? null : values.gross;
  const investmentNet = unavailable ? null : values.net;
  const combine = (invested: number | null) => cash === null || invested === null ? null
    : (Math.round(cash * 100) + Math.round(invested * 100)) / 100;
  return { cash, investmentGross, investmentNet, totalGross: combine(investmentGross), totalNet: combine(investmentNet) };
}
