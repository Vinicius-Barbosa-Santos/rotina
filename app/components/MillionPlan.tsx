"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { money } from "@/lib/finance";
import { investmentTotals } from "@/lib/bank-values";
import type { BankSnapshot } from "@/lib/bank-types";
import BankPanel from "./BankPanel";
import { readStorageJson } from "@/lib/storage";

type Plan = { targetAge: number; targetBalance: number; balance: number };
const storageKey = "rotina_million_plan_v2";
const visibilityKey = "rotina_finance_visible";
const defaults: Plan = { targetAge: 40, targetBalance: 1000000, balance: 38500 };
function isPlan(value: unknown): value is Plan {
  if (!value || typeof value !== "object") return false;
  const plan = value as Plan;
  return Number.isInteger(plan.targetAge) && plan.targetAge >= 30 && plan.targetAge <= 100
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
      const previous = readStorageJson<{ balance?: number }>("rotina_million_plan_v1", {});
      if (Number.isFinite(previous.balance) && previous.balance! >= 0) setPlan({ ...defaults, balance: previous.balance! });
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
  const yearsLeft = Math.max(0, plan.targetAge - currentAge);
  const monthsLeft = yearsLeft * 12;
  const remainingGoal = Math.max(0, plan.targetBalance - currentBalance);
  const monthlyContribution = monthsLeft ? Math.ceil(remainingGoal / monthsLeft * 100) / 100 : 0;
  const displayedRows = Array.from({ length: yearsLeft + 1 }, (_, index) => ({
    age: currentAge + index,
    balance: currentBalance + monthlyContribution * index * 12,
    contribution: monthlyContribution
  }));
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
        <div className="financeCard"><span>Aporte mensal necessário</span><strong>{showMoney(monthlyContribution)}</strong></div>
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
          ? `Para atingir ${money.format(plan.targetBalance)} aos ${plan.targetAge} anos, invista ${money.format(monthlyContribution)} por mês durante ${monthsLeft} meses.`
          : "Escolha uma idade futura para calcular o aporte necessário."}
        {" "}Cálculo sem rendimentos e sem ajuste pela inflação, com prazo aproximado em anos completos. Rendimentos futuros podem reduzir o aporte necessário.
      </p>}
      <p className="financeHint">O patrimônio é atualizado pela consulta bancária. O aporte é recalculado quando o saldo ou a meta mudam.</p>
      {visible && (
        <div className="financeTable millionProjection">
          <table>
            <thead><tr><th>Idade</th><th>Aporte mensal do período</th><th>Patrimônio projetado</th><th>Progresso real do nível</th></tr></thead>
            <tbody>{displayedRows.map((row, index) => {
              const pct = row.balance > 0 ? Math.min(100, currentBalance / row.balance * 100) : 100;
              const remaining = Math.max(0, row.balance - currentBalance);
              return (
                <tr className={index === 0 ? "millionCurrent" : remaining === 0 ? "millionReached" : ""} key={row.age}>
                  <th scope="row"><span className="millionAge">{row.age}</span> anos</th>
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
          <label>Até qual idade?<input type="number" min={currentAge + 1} max={100} step={1} value={plan.targetAge}
            onChange={(event) => { if (event.currentTarget.validity.valid && event.currentTarget.value !== "") save({ ...plan, targetAge: event.currentTarget.valueAsNumber }); }} /></label>
        </div>
      </details>}
      <BankPanel visible={visible} onSnapshot={updateBankBalance} onUseInvestmentBalance={(balance) => save({ ...plan, balance })}
        onImportRequested={(snapshot) => router.push("/controle-financeiro?importar=" + encodeURIComponent(snapshot.month))} />
      <Link className="millionFinanceLink" href="/controle-financeiro">Abrir controle financeiro <span aria-hidden>→</span></Link>
      {message && <p role="status">{message}</p>}
    </section>
  );
}
