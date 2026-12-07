"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { financeStorageKey, isFinanceData, money, summarizeFinance } from "@/lib/finance";
import { investmentTotals } from "@/lib/bank-values";
import type { BankSnapshot } from "@/lib/bank-types";
import BankPanel from "./BankPanel";
import { readStorageJson } from "@/lib/storage";

type Plan = { age: number; balance: number; annualRate: number; contributions: number[] };
const storageKey = "rotina_million_plan_v1";
const visibilityKey = "rotina_finance_visible";
const defaults: Plan = {
  age: 29, balance: 38500, annualRate: 0,
  contributions: [750, 750, 1500, 2000, 3000, 4000]
};

function isPlan(value: unknown): value is Plan {
  if (!value || typeof value !== "object") return false;
  const plan = value as Plan;
  return Number.isInteger(plan.age) && plan.age >= 18 && plan.age <= 80
    && Number.isFinite(plan.balance) && plan.balance >= 0 && plan.balance <= 1e12
    && Number.isFinite(plan.annualRate) && plan.annualRate >= 0 && plan.annualRate <= 30
    && Array.isArray(plan.contributions) && plan.contributions.length === 6
    && plan.contributions.every((value) => Number.isFinite(value) && value >= 0 && value <= 1e9);
}

export default function MillionPlan() {
  const router = useRouter();
  const [plan, setPlan] = useState<Plan>(defaults);
  const [visible, setVisible] = useState(false);
  const [ready, setReady] = useState(false);
  const [recordedBalance, setRecordedBalance] = useState<{ month: string; balance: number } | null>(null);
  const [bankBalance, setBankBalance] = useState<{ amount: number; date: string; basis: string } | null>(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const stored = readStorageJson<unknown>(storageKey, null);
    if (isPlan(stored)) setPlan(stored);
    setVisible(readStorageJson<boolean>(visibilityKey, false) === true);
    const finance = readStorageJson<unknown>(financeStorageKey, null);
    if (isFinanceData(finance)) {
      const month = Object.keys(finance.months).sort().pop();
      if (month && finance.months[month].investments.length) {
        setRecordedBalance({ month, balance: summarizeFinance(finance.months[month]).portfolio });
      }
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
  const monthlyRate = Math.expm1(Math.log1p(plan.annualRate / 100) / 12);
  let projected = currentBalance;
  const rows = Array.from({ length: 51 }, (_, index) => {
    const contribution = plan.contributions[Math.min(index, plan.contributions.length - 1)];
    const row = { age: plan.age + index, balance: projected, contribution };
    for (let month = 0; month < 12; month++) projected = projected * (1 + monthlyRate) + contribution;
    return row;
  });
  const reached = rows.find((row) => row.balance >= 1000000);
  const displayedRows = rows.slice(0, reached ? Math.max(6, rows.indexOf(reached) + 1) : 12);
  const showMoney = (value: number) => visible ? money.format(value) : "••••••";

  if (!ready) return null;

  return (
    <section className="financePanel millionPlan" aria-labelledby="million-plan-title">
      <div className="financeHeading">
        <div><p className="eyebrow">patrimônio e metas</p><h2 id="million-plan-title">Plano do milhão</h2></div>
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
        <div className="financeCard"><span>Aporte mensal inicial</span><strong>{showMoney(plan.contributions[0])}</strong></div>
        <div className="financeCard"><span>Meta patrimonial</span><strong>{showMoney(1000000)}</strong></div>
      </div>
      {bankBalance && <p className="financeHint">Saldo dos investimentos informado na origem em {new Date(bankBalance.date).toLocaleString("pt-BR")}.</p>}
      {visible && <div className="millionOverallProgress">
        <div><span>Progresso até o milhão</span><strong>{Math.min(100, currentBalance / 1000000 * 100).toLocaleString("pt-BR", { maximumFractionDigits: 2 })}%</strong></div>
        <progress aria-label="Progresso real até um milhão de reais" max={1000000} value={Math.min(1000000, currentBalance)} />
        <small>Faltam {money.format(Math.max(0, 1000000 - currentBalance))}</small>
      </div>}
      {visible && <p className="financeHint">
        {reached ? `Nesta simulação, a meta é alcançada aos ${reached.age} anos.` : "A meta fica além dos 50 anos simulados."}
        {" "}Taxa líquida hipotética de {plan.annualRate}% ao ano, aportes no fim do mês e valores nominais.
      </p>}
      <p className="financeHint">A consulta bancária atualiza automaticamente a base da projeção. Aportes futuros e rentabilidade são hipóteses editáveis. Cada nível compara o saldo disponível com o patrimônio projetado para aquela idade.</p>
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
        <p className="financeHint">Cada linha mostra o patrimônio na idade indicada e o aporte usado nos 12 meses seguintes. Após o sexto período, o último aporte continua na simulação.</p>
        <div className="financeFields">
          {([
            ["age", "Idade atual", 18, 80, 1],
            ["balance", "Patrimônio manual de referência (R$)", 0, 1e12, 0.01],
            ["annualRate", "Retorno líquido hipotético (% ao ano)", 0, 30, 0.1]
          ] as const).map(([key, label, min, max, step]) => (
            <label key={key}>{label}<input type="number" min={min} max={max} step={step}
              value={plan[key]} onChange={(event) => {
                if (event.currentTarget.validity.valid && event.currentTarget.value !== "") {
                  save({ ...plan, [key]: event.currentTarget.valueAsNumber });
                }
              }} /></label>
          ))}
          {plan.contributions.map((value, index) => (
            <label key={index}>Aporte aos {plan.age + index} anos (R$)
              <input type="number" min={0} max={1e9} step="0.01" value={value} onChange={(event) => {
                if (event.currentTarget.validity.valid && event.currentTarget.value !== "") {
                  const amount = event.currentTarget.valueAsNumber;
                  save({ ...plan, contributions: plan.contributions.map((current, i) => i === index ? amount : current) });
                }
              }} />
            </label>
          ))}
        </div>
        {recordedBalance && <button type="button" onClick={() => {
          if (recordedBalance.balance >= 0) save({ ...plan, balance: recordedBalance.balance });
        }}>Usar patrimônio registrado em {recordedBalance.month}</button>}
      </details>}
      <BankPanel visible={visible} onSnapshot={updateBankBalance} onUseInvestmentBalance={(balance) => save({ ...plan, balance })}
        onImportRequested={(snapshot) => router.push("/controle-financeiro?importar=" + encodeURIComponent(snapshot.month))} />
      <Link className="millionFinanceLink" href="/controle-financeiro">Abrir controle financeiro <span aria-hidden>→</span></Link>
      {message && <p role="status">{message}</p>}
    </section>
  );
}
