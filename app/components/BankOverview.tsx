"use client";

import { useEffect, useId, useMemo, useState } from "react";
import { Building2, CreditCard, TrendingUp } from "lucide-react";
import type { BankSnapshot } from "@/lib/bank-types";
import { investmentTotals } from "@/lib/bank-values";
import { bankWealth } from "@/lib/bank-wealth";
import { weeklySpending } from "@/lib/weekly-spending";
import { investmentReference } from "@/lib/investment-reference";
import { money } from "@/lib/finance";

const investmentLabels: Record<string, string> = {
  FIXED_INCOME: "Renda fixa", MUTUAL_FUND: "Fundos", EQUITY: "Ações",
  ETF: "ETFs", COE: "COE", SECURITY: "Previdência", OTHER: "Outros"
};

type BalanceRow = { balance: number | null; currency: string };

function total(rows: BalanceRow[]) {
  if (!rows.length || rows.some((row) => row.balance === null)) return null;
  return rows.reduce((sum, row) => sum + Math.round(row.balance! * 100), 0) / 100;
}

function amount(value: number | null, visible: boolean) {
  if (!visible) return "••••••";
  return value === null ? "Não informado" : money.format(value);
}

export default function BankOverview({ data, visible }: { data: BankSnapshot; visible: boolean }) {
  const chartId = useId();
  const [today, setToday] = useState(() => new Date().toLocaleDateString("en-CA", { timeZone: "America/Sao_Paulo" }));
  useEffect(() => {
    const updateDate = () => setToday(new Date().toLocaleDateString("en-CA", { timeZone: "America/Sao_Paulo" }));
    const timer = window.setInterval(updateDate, 60000);
    window.addEventListener("focus", updateDate);
    return () => { window.clearInterval(timer); window.removeEventListener("focus", updateDate); };
  }, []);
  const banks = data.accounts.filter((account) => account.type === "BANK" && account.currency === "BRL");
  const cards = data.accounts.filter((account) => account.type === "CREDIT" && account.currency === "BRL");
  const investments = data.investments.filter((item) => item.currency === "BRL");
  const [selectedAccount, setSelectedAccount] = useState("");
  const account = banks.find((item) => item.id === selectedAccount) ?? banks[0];
  const wealth = bankWealth(data);
  const bankTotal = total(banks);
  const spending = weeklySpending(bankTotal, today);
  const dateLabel = (date: string) => date.split("-").reverse().join("/");
  const creditTotal = total(cards);
  const investmentValues = investmentTotals(investments);
  const investmentTotal = investmentValues.displayed;
  const foreignCurrency = [...data.accounts, ...data.investments].some((item) => item.currency !== "BRL");

  const groups = new Map<string, BalanceRow[]>();
  investments.forEach((item) => {
    const name = investmentLabels[item.type ?? ""] ?? "Outros";
    groups.set(name, [...(groups.get(name) ?? []), { currency: item.currency, balance: investmentValues.basis === "bruto" ? item.grossBalance ?? null : item.balance }]);
  });

  const points = useMemo(() => {
    const daily = new Map<string, { date: string; balance: number }>();
    data.transactions.filter((transaction) => transaction.accountId === account?.id
      && transaction.balance !== null && transaction.balance !== undefined && transaction.status === "POSTED")
      .sort((first, second) => first.date.localeCompare(second.date))
      .forEach((transaction) => {
        daily.set(transaction.date.slice(0, 10), { date: transaction.date.slice(0, 10), balance: transaction.balance! });
      });
    return [...daily.values()].sort((first, second) => first.date.localeCompare(second.date));
  }, [data.transactions, account?.id]);

  const minimum = Math.min(...points.map((point) => point.balance));
  const maximum = Math.max(...points.map((point) => point.balance));
  const span = maximum - minimum || Math.max(Math.abs(maximum) * 0.1, 1);
  const path = points.map((point, index) => {
    const day = Number(point.date.slice(-2));
    const lastDay = new Date(Number(data.month.slice(0, 4)), Number(data.month.slice(5)), 0).getDate();
    const x = 10 + (day - 1) / Math.max(1, lastDay - 1) * 980;
    const y = 150 - (point.balance - minimum) / span * 125;
    return `${index ? "L" : "M"} ${x.toFixed(2)} ${y.toFixed(2)}`;
  }).join(" ");

  return (
    <div className="bankOverview">
      <section className="bankWealthSummary" aria-labelledby="bank-wealth-title">
        <div className="financeHeading"><div><p className="eyebrow">CONTAS + INVESTIMENTOS</p><h3 id="bank-wealth-title">Seu patrimônio total</h3></div></div>
        <div className="bankWealthGrid">
          <article className="bankWealthCard"><span>Total bruto</span><strong>{amount(wealth.totalGross, visible)}</strong>
            <dl><div><dt>Saldo nas contas</dt><dd>{amount(wealth.cash, visible)}</dd></div>
              <div><dt>Investimentos brutos</dt><dd>{amount(wealth.investmentGross, visible)}</dd></div></dl>
          </article>
          <article className="bankWealthCard bankWealthNet"><span>Total líquido informado</span><strong>{amount(wealth.totalNet, visible)}</strong>
            <dl><div><dt>Saldo nas contas</dt><dd>{amount(wealth.cash, visible)}</dd></div>
              <div><dt>Investimentos líquidos</dt><dd>{amount(wealth.investmentNet, visible)}</dd></div></dl>
          </article>
        </div>
        <p className="financeHint">Soma dos saldos em reais recebidos pela integração. O líquido considera os descontos informados nos investimentos, antes de descontar faturas e outras dívidas; investimentos podem ter restrições de resgate.</p>
        {(wealth.totalGross === null || wealth.totalNet === null) && <p className="financeHint">Faltam saldos completos para calcular um ou ambos os totais. Valores ausentes não são considerados zero.</p>}
      </section>
      <div className="bankOverviewGrid">
        <article className="bankOverviewCard">
          <h3><Building2 size={16} /> Contas bancárias</h3>
          <strong className="bankOverviewTotal">{amount(bankTotal, visible)}</strong>
          {banks.map((bank) => (
            <div className="bankOverviewRow" key={bank.id}><span>{bank.name}</span><b>{amount(bank.balance, visible)}</b></div>
          ))}
          {!banks.length && <p className="financeHint">Nenhuma conta em reais disponível.</p>}
          <div className="bankWeeklySpending">
            <h4>Quanto posso gastar até o dia 05?</h4>
            <strong>{amount(spending.weekly, visible)}</strong>
            <span>{spending.days < 7 ? `nos próximos ${spending.days} dias` : "nos próximos 7 dias"}</span>
            <p className="financeHint">{amount(spending.daily, visible)} por dia · {spending.days} dias até {dateLabel(spending.targetDate)}</p>
            <p className="financeHint">Divisão do saldo atual da conta, sem usar investimentos ou limite do cartão. Não desconta contas, faturas ou aportes futuros. O teto diminui quando o saldo é gasto e é recalculado com os dados recebidos do banco.</p>
            <p className="financeHint">Saldo consultado em {new Date(data.fetchedAt).toLocaleString("pt-BR")}.{data.warnings.length > 0 ? " Consulta parcial; o limite pode estar incompleto." : ""}</p>
            {visible && spending.periods.length > 0 && <details><summary>Ver limites por semana</summary>
              <ul>{spending.periods.map((period) => <li key={period.from}>
                <span>{dateLabel(period.from)} a {dateLabel(period.to)}{period.days < 7 ? ` · ${period.days} dias` : ""}</span>
                <b>{money.format(period.amount)}</b>
              </li>)}</ul>
            </details>}
          </div>
        </article>
        <article className="bankOverviewCard bankCredit">
          <h3><CreditCard size={16} /> Cartões de crédito</h3>
          <strong className="bankOverviewTotal">{amount(creditTotal, visible)}</strong>
          <p className="financeHint">Saldo das faturas abertas informado pelo banco</p>
          {cards.map((card) => {
            const creditLimit = card.creditLimit ?? null;
            const available = card.availableCreditLimit ?? null;
            const usage = creditLimit !== null && creditLimit > 0 && available !== null
              ? Math.max(0, Math.min(100, (creditLimit - available) / creditLimit * 100)) : null;
            return (
              <div className="bankCreditAccount" key={card.id}>
                <div className="bankOverviewRow"><span>{card.name}</span><b>{amount(card.balance, visible)}</b></div>
                {visible && usage !== null && (
                  <>
                    <span className="financeHint">{usage.toLocaleString("pt-BR", { maximumFractionDigits: 1 })}% utilizado · Limite {money.format(creditLimit!)}</span>
                    <progress aria-label={"Uso do limite de " + card.name} max={100} value={usage} />
                  </>
                )}
              </div>
            );
          })}
          {!cards.length && <p className="financeHint">Nenhum cartão em reais disponível.</p>}
        </article>
        <article className="bankOverviewCard bankInvestments">
          <h3><TrendingUp size={16} /> Investimentos · {investmentValues.basis}</h3>
          <strong className="bankOverviewTotal">{amount(investmentTotal, visible)}</strong>
          <p className="financeHint">{investments.length} posições em reais disponíveis</p>
          <p className="financeHint">{investmentReference(investments)}</p>
          <p className="financeHint">O saldo reflete a posição fornecida pelo banco; uma nova consulta pode retornar a mesma posição.</p>
          {visible && investmentValues.net !== null && investmentValues.gross !== null && (
            <p className="financeHint">Líquido informado {money.format(investmentValues.net)}</p>
          )}
          {visible && [...groups].map(([name, rows]) => {
            const balance = total(rows);
            return (
              <div className="bankAllocation" key={name}>
                <div className="bankOverviewRow"><span>{name}</span><b>{amount(balance, true)}</b></div>
                {balance !== null && investmentTotal !== null && investmentTotal > 0 && (
                  <progress aria-label={"Participação de " + name} max={investmentTotal} value={Math.max(0, balance)} />
                )}
              </div>
            );
          })}
        </article>
      </div>
      {foreignCurrency && <p className="financeHint">Os totais desta visão geral consideram somente valores em reais.</p>}
      {data.warnings.length > 0 && <p className="financeWarning">Consulta parcial. Confira os avisos acima antes de usar os totais.</p>}
      <article className="bankOverviewCard bankBalanceChart">
        <div className="financeHeading">
          <h3>Evolução do saldo da conta</h3>
          {banks.length > 1 && <label>Conta<select value={account?.id ?? ""} onChange={(event) => setSelectedAccount(event.target.value)}>
            {banks.map((bank) => <option key={bank.id} value={bank.id}>{bank.name}</option>)}
          </select></label>}
        </div>
        <strong className="bankOverviewTotal">{amount(account?.balance ?? null, visible)}</strong>
        {account && <p className="financeHint">{account.name} · Saldo atual informado</p>}
        {!visible ? <p className="financeHint">Gráfico oculto para preservar seus valores.</p> : points.length > 1 ? (
          <>
            <svg viewBox="0 0 1000 180" role="img" aria-labelledby={chartId}>
              <title id={chartId}>{`Saldos informados nas movimentações de ${data.month}`}</title>
              <path d={path} fill="none" stroke="currentColor" strokeWidth="3" vectorEffect="non-scaling-stroke" />
            </svg>
            <div className="bankChartLabels"><span>{points[0].date}</span><span>{points[points.length - 1].date}</span></div>
            <p className="financeHint">Saldos registrados nas movimentações confirmadas. Os pontos são ligados entre as datas disponíveis.</p>
            <details><summary>Ver valores do gráfico</summary><div className="financeTable"><table>
              <thead><tr><th>Data</th><th>Saldo informado</th></tr></thead>
              <tbody>{points.map((point) => <tr key={point.date}><th scope="row">{point.date}</th><td>{money.format(point.balance)}</td></tr>)}</tbody>
            </table></div></details>
          </>
        ) : <p className="financeHint">O banco ainda não forneceu saldos históricos suficientes para o gráfico deste mês.</p>}
      </article>
    </div>
  );
}
