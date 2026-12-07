"use client";

import BankOverview from "./BankOverview";
import { useState } from "react";
import Link from "next/link";
import { CalendarDays, RefreshCw, Landmark } from "lucide-react";
import { todayKey } from "@/lib/date";
import type { BankSnapshot } from "@/lib/bank-types";

function currency(value: number | null, code = "BRL") {
  if (value === null) return "Não informado";
  try { return new Intl.NumberFormat("pt-BR", { style: "currency", currency: code }).format(value); }
  catch { return value.toLocaleString("pt-BR") + " " + code; }
}

function dateLabel(value: string | null) {
  if (!value) return "Não informada";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Não informada" : date.toLocaleString("pt-BR");
}

export default function BankPanel({ visible, onUseInvestmentBalance }: {
  visible: boolean;
  onUseInvestmentBalance?: (balance: number) => void;
}) {
  const [month, setMonth] = useState(() => todayKey().slice(0, 7));
  const [data, setData] = useState<BankSnapshot | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [authRequired, setAuthRequired] = useState(false);

  async function refresh() {
    setLoading(true);
    setMessage("");
    setAuthRequired(false);
    setData(null);
    try {
      const response = await fetch("/api/finance/bank?month=" + encodeURIComponent(month), { cache: "no-store" });
      const payload = await response.json();
      if (!response.ok) {
        setMessage(payload.message ?? "Não foi possível consultar os dados bancários.");
        setAuthRequired(payload.authRequired === true);
        return;
      }
      setData(payload as BankSnapshot);
    } catch {
      setMessage("Falha ao consultar o banco. Tente novamente.");
    } finally {
      setLoading(false);
    }
  }

  const investmentsComplete = data && !data.warnings.length
    && data.investments.every((item) => item.balance !== null && item.currency === "BRL");
  const investmentBalance = data?.investments.reduce((sum, item) => sum + (item.balance ?? 0), 0) ?? 0;

  return (
    <section className="bankPanel" aria-labelledby={onUseInvestmentBalance ? "bank-home-title" : "bank-detail-title"}>
      <div className="financeHeading bankPanelHeader">
        <div className="bankPanelTitle">
          <span className="bankPanelIcon"><Landmark size={22} aria-hidden /></span>
          <h2 id={onUseInvestmentBalance ? "bank-home-title" : "bank-detail-title"}>Nubank · Open Finance</h2>
        </div>
        <button className="bankRefreshButton" type="button" disabled={loading} onClick={() => void refresh()}>
          <RefreshCw size={16} aria-hidden />
          {loading ? "Consultando…" : "Consultar dados bancários"}
        </button>
      </div>
      <div className="bankToolbar">
        <div className="bankMonthPicker">
          <CalendarDays size={17} aria-hidden />
          <label><span>Mês</span>
            <select aria-label="Mês das movimentações" value={month.slice(5)} disabled={loading} onChange={(event) => {
              setMonth(month.slice(0, 4) + "-" + event.target.value);
              setData(null);
              setMessage("");
            }}>
              {["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"]
                .map((name, index) => <option key={name} value={String(index + 1).padStart(2, "0")}>{name}</option>)}
            </select>
          </label>
          <label><span>Ano</span>
            <select aria-label="Ano das movimentações" value={month.slice(0, 4)} disabled={loading} onChange={(event) => {
              setMonth(event.target.value + month.slice(4));
              setData(null);
              setMessage("");
            }}>
              {Array.from({ length: 61 }, (_, index) => Number(month.slice(0, 4)) - 30 + index)
                .map((year) => <option key={year} value={year}>{year}</option>)}
            </select>
          </label>
        </div>
        <p className="financeHint">Atualize a conexão pelo Meu Pluggy e consulte os dados aqui.</p>
      </div>
      {message && <p className="bankMessage" role="status">{message}</p>}
      {authRequired && <a href="/api/auth/google">Entrar ou reconectar Google</a>}
      {data && (
        <>
          <p className="financeHint">
            Estado da conexão: {data.status} · Atualização na origem: {dateLabel(data.updatedAt)}
            {" · Consulta: "}{dateLabel(data.fetchedAt)}
          </p>
          {data.warnings.map((warning) => <p className="financeWarning" role="status" key={warning}>{warning}</p>)}
          <BankOverview data={data} visible={visible} />
          {!visible && <p className="financeHint">Valores ocultos. Use “Mostrar valores” para visualizar os dados consultados.</p>}
          {visible && (
            <>
              <details>
                <summary>Investimentos · {data.investments.length} posições</summary>
                <div className="financeTable"><table>
                  <thead><tr><th>Aplicação</th><th>Estado</th><th>Saldo líquido informado</th></tr></thead>
                  <tbody>{data.investments.map((item) => (
                    <tr key={item.id}><th scope="row">{item.name}</th><td>{item.status}</td><td>{currency(item.balance, item.currency)}</td></tr>
                  ))}</tbody>
                </table></div>
                {!data.investments.length && <p>Nenhum investimento disponível nesta consulta.</p>}
              </details>
              {onUseInvestmentBalance && investmentsComplete && data.investments.length > 0 && (
                <button type="button" onClick={() => onUseInvestmentBalance(investmentBalance)}>
                  Usar {currency(investmentBalance)} como patrimônio inicial do plano
                </button>
              )}
              <details>
                <summary>Faturas · {data.bills.length}</summary>
                <div className="financeTable"><table>
                  <thead><tr><th>Cartão</th><th>Vencimento</th><th>Valor</th></tr></thead>
                  <tbody>{data.bills.map((bill) => (
                    <tr key={bill.id}><th scope="row">{bill.accountName}</th><td>{bill.dueDate.slice(0, 10)}</td><td>{currency(bill.amount, bill.currency)}</td></tr>
                  ))}</tbody>
                </table></div>
                {!data.bills.length && <p>Nenhuma fatura disponível nesta consulta.</p>}
              </details>
              <details>
                <summary>Movimentações de {data.month} · {data.transactions.length}</summary>
                <div className="financeTable"><table>
                  <thead><tr><th>Data</th><th>Conta / cartão</th><th>Descrição</th><th>Categoria</th><th>Estado</th><th>Valor</th></tr></thead>
                  <tbody>{data.transactions.map((transaction) => (
                    <tr key={transaction.id}><td>{transaction.date.slice(0, 10)}</td><td>{transaction.accountName}</td>
                      <th scope="row">{transaction.description}</th><td>{transaction.category}</td>
                      <td>{transaction.status}</td><td>{currency(transaction.amount, transaction.currency)}</td></tr>
                  ))}</tbody>
                </table></div>
                {!data.transactions.length && <p>Nenhuma movimentação disponível para este mês.</p>}
              </details>
            </>
          )}
          <Link href="https://meu.pluggy.ai">Abrir Meu Pluggy</Link>
        </>
      )}
    </section>
  );
}
