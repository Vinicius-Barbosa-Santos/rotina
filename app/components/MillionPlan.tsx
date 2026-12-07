"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { projectWealth, benchmarkRate, benchmarkDate, benchmarkSource } from "@/lib/wealth-projection";
import { money } from "@/lib/finance";
import { investmentTotals } from "@/lib/bank-values";
import type { BankSnapshot } from "@/lib/bank-types";
import BankPanel from "./BankPanel";
import { readStorageJson } from "@/lib/storage";

type Plan = { monthlyContribution: number; targetBalance: number; balance: number };
const storageKey = "rotina_million_plan_v3";
const visibilityKey = "rotina_finance_visible";
const defaults: Plan = { monthlyContribution: 750, targetBalance: 1000000, balance: 38500 };
function isPlan(value: unknown): value is Plan {
  if (!value || typeof value !== "object") return false;
  const plan = value as Plan;
  return Number.isFinite(plan.monthlyContribution) && plan.monthlyContribution >= 0 && plan.monthlyContribution <= 1e9
    && Number.isFinite(plan.targetBalance) && plan.targetBalance > 0 && plan.targetBalance <= 1e12
    && Number.isFinite(plan.balance) && plan.balance >= 0 && plan.balance <= 1e12;
}

export default function MillionPlan() {
  const router = useRouter();
  const [plan, setPlan] = useState<Plan>(defaults);
  const [visible, setVisible] = useState(false);
  const [ready, setReady] = useState(false);
  const [bankBalance, setBankBalance] = useState<{ amount: number; date: string; basis: string } | null>(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const stored = readStorageJson<unknown>(storageKey, null);
    if (isPlan(stored)) setPlan(stored);
    setVisible(readStorageJson<boolean>(visibilityKey, false) === true);
    if (!isPlan(stored)) {
      const previous = readStorageJson<{ balance?: number; targetBalance?: number }>("rotina_million_plan_v2",
        readStorageJson<{ balance?: number }>("rotina_million_plan_v1", {}));
      if (Number.isFinite(previous.balance) && previous.balance! >= 0) setPlan({ ...defaults, balance: previous.balance!, targetBalance: Number.isFinite(previous.targetBalance) && previous.targetBalance! > 0 ? previous.targetBalance! : defaults.targetBalance });
    }
    setReady(true);
  }, []);

  function save(next: Plan) {
    setPlan(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
      setMessage("");
    } catch {
      setMessage("Não foi possível salvar o plano neste navegador.");
    }
  }

  const updateBankBalance = useCallback((snapshot: BankSnapshot | null) => {
    if (!snapshot || snapshot.warnings.some((warning) => /investimentos/i.test(warning))
      || snapshot.investments.some((item) => item.currency !== "BRL")) {
      setBankBalance(null);
      return;
    }
    const totals = investmentTotals(snapshot.investments);
    if (totals.displayed === null || totals.displayed < 0) {
      setBankBalance(null);
      return;
    }
    setBankBalance({ amount: totals.displayed, date: snapshot.updatedAt ?? snapshot.fetchedAt, basis: totals.basis });
  }, []);

  const currentBalance = bankBalance?.amount ?? plan.balance;
  // Calendar age uses the owner's October birthday, in the application's timezone.
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "America/Sao_Paulo" });
  const year = Number(today.slice(0, 4));
  const currentAge = year - 1997 - (today.slice(5) < "10-21" ? 1 : 0);
  const remainingGoal = Math.max(0, plan.targetBalance - currentBalance);
  const monthlyContribution = plan.monthlyContribution;
  const projection = projectWealth(currentBalance, monthlyContribution, plan.targetBalance, benchmarkRate);
  const monthsLeft = projection.months;
  const horizon = monthsLeft ?? projection.balances.length - 1;
  const displayedRows = Array.from({ length: Math.ceil(horizon / 12) + 1 }, (_, index) => {
    const months = Math.min(index * 12, horizon);
    return {
      age: currentAge + Math.floor(months / 12), months: months % 12,
      balance: projection.balances[months], contribution: monthlyContribution
    };
  });
  const showMoney = (value: number) => visible ? money.format(value) : "••••••";

  if (!ready) return null;

  return (
    <section className="financePanel millionPlan" aria-labelledby="million-plan-title">
      <div className="financeHeading">
        <div><p className="eyebrow">patrimônio e metas</p><h2 id="million-plan-title">Plano patrimonial</h2></div>
        <button type="button" aria-pressed={visible} onClick={() => {
          const next = !visible;
          setVisible(next);
          try { localStorage.setItem(visibilityKey, JSON.stringify(next)); }
          catch { setMessage("Não foi possível salvar a preferência de visibilidade."); }
        }}>
          {visible ? <EyeOff size={16} /> : <Eye size={16} />}
          {visible ? "Ocultar valores" : "Mostrar valores"}
        </button>
      </div>
      <div className="financeCards">
        <div className="financeCard"><span>{bankBalance ? `Investimentos · ${bankBalance.basis}` : "Patrimônio manual"}</span><strong>{showMoney(currentBalance)}</strong></div>
        <div className="financeCard"><span>Seu aporte mensal</span><strong>{showMoney(monthlyContribution)}</strong></div>
        <div className="financeCard"><span>Meta patrimonial</span><strong>{showMoney(plan.targetBalance)}</strong></div>
      </div>
      {bankBalance && <p className="financeHint">Saldo dos investimentos informado na origem em {new Date(bankBalance.date).toLocaleString("pt-BR")}.</p>}
      {visible && <div className="millionOverallProgress">
        <div><span>Progresso até sua meta</span><strong>{Math.min(100, currentBalance / plan.targetBalance * 100).toLocaleString("pt-BR", { maximumFractionDigits: 2 })}%</strong></div>
        <progress aria-label="Progresso real até sua meta" max={plan.targetBalance} value={Math.min(plan.targetBalance, currentBalance)} />
        <small>Faltam {money.format(Math.max(0, plan.targetBalance - currentBalance))}</small>
      </div>}
      {visible && <p className="financeHint">
        Você tem {currentAge} anos. {remainingGoal === 0 ? "Sua meta já foi alcançada." : monthsLeft
          ? `Investindo ${money.format(monthlyContribution)} por mês, você alcança ${money.format(plan.targetBalance)} em aproximadamente ${Math.floor(monthsLeft / 12)} anos e ${monthsLeft % 12} meses, por volta dos ${currentAge + Math.floor(monthsLeft / 12)} anos de idade.`
          : "A meta não foi alcançada nos 120 anos simulados. Experimente aumentar o aporte."}
        {" "}Juros compostos mensais, rendimentos reinvestidos e aportes no fim do mês. Valores brutos e nominais, sem descontar impostos, taxas ou inflação.
      </p>}
      <p className="financeHint">O patrimônio é atualizado pela consulta bancária. O prazo é recalculado quando você altera o aporte, a meta ou o patrimônio muda.</p>
      {visible && <div className="financePanel">
        <h3>Sua estratégia de aportes</h3>
        <p>Separe {showMoney(monthlyContribution)} por mês para investir e acompanhe a evolução do patrimônio. Aumentar o aporte quando houver espaço no orçamento reduz o prazo.</p>
        <p className="financeHint">Cenário de referência com Selic de {benchmarkRate.toLocaleString("pt-BR")}% ao ano, consultada em {benchmarkDate}. A Selic é uma referência de mercado e não a rentabilidade medida da sua carteira. Manter essa taxa em todo o prazo é uma hipótese; os juros podem cair.</p>
        <a href={benchmarkSource} target="_blank" rel="noreferrer">Fonte da taxa · Banco Central</a>
        <h4>Comparação de cenários</h4>
        <p className="financeHint">As taxas de 8% e 10% são hipóteses para comparar prazos. Todos os cenários são brutos, sem inflação e sem garantia de retorno.</p>
        <ul>{[8, 10, benchmarkRate].map((rate) => {
          const result = projectWealth(currentBalance, monthlyContribution, plan.targetBalance, rate);
          return <li key={rate}>{rate.toLocaleString("pt-BR")}% ao ano · {result.months === null ? "Meta fora do horizonte simulado" : `${Math.floor(result.months / 12)} anos e ${result.months % 12} meses · idade aproximada de ${currentAge + Math.floor(result.months / 12)} anos`}</li>;
        })}</ul>
      </div>}
      {visible && (
        <div className="financeTable millionProjection">
          <table>
            <thead><tr><th>Idade</th><th>Aporte mensal do período</th><th>Patrimônio projetado</th><th>Progresso real do nível</th></tr></thead>
            <tbody>{displayedRows.map((row, index) => {
              const pct = row.balance > 0 ? Math.min(100, currentBalance / row.balance * 100) : 100;
              const remaining = Math.max(0, row.balance - currentBalance);
              return (
                <tr className={index === 0 ? "millionCurrent" : remaining === 0 ? "millionReached" : ""} key={index}>
                  <th scope="row"><span className="millionAge">{row.age}</span> anos{row.months > 0 ? ` e ${row.months} meses` : ""}</th>
                  <td>{money.format(row.contribution)}</td>
                  <td><strong className="millionTarget">{money.format(row.balance)}</strong></td>
                  <td><div className="millionWealth">
                    <span className="millionLevelLabel"><strong>{pct.toLocaleString("pt-BR", { maximumFractionDigits: 1 })}%</strong>
                      <small>{remaining === 0 ? "Alcançado" : `Faltam ${money.format(remaining)}`}</small></span>
                    <progress aria-label={`Progresso real do nível de ${row.age} anos`} max={100} value={pct} />
                  </div></td>
                </tr>
              );
            })}</tbody>
          </table>
        </div>
      )}
      {visible && <details className="millionSettings">
        <summary>Personalizar plano</summary>
        <div className="financeFields">
          <label>Quero ter (R$)<input type="number" min={0.01} max={1e12} step="0.01" value={plan.targetBalance}
            onChange={(event) => { if (event.currentTarget.validity.valid && event.currentTarget.value !== "") save({ ...plan, targetBalance: event.currentTarget.valueAsNumber }); }} /></label>
          <label>Quanto posso investir por mês (R$)<input type="number" min={0} max={1e9} step="0.01" value={plan.monthlyContribution}
            onChange={(event) => { if (event.currentTarget.validity.valid && event.currentTarget.value !== "") save({ ...plan, monthlyContribution: event.currentTarget.valueAsNumber }); }} /></label>
        </div>
      </details>}
      <BankPanel visible={visible} onSnapshot={updateBankBalance} onUseInvestmentBalance={(balance) => save({ ...plan, balance })}
        onImportRequested={(snapshot) => router.push("/controle-financeiro?importar=" + encodeURIComponent(snapshot.month))} />
      <Link className="millionFinanceLink" href="/controle-financeiro">Abrir controle financeiro <span aria-hidden>→</span></Link>
      {message && <p role="status">{message}</p>}
    </section>
  );
}
