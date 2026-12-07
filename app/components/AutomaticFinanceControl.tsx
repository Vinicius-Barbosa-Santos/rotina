"use client";

import FixedExpenses from "./FixedExpenses";
import { ChevronLeft, ChevronRight, Receipt, Clock3 } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { money, financeStorageKey, isFinanceData, type FinanceData } from "@/lib/finance";
import { readStorageJson } from "@/lib/storage";
import type { BankSnapshot } from "@/lib/bank-types";
import { bankHistoryMonths, monthlyBankReport } from "@/lib/bank-monthly-report";

export default function AutomaticFinanceControl({ month, visible, snapshot, onMonthChange }: {
  month: string; visible: boolean; snapshot?: BankSnapshot; onMonthChange?: (month: string) => void;
}) {
  const requestRef = useRef<AbortController | null>(null);
  const [history, setHistory] = useState<BankSnapshot | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [authRequired, setAuthRequired] = useState(false);
  const [savedBudget, setSavedBudget] = useState<FinanceData | null>(null);
  const [sourceFilter, setSourceFilter] = useState("all");
  const [billFilter, setBillFilter] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    function readBudget() {
      const value = readStorageJson<unknown>(financeStorageKey, null);
      setSavedBudget(isFinanceData(value) ? value : null);
    }
    readBudget();
    window.addEventListener("storage", readBudget);
    window.addEventListener("finance-budget-updated", readBudget);
    return () => {
      window.removeEventListener("storage", readBudget);
      window.removeEventListener("finance-budget-updated", readBudget);
    };
  }, []);

  const load = useCallback(async (signal: AbortSignal) => {
    if (signal.aborted) return;
    requestRef.current?.abort();
    const request = new AbortController();
    requestRef.current = request;
    const abort = () => request.abort();
    signal.addEventListener("abort", abort, { once: true });
    setLoading(true);
    setError("");
    setAuthRequired(false);
    try {
      const response = await fetch("/api/finance/bank?history=1&month=" + encodeURIComponent(month), { cache: "no-store", signal: request.signal });
      const payload = await response.json();
      if (request.signal.aborted) return;
      if (!response.ok) {
        setError(payload.message ?? "Não foi possível consultar o histórico bancário.");
        setAuthRequired(payload.authRequired === true);
        if (response.status === 401 || response.status === 403) setHistory(null);
        return;
      }
      setHistory(payload as BankSnapshot);
    } catch {
      if (!request.signal.aborted) setError("Não foi possível carregar o histórico. Tente novamente.");
    } finally {
      signal.removeEventListener("abort", abort);
      if (requestRef.current === request) {
        requestRef.current = null;
        setLoading(false);
      }
    }
  }, [month]);

  useEffect(() => {
    const controller = new AbortController();
    setHistory(null);
    setBillFilter("");
    void load(controller.signal);
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") void load(controller.signal);
    }, 15 * 60 * 1000);
    return () => { controller.abort(); requestRef.current?.abort(); window.clearInterval(timer); };
  }, [load]);

  const selectedSnapshot = snapshot?.month === month ? snapshot : history?.month === month ? history : null;
  const report = selectedSnapshot ? monthlyBankReport(selectedSnapshot, month, savedBudget?.months[month]) : null;
  const months = history ? bankHistoryMonths(month).map((key) => monthlyBankReport(history, key, savedBudget?.months[key])) : [];
  const chartMaximum = Math.max(1, ...months.flatMap((row) => [row.cashIn, row.cashOut]));
  const banks = selectedSnapshot?.accounts.filter((row) => row.type === "BANK" && row.currency === "BRL") ?? [];
  const accountBalance = banks.length && banks.every((row) => row.balance !== null)
    ? banks.reduce((sum, row) => sum + Math.round(row.balance! * 100), 0) / 100 : null;
  const cards = selectedSnapshot?.accounts.filter((row) => row.type === "CREDIT" && row.currency === "BRL") ?? [];
  const openCardBalance = cards.length && cards.every((row) => row.balance !== null)
    ? cards.reduce((sum, row) => sum + Math.round(row.balance! * 100), 0) / 100 : null;
  const display = (amount: number | null) => !visible ? "••••••" : amount === null ? "Não informado" : money.format(amount);
  const invoiceIds = new Set(selectedSnapshot?.transactions.filter((row) => row.billId === billFilter).map((row) => "pluggy:transaction:" + row.id));
  const entries = report?.entries.filter((row) =>
    (sourceFilter === "all" || row.accountType === sourceFilter)
    && (!billFilter || invoiceIds.has(row.sourceId))
    && (row.description + " " + row.category).toLocaleLowerCase("pt-BR").includes(search.toLocaleLowerCase("pt-BR"))) ?? [];

  function moveMonth(offset: number) {
    const date = new Date(Date.UTC(Number(month.slice(0, 4)), Number(month.slice(5)) - 1 + offset, 1));
    onMonthChange?.(date.toISOString().slice(0, 7));
  }

  return (
    <section className="automaticFinance cashFlowView">
      <div className="financeHeading"><div><h2>Fluxo de Caixa</h2><p className="financeHint">Despesas, receitas e movimentações das suas contas.</p></div>
        <button type="button" disabled={loading} onClick={() => void load(new AbortController().signal)}>{loading ? "Atualizando…" : "Atualizar histórico"}</button>
      </div>
      {error && <p role="status" className="bankMessage">{error}</p>}
      {authRequired && <a href="/api/auth/google">Reconectar Google</a>}
      {!report && !error && <p role="status" className="bankEmpty">Carregando movimentações bancárias…</p>}
      {report && selectedSnapshot && <>
        <p className="financeHint">Atualização na origem {selectedSnapshot.updatedAt ? new Date(selectedSnapshot.updatedAt).toLocaleString("pt-BR") : "não informada"}.</p>
        {selectedSnapshot.warnings.map((warning) => <p className="financeWarning" role="status" key={warning}>{warning}</p>)}
        <div className="cashFlowCategories">
          {[
            { title: "Despesas", subtitle: "Lançamentos confirmados", total: report.confirmedExpenseTotal, rows: report.confirmedCategories, future: false, Icon: Receipt },
            { title: "Despesas futuras", subtitle: "Lançamentos pendentes no período", total: report.futureExpenseTotal, rows: report.futureCategories, future: true, Icon: Clock3 }
          ].map(({ title, subtitle, total, rows, future, Icon }) => (
            <article className={future ? "cashFlowCategoryCard cashFlowFuture" : "cashFlowCategoryCard"} key={title}>
              <div className="cashFlowCategoryHeader">
                <h3><Icon size={16} aria-hidden />{title}</h3>
                <strong>{display(total)}</strong>
                <p>{subtitle}</p>
              </div>
              <div className="cashFlowCategoryRows">
                {visible ? rows.map((row, index) => (
                  <details className="cashFlowCategoryRow" key={row.name}>
                    <summary><span>{row.name}</span><b>{money.format(row.amount)}</b></summary>
                    <progress aria-label={title + " em " + row.name} max={Math.max(total, 1)} value={row.amount}
                      style={{ "--category-color": ["#fb5275", "#a78bfa", "#818cf8", "#fb7185", "#fbbf24", "#34d399", "#60a5fa"][index % 7] } as import("react").CSSProperties} />
                    <ul className="cashFlowExpenseItems">
                      {report.entries.filter((entry) => entry.direction === "expenses" && entry.category === row.name && entry.confirmed === !future)
                        .sort((a, b) => b.date.localeCompare(a.date) || a.sourceId.localeCompare(b.sourceId))
                        .map((entry) => <li key={entry.sourceId}>
                          <div><time dateTime={entry.date}>{entry.date.split("-").reverse().join("/")}</time>
                            <span>{entry.description}</span><small>{entry.accountType === "CREDIT" ? "Compra no cartão" : "Saída da conta"}</small></div>
                          <b>{money.format(entry.amount)}</b>
                        </li>)}
                    </ul>
                  </details>
                )) : <p className="financeHint">Valores ocultos.</p>}
                {visible && rows.length === 0 && <p className="financeHint">Nenhuma despesa {future ? "pendente" : "confirmada"} retornada para este período.</p>}
              </div>
            </article>
          ))}
        </div>
        <FixedExpenses entries={report.entries} visible={visible} />
        <section className="cashFlowMonthSection">
          <div className="cashFlowMonthHeading">
            <div className="cashFlowMonthNavigation">
              <button type="button" aria-label="Mês anterior" disabled={!onMonthChange} onClick={() => moveMonth(-1)}><ChevronLeft size={18} /></button>
              <h3>{new Date(month + "-01T12:00:00").toLocaleDateString("pt-BR", { month: "long", year: "numeric" })}</h3>
              <button type="button" aria-label="Próximo mês" disabled={!onMonthChange} onClick={() => moveMonth(1)}><ChevronRight size={18} /></button>
            </div>
            <strong className={report.cashFlow >= 0 ? "bankIncoming" : "bankOutgoing"}>{display(report.cashFlow)}</strong>
          </div>
          <div className="cashFlowMonthlyTotals">
            {[
              ["Entradas na conta", report.cashIn], ["Saídas da conta", report.cashOut],
              ["Saldo atual da conta", accountBalance], ["Fatura aberta atual", openCardBalance],
              ["Resgates de investimentos", report.withdrawals], ["Aportes em investimentos", report.contributions]
            ].map(([label, amount]) => <div key={String(label)}><span>{label}</span><strong>{display(amount as number | null)}</strong></div>)}
          </div>
        </section>
        {report.review > 0 && <p className="financeHint">{display(report.review)} em movimentações a classificar. As entradas e saídas já incluem os valores da conta.</p>}

        <section className="financePanel">
          <h2>Faturas de {month.slice(5)}/{month.slice(0, 4)}</h2>
          {report.bills.length ? <div className="financeTable bankDataTable"><table>
            <thead><tr><th>Cartão</th><th>Vencimento</th><th>Total da fatura</th><th>Restante informado</th></tr></thead>
            <tbody>{report.bills.map((bill) => <tr key={bill.id}><th scope="row">{bill.accountName}</th><td>{bill.dueDate.slice(0, 10).split("-").reverse().join("/")}</td>
              <td>{display(bill.amount)}</td><td>{display(bill.amount !== null && bill.paidAmount !== null && bill.paidAmount !== undefined ? Math.max(0, bill.amount - bill.paidAmount) : null)}</td></tr>)}</tbody>
          </table></div> : <p className="financeHint">A instituição ainda não disponibilizou fatura com vencimento neste mês.</p>}
        </section>
      </>}
      <section className="financePanel">
        <h2>Entradas e saídas mês a mês</h2>
        <p className="financeHint">Últimos 12 meses até o período selecionado, conforme o histórico disponibilizado pela instituição. Entradas em verde e saídas em rosa. Meses sem barras não tiveram lançamentos retornados.</p>
        {history?.warnings.map((warning) => <p className="financeWarning" key={warning}>{warning}</p>)}
        {visible && history ? <>
          <div className="bankMonthlyChart" role="img" aria-label="Comparação mensal das entradas e saídas da conta">
            {months.map((row) => <div className="bankMonthlyColumn" key={row.month}>
              <div className="bankMonthlyTracks">
                <div className="bankMonthlyIn" style={{ height: row.cashIn / chartMaximum * 100 + "%" }} title={"Entradas " + money.format(row.cashIn)} />
                <div className="bankMonthlyOut" style={{ height: row.cashOut / chartMaximum * 100 + "%" }} title={"Saídas " + money.format(row.cashOut)} />
              </div><span>{row.month.slice(5)}/{row.month.slice(2, 4)}</span>
            </div>)}
          </div>
          <div className="financeTable bankDataTable"><table>
            <thead><tr><th>Mês</th><th>Entradas</th><th>Saídas</th><th>Variação do caixa</th><th>Despesas identificadas</th></tr></thead>
            <tbody>{months.map((row) => <tr key={row.month}><th scope="row">{row.month.slice(5)}/{row.month.slice(0, 4)}</th>
              <td>{row.transactionCount ? money.format(row.cashIn) : "Sem lançamentos"}</td><td>{row.transactionCount ? money.format(row.cashOut) : "—"}</td><td>{row.transactionCount ? money.format(row.cashFlow) : "—"}</td><td>{row.transactionCount ? money.format(row.expenses) : "—"}</td></tr>)}</tbody>
          </table></div>
        </> : <p className="financeHint">{visible ? "Carregando histórico…" : "Mostre os valores para visualizar o histórico."}</p>}
      </section>
      {visible && report && <details className="financePanel cashFlowDetails">
        <summary>Lançamentos do mês · {report.entries.length}</summary>
        <div className="bankFilters">
          <label>Buscar estabelecimento ou descrição<input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Supermercado, farmácia, assinatura…" /></label>
          <label>Origem<select value={sourceFilter} onChange={(event) => { setSourceFilter(event.target.value); setBillFilter(""); }}>
            <option value="all">Conta e cartão</option><option value="BANK">Somente conta</option><option value="CREDIT">Somente cartão</option>
          </select></label>
          <label>Fatura<select value={billFilter} onChange={(event) => { setBillFilter(event.target.value); if (event.target.value) setSourceFilter("CREDIT"); }}>
            <option value="">Todas as movimentações do mês</option>
            {report.bills.filter((bill) => !bill.id.startsWith("open:")).map((bill) => <option key={bill.id} value={bill.id}>{bill.accountName} · {bill.dueDate.slice(0, 10).split("-").reverse().join("/")}</option>)}
          </select></label>
        </div>
        <div className="financeTable bankDataTable"><table>
          <thead><tr><th>Data</th><th>Descrição e estabelecimento</th><th>Categoria</th><th>Entrada / saída</th><th>Valor</th></tr></thead>
          <tbody>{entries.map((row) => <tr key={row.sourceId}><td>{row.date.split("-").reverse().join("/")}</td><th scope="row">{row.description}</th>
            <td>{row.category}</td><td>{row.flow === "in" ? "Entrada" : "Saída"}</td><td>{money.format(row.amount)}</td></tr>)}</tbody>
        </table></div>
        {!entries.length && <p className="financeHint">{billFilter ? "Nenhum lançamento deste mês foi vinculado a esta fatura pela instituição." : "Nenhum lançamento encontrado."}</p>}
      </details>}
    </section>
  );
}
