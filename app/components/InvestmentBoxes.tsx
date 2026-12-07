"use client";

import { useState } from "react";
import type { BankInvestment } from "@/lib/bank-types";
import { money } from "@/lib/finance";
import { investmentTotals } from "@/lib/bank-values";
import { portfolioReturn } from "@/lib/portfolio-return";

export default function InvestmentBoxes({ investments, visible, selic, cdiDaily }: {
  investments: BankInvestment[]; visible: boolean; selic: number; cdiDaily: number | null;
}) {
  const [taxRate, setTaxRate] = useState(22.5);
  const groups = new Map<string, BankInvestment[]>();
  for (const item of investments) {
    if (item.currency !== "BRL" || item.status === "TOTAL_WITHDRAWAL" || (item.grossBalance ?? item.balance) === 0) continue;
    const contractedCdi = item.rateType === "CDI" && typeof item.rate === "number" && Number.isFinite(item.rate);
    const key = contractedCdi ? `CDI:${item.rate}:${item.fixedAnnualRate ?? 0}` : `position:${item.id}`;
    groups.set(key, [...(groups.get(key) ?? []), item]);
  }
  if (!groups.size) return null;
  const display = (amount: number | null) => !visible ? "••••••" : amount === null ? "Não informado" : money.format(amount);
  return <section className="investmentBoxes" aria-label="Saldos e taxas dos investimentos">
    <div className="financeHeading"><div><h3>Seus investimentos no Nubank</h3>
      <p className="financeHint">Saldo líquido é o total informado pelo banco após descontos, não o rendimento mensal nem garantia de disponibilidade para saque.</p>
      <label>IR usado na simulação líquida<select value={taxRate} onChange={(event) => setTaxRate(Number(event.target.value))}>{[22.5, 20, 17.5, 15].map((value) => <option key={value} value={value}>{value.toLocaleString("pt-BR")}%</option>)}</select></label>
      <p className="financeHint">Alíquota hipotética, inicialmente 22,5%. Não foi identificada a idade de cada aplicação. A simulação exclui IOF e taxas; aplicações recentes ou outros produtos podem ter tributação diferente.</p>
      <p className="financeHint">Posições agrupadas pela taxa contratada informada pelo banco. O agrupamento não identifica necessariamente o nome de cada caixinha.</p></div></div>
    <div className="investmentBoxGrid">{[...groups].map(([key, items]) => {
      const first = items[0];
      const totals = investmentTotals(items);
      const result = portfolioReturn(items, selic, cdiDaily);
      const cdiGroup = first.rateType === "CDI" && typeof first.rate === "number" && Number.isFinite(first.rate);
      const title = cdiGroup ? `${first.rate!.toLocaleString("pt-BR")}% do CDI${first.fixedAnnualRate ? ` + ${first.fixedAnnualRate.toLocaleString("pt-BR")}% a.a.` : ""}` : first.name;
      const monthly = result.annualRate !== null && totals.gross !== null ? totals.gross * Math.expm1(Math.log1p(result.annualRate / 100) / 12) : null;
      return <article className="financePanel investmentBox" key={key}>
        <h4>{title}</h4>
        <span className="financeHint">{totals.basis === "bruto" ? "Saldo bruto" : "Saldo líquido"}</span>
        <strong className="investmentBoxBalance">{display(totals.displayed)}</strong>
        <p className="financeHint">Saldo líquido informado · {display(totals.net)}</p>
        <p className="financeHint">Taxa anual estimada · {visible ? result.annualRate === null ? "Indisponível" : `${result.annualRate.toLocaleString("pt-BR", { maximumFractionDigits: 2 })}%` : "••••••"}</p>
        <p className="financeHint">Rendimento bruto estimado em um mês · {display(monthly)}</p>
        <p className="financeHint">Rendimento líquido mensal simulado · {display(monthly === null ? null : monthly * (1 - taxRate / 100))}</p>
        <p className="financeHint">IR simulado sobre o rendimento · {display(monthly === null ? null : monthly * taxRate / 100)}</p>
        {!cdiGroup && <p className="financeHint">{result.details[0]?.label ?? "Taxa não informada"}</p>}
        <details><summary>{items.length} {items.length === 1 ? "posição recebida" : "posições recebidas"}</summary>
          <ul>{items.map((item) => <li key={item.id}>{item.name} · {display(item.grossBalance ?? item.balance)}</li>)}</ul>
        </details>
      </article>;
    })}</div>
    <p className="financeHint">Rendimentos estimados com as taxas de referência atuais, sem novos aportes. A simulação líquida desconta apenas o IR selecionado, sem IOF ou taxas. Não representam rendimentos já creditados. Condições promocionais, limites e vencimentos podem alterar o resultado.</p>
  </section>;
}
