"use client";

import { useEffect, useState } from "react";
import { SlidersHorizontal, TrendingUp, Wallet } from "lucide-react";
import type { BankInvestment } from "@/lib/bank-types";
import { investmentReference } from "@/lib/investment-reference";
import { money } from "@/lib/finance";
import { investmentTotals } from "@/lib/bank-values";
import { portfolioReturn } from "@/lib/portfolio-return";
import { readStorageJson } from "@/lib/storage";

export default function InvestmentBoxes({ investments, visible, selic, cdiDaily, cdiDate, cdiFallback, onRefresh, refreshing, feedback }: {
  investments: BankInvestment[]; visible: boolean; selic: number; cdiDaily: number | null; cdiDate?: string; cdiFallback?: boolean; onRefresh?: () => void; refreshing?: boolean; feedback?: string;
}) {
  const [taxRate, setTaxRate] = useState(22.5);
  useEffect(() => {
    const stored = readStorageJson<number>("rotina_income_ir_v1", 22.5);
    if ([22.5, 20, 17.5, 15].includes(stored)) setTaxRate(stored);
  }, []);
  const groups = new Map<string, BankInvestment[]>();
  for (const item of investments) {
    if (item.currency !== "BRL" || item.status === "TOTAL_WITHDRAWAL" || (item.grossBalance ?? item.balance) === 0) continue;
    const contractedCdi = item.rateType === "CDI" && typeof item.rate === "number" && Number.isFinite(item.rate);
    const key = contractedCdi ? `CDI:${item.rate}:${item.fixedAnnualRate ?? 0}` : `position:${item.id}`;
    groups.set(key, [...(groups.get(key) ?? []), item]);
  }
  if (!groups.size) return null;
  const display = (amount: number | null) => !visible ? "••••••" : amount === null ? "Indisponível" : money.format(amount);
  const boxes = [...groups].map(([key, items]) => {
    const first = items[0];
    const totals = investmentTotals(items);
    const result = portfolioReturn(items, selic, cdiDaily);
    const cdiGroup = first.rateType === "CDI" && typeof first.rate === "number" && Number.isFinite(first.rate);
    const title = cdiGroup ? `${first.rate!.toLocaleString("pt-BR")}% do CDI${first.fixedAnnualRate ? ` + ${first.fixedAnnualRate.toLocaleString("pt-BR")}% a.a.` : ""}` : first.name;
    const rawGross = result.annualRate !== null && totals.gross !== null ? totals.gross * Math.expm1(Math.log1p(result.annualRate / 100) / 12) : null;
    const gross = rawGross === null ? null : Math.round(rawGross * 100) / 100;
    const tax = gross === null ? null : Math.round(gross * taxRate) / 100;
    const net = gross === null || tax === null ? null : (Math.round(gross * 100) - Math.round(tax * 100)) / 100;
    return { key, items, totals, result, title, gross, tax, net };
  });
  const complete = boxes.every((box) => box.net !== null);
  const netTotal = complete ? boxes.reduce((sum, box) => sum + Math.round(box.net! * 100), 0) / 100 : null;
  const grossTotal = complete ? boxes.reduce((sum, box) => sum + Math.round(box.gross! * 100), 0) / 100 : null;
  const taxTotal = complete ? boxes.reduce((sum, box) => sum + Math.round(box.tax! * 100), 0) / 100 : null;
  return <section className="investmentBoxes monthlyIncome" aria-label="Rendimento mensal estimado dos investimentos">
    <header className="incomeHeading">
      <div><p className="eyebrow">SEUS INVESTIMENTOS NO NUBANK</p><h3>Quanto rende por mês</h3>
        <p>Uma estimativa com seus saldos e as taxas atuais, sem novos aportes.</p></div>
      <span className="incomeBadge"><TrendingUp size={14} aria-hidden /> Simulação mensal</span>
    </header>
    {cdiDate && <div className="incomeRateStatus" role="status"><span>{cdiFallback ? "Usando última referência de CDI disponível" : "CDI consultado no Banco Central"} · {cdiDate.split("-").reverse().join("/")}</span>
      {onRefresh && <button type="button" onClick={onRefresh} disabled={refreshing} aria-busy={refreshing}>{refreshing ? "Consultando…" : "Atualizar taxa"}</button>}</div>}
    {feedback && <p className="incomeDisclaimer" role="status">{feedback}</p>}
    <div className="incomeTotal">
      <div className="incomeTotalIcon"><Wallet size={24} aria-hidden /></div>
      <div><span>Líquido mensal estimado · total</span><strong>{display(netTotal)}<small>/ mês</small></strong>
        <p>{complete ? `Após IR hipotético de ${taxRate.toLocaleString("pt-BR")}%` : "Faltam saldos ou taxas para calcular o total completo"}</p></div>
    </div>
    <dl className="incomeTotalBreakdown">
      <div><dt>Rendimento bruto total / mês</dt><dd>{display(grossTotal)}</dd></div>
      <div><dt>IR total simulado / mês</dt><dd>{display(taxTotal)}</dd></div>
      <div><dt>Rendimento líquido total / mês</dt><dd>{display(netTotal)}</dd></div>
    </dl>
    <div className="investmentBoxGrid">{boxes.map((box) => <article className="investmentBox incomeCard" key={box.key}>
      <div className="incomeCardHeading"><h4>{box.title}</h4><span>{box.items.length} {box.items.length === 1 ? "aplicação" : "aplicações"}</span></div>
      <span className="incomeMetricLabel">Líquido mensal estimado</span>
      <strong className="incomeMonthlyValue">{display(box.net)}<small>/ mês</small></strong>
      <dl className="incomeBreakdown">
        <div><dt>Rendimento bruto</dt><dd>{display(box.gross)}</dd></div>
        <div><dt>IR simulado · {taxRate.toLocaleString("pt-BR")}%</dt><dd>{display(box.tax)}</dd></div>
      </dl>
      <details className="incomePositions"><summary>Ver saldo e aplicações</summary>
        <dl className="incomeBreakdown">
          <div><dt>Saldo bruto informado</dt><dd>{display(box.totals.gross)}</dd></div>
          <div><dt>Saldo líquido informado</dt><dd>{display(box.totals.net)}</dd></div>
          <div><dt>Taxa anual estimada</dt><dd>{visible ? box.result.annualRate === null ? "Indisponível" : `${box.result.annualRate.toLocaleString("pt-BR", { maximumFractionDigits: 2 })}%` : "••••••"}</dd></div>
        </dl>
        <ul>{box.items.map((item) => <li key={item.id}>{item.name} · {display(item.grossBalance ?? item.balance)}</li>)}</ul>
        <p>{investmentReference(box.items)}</p>
        <p>Posições agrupadas pela taxa informada; o nome da caixinha pode não ser fornecido pelo banco.</p>
      </details>
    </article>)}</div>
    <details className="incomeSettings">
      <summary><SlidersHorizontal size={15} aria-hidden /> Ajustar imposto e entender o cálculo <span>IR {taxRate.toLocaleString("pt-BR")}%</span></summary>
      <div className="incomeSettingsContent"><label>IR hipotético sobre o rendimento<select value={taxRate} onChange={(event) => {
        const next = Number(event.target.value); setTaxRate(next);
        try { localStorage.setItem("rotina_income_ir_v1", JSON.stringify(next)); } catch { /* Optional preference. */ }
      }}>{[22.5, 20, 17.5, 15].map((value) => <option key={value} value={value}>{value.toLocaleString("pt-BR")}%</option>)}</select></label>
      <p>A idade de cada aplicação não foi identificada. A alíquota selecionada é uma hipótese, sem IOF ou taxas. O mês representa 1/12 da taxa anual efetiva, não um calendário específico de dias úteis. Condições promocionais, limites e vencimentos podem alterar o resultado.</p>
      <p>O saldo líquido é o total informado pelo banco após descontos, não o rendimento mensal nem garantia de disponibilidade para saque.</p></div>
    </details>
    {!complete && <p className="incomeDisclaimer" role="status">Não foi possível calcular: {boxes.filter((box) => box.net === null).map((box) => `${box.title} (${box.totals.gross === null ? "saldo bruto incompleto" : "taxa contratada ou indexador indisponível"})`).join("; ")}. Os valores conhecidos não são tratados como zero.</p>}
    <p className="incomeDisclaimer">Estimativa, não pagamento mensal garantido. Os rendimentos podem permanecer investidos e não representam valores já creditados.</p>
  </section>;
}
