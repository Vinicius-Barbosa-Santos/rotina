import type { BankInvestment } from "./bank-types.ts";

// Contractual rates, weighted by current gross holdings. The composition and
// benchmark rates are held constant in this scenario, including future deposits.
export function portfolioReturn(investments: BankInvestment[], selic: number, cdiDaily: number | null) {
  let total = 0, covered = 0, weighted = 0;
  const details: { id: string; name: string; annualRate: number | null; label: string }[] = [];
  for (const item of investments) {
    if (item.currency !== "BRL" || item.status === "TOTAL_WITHDRAWAL") continue;
    const balance = item.grossBalance;
    if (balance === 0) continue;
    let annualRate: number | null = null;
    let label = "Taxa não informada ou indexador não suportado";
    const fixed = item.fixedAnnualRate;
    const hasFixed = typeof fixed === "number" && Number.isFinite(fixed) && fixed >= 0 && fixed <= 100;
    const percent = item.rate;
    if (item.rateType === "CDI" || item.rateType === "SELIC") {
      const daily = item.rateType === "CDI" ? cdiDaily : Math.expm1(Math.log1p(selic / 100) / 252) * 100;
      if (daily !== null && typeof percent === "number" && Number.isFinite(percent) && percent >= 0 && percent <= 1000) {
        annualRate = (Math.pow(1 + daily / 100 * percent / 100, 252) * (1 + (hasFixed ? fixed : 0) / 100) - 1) * 100;
        label = `${percent.toLocaleString("pt-BR")}% do ${item.rateType}${hasFixed && fixed > 0 ? ` + ${fixed.toLocaleString("pt-BR")}% a.a.` : ""}`;
      }
    } else if (!item.rateType && hasFixed) {
      annualRate = fixed;
      label = `${fixed.toLocaleString("pt-BR")}% a.a. prefixado`;
    }
    details.push({ id: item.id, name: item.name, annualRate, label });
    if (typeof balance !== "number" || !Number.isFinite(balance) || balance < 0) return { annualRate: null, coverage: 0, details };
    total += balance;
    if (annualRate !== null && Number.isFinite(annualRate)) { covered += balance; weighted += annualRate * balance; }
  }
  return { annualRate: total > 0 && covered === total ? weighted / total : null, coverage: total ? covered / total : 0, details };
}
