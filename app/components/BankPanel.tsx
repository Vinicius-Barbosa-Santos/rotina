"use client";

import BankOverview from "./BankOverview";
import FinancialMonthPicker from "./FinancialMonthPicker";
import AutomaticFinanceControl from "./AutomaticFinanceControl";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { RefreshCw, Landmark, CreditCard, ChevronDown } from "lucide-react";
import { todayKey } from "@/lib/date";
import { synchronizeBankBudget } from "@/lib/bank-budget-sync";
import { financeStorageKey } from "@/lib/finance";
import { readStorageJson } from "@/lib/storage";
import { bankStatusLabel } from "@/lib/bank-labels";
import { investmentTotals } from "@/lib/bank-values";
import type { BankSnapshot } from "@/lib/bank-types";

function currency(value: number | null, code = "BRL") {
  if (value === null) return "Não informado";
  const rounded = Math.round(value * 100) === 0 ? 0 : value;
  try { return new Intl.NumberFormat("pt-BR", { style: "currency", currency: code }).format(rounded); }
  catch { return value.toLocaleString("pt-BR") + " " + code; }
}

function dateLabel(value: string | null) {
  if (!value) return "Não informada";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Não informada" : date.toLocaleString("pt-BR");
}

export default function BankPanel({ visible, onUseInvestmentBalance, onImportRequested, onSnapshot }: {
  visible: boolean;
  onSnapshot?: (snapshot: BankSnapshot | null) => void;
  onImportRequested?: (snapshot: BankSnapshot) => void;
  onUseInvestmentBalance?: (balance: number) => void;
}) {
  const tabsId = useId();
  const [activeTab, setActiveTab] = useState("overview");
  const [assetSearch, setAssetSearch] = useState("");
  const [month, setMonth] = useState(() => todayKey().slice(0, 7));
  const [data, setData] = useState<BankSnapshot | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [authRequired, setAuthRequired] = useState(false);

  const requestRef = useRef<AbortController | null>(null);
  const lastAttempt = useRef(0);

  const refresh = useCallback(async () => {
    if (requestRef.current) return;
    const controller = new AbortController();
    requestRef.current = controller;
    lastAttempt.current = Date.now();
    setLoading(true);
    setMessage("");
    setAuthRequired(false);
    try {
      const response = await fetch("/api/finance/bank?month=" + encodeURIComponent(month), {
        cache: "no-store", signal: controller.signal
      });
      const payload = await response.json();
      if (controller.signal.aborted) return;
      if (!response.ok) {
        setMessage(payload.message ?? "Não foi possível consultar os dados bancários.");
        setAuthRequired(payload.authRequired === true);
        if (response.status === 401 || response.status === 403) setData(null);
        return;
      }
      const snapshot = payload as BankSnapshot;
      setData(snapshot);
      try {
        const current = readStorageJson<unknown>(financeStorageKey, null);
        const synchronized = synchronizeBankBudget(current, snapshot);
        if (synchronized && JSON.stringify(synchronized) !== JSON.stringify(current)) {
          localStorage.setItem(financeStorageKey, JSON.stringify(synchronized));
          window.dispatchEvent(new Event("finance-budget-updated"));
        }
      } catch {
        setMessage("Dados bancários consultados, mas o orçamento não pôde ser atualizado. Abra a importação para revisar.");
      }
    } catch {
      if (!controller.signal.aborted) setMessage("Falha ao consultar o banco. Tente novamente.");
    } finally {
      if (requestRef.current === controller) {
        requestRef.current = null;
        setLoading(false);
      }
    }
  }, [month]);

  useEffect(() => {
    void refresh();
    function refreshWhenVisible() {
      if (document.visibilityState === "visible" && Date.now() - lastAttempt.current >= 60000) {
        void refresh();
      }
    }
    const timer = window.setInterval(refreshWhenVisible, 5 * 60 * 1000);
    document.addEventListener("visibilitychange", refreshWhenVisible);
    window.addEventListener("focus", refreshWhenVisible);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", refreshWhenVisible);
      window.removeEventListener("focus", refreshWhenVisible);
      requestRef.current?.abort();
      requestRef.current = null;
    };
  }, [refresh]);

  useEffect(() => {
    onSnapshot?.(data);
  }, [data, onSnapshot]);

  const investmentValues = investmentTotals(data?.investments ?? []);
  const investmentsComplete = data && !data.warnings.length && investmentValues.displayed !== null
    && data.investments.every((item) => item.currency === "BRL");
  const investmentBalance = investmentValues.displayed ?? 0;

  const filteredInvestments = data?.investments.filter((item) =>
    item.name.toLocaleLowerCase("pt-BR").includes(assetSearch.toLocaleLowerCase("pt-BR"))) ?? [];

  return (
    <section className="bankPanel" aria-labelledby={onUseInvestmentBalance ? "bank-home-title" : "bank-detail-title"}>
      <div className="financeHeading bankPanelHeader">
        <div className="bankPanelTitle">
          <span className="bankPanelIcon"><Landmark size={22} aria-hidden /></span>
          <h2 id={onUseInvestmentBalance ? "bank-home-title" : "bank-detail-title"}>Nubank · Open Finance</h2>
        </div>
        <button className="bankRefreshButton" type="button" disabled={loading} onClick={() => void refresh()}>
          <RefreshCw size={16} aria-hidden />
          {loading ? "Consultando…" : "Atualizar dados"}
        </button>
      </div>
      <div className="bankTabs" role="tablist" aria-label="Visões financeiras">
        {[["overview", "Visão geral"], ["flow", "Fluxo"], ["assets", "Ativos"]].map(([key, label]) => (
          <button type="button" role="tab" id={tabsId + "-" + key}
            aria-controls={tabsId + "-panel"} aria-selected={activeTab === key} tabIndex={activeTab === key ? 0 : -1}
            className={activeTab === key ? "active" : ""} key={key} onClick={() => setActiveTab(key)}
            onKeyDown={(event) => {
              const buttons = Array.from(event.currentTarget.parentElement!.querySelectorAll<HTMLButtonElement>('[role="tab"]'));
              const index = buttons.indexOf(event.currentTarget);
              let target: number;
              switch (event.key) {
                case "ArrowRight": target = (index + 1) % buttons.length; break;
                case "ArrowLeft": target = (index - 1 + buttons.length) % buttons.length; break;
                case "Home": target = 0; break;
                case "End": target = buttons.length - 1; break;
                default: return;
              }
              event.preventDefault();
              buttons[target].focus();
              buttons[target].click();
            }}>{label}</button>
        ))}
      </div>
      <div className="bankToolbar">
        <FinancialMonthPicker value={month} disabled={loading} onChange={(next) => {
          setMonth(next);
          setData(null);
          setMessage("");
        }} />
        <p className="financeHint">Consulta automática ao abrir e a cada 5 minutos com a página visível. A origem dos dados é atualizada pelo Meu Pluggy.</p>
      </div>
      {message && <p className="bankMessage" role="status">{message}</p>}
      {authRequired && <a href="/api/auth/google">Entrar ou reconectar Google</a>}
      <div id={tabsId + "-panel"} role="tabpanel" aria-labelledby={tabsId + "-" + activeTab}>
      {!data && <p className="bankEmpty">{loading ? "Consultando dados…" : "Consulte os dados bancários para abrir esta visão."}</p>}
      {data && (
        <>
          <p className="financeHint">
            Estado da conexão: {bankStatusLabel(data.status)} · Atualização na origem: {dateLabel(data.updatedAt)}
            {" · Consulta: "}{dateLabel(data.fetchedAt)}
          </p>
          {data.warnings.map((warning) => <p className="financeWarning" role="status" key={warning}>{warning}</p>)}
          {activeTab === "overview" && <BankOverview data={data} visible={visible} />}
          {activeTab === "flow" && <AutomaticFinanceControl month={data.month} snapshot={data} visible={visible} onMonthChange={(next) => {
            setMonth(next); setData(null); setMessage("");
          }} />}
          {!visible && <p className="financeHint">Valores ocultos. Use “Mostrar valores” para visualizar os dados consultados.</p>}
          {activeTab === "assets" && (
            <section className="bankAssets">
              <div className="bankViewHeading"><h3>Ativos</h3><p className="financeHint">{data.investments.length} posições disponíveis na consulta</p></div>
              <label className="bankAssetSearch">Buscar aplicação
                <input type="search" placeholder="Nome do investimento" value={assetSearch} onChange={(event) => setAssetSearch(event.target.value)} />
              </label>
              {visible ? <>
              <div>

                <div className="financeTable bankDataTable"><table>
                  <thead><tr><th>Aplicação</th><th>Data da posição</th><th>Estado</th><th>Valor bruto</th><th>Saldo líquido</th><th>IR informado</th><th>IOF informado</th></tr></thead>
                  <tbody>{filteredInvestments.map((item) => (
                    <tr key={item.id}><th scope="row">{item.name}</th><td>{item.referenceDate ? item.referenceDate.slice(0, 10).split("-").reverse().join("/") : "Não informada"}</td><td>{bankStatusLabel(item.status)}</td><td>{currency(item.grossBalance ?? null, item.currency)}</td><td>{currency(item.balance, item.currency)}</td><td>{currency(item.incomeTax ?? null, item.currency)}</td><td>{currency(item.financialTax ?? null, item.currency)}</td></tr>
                  ))}</tbody>
                </table></div>
                {!filteredInvestments.length && <p className="bankEmpty">Nenhum investimento encontrado.</p>}
              </div>
              {onUseInvestmentBalance && investmentsComplete && data.investments.length > 0 && (
                <button type="button" onClick={() => onUseInvestmentBalance(investmentBalance)}>
                  Usar {currency(investmentBalance)} como patrimônio inicial do plano ({investmentValues.basis})
                </button>
              )}
              </> : <p className="bankEmpty">Mostre os valores para consultar seus ativos.</p>}
            </section>
          )}
          {visible && activeTab === "overview" && (
            <>
              <details className="bankBills">
                <summary>
                  <span className="bankBillsTitle"><CreditCard size={18} aria-hidden />Faturas <span className="bankBillsCount">{data.bills.length}</span></span>
                  <ChevronDown size={17} className="bankBillsChevron" aria-hidden />
                </summary>
                <div className="financeTable bankBillsTable"><table>
                  <thead><tr><th>Cartão</th><th>Vencimento</th><th>Valor</th></tr></thead>
                  <tbody>{data.bills.map((bill) => (
                    <tr key={bill.id}>
                      <th scope="row"><span className="bankBillCard"><CreditCard size={16} aria-hidden />{bill.accountName}</span></th>
                      <td data-label="Vencimento">
                        {bill.dueDate ? <time dateTime={bill.dueDate.slice(0, 10)}>{bill.dueDate.slice(0, 10).split("-").reverse().join("/")}</time> : "Não informado"}
                      </td>
                      <td data-label="Valor" className={bill.amount !== null && bill.amount < -0.005 ? "bankBillAmount bankBillCredit" : "bankBillAmount"}>{currency(bill.amount, bill.currency)}</td>
                    </tr>
                  ))}</tbody>
                </table></div>
                {!data.bills.length && <p className="bankEmpty">Nenhuma fatura disponível nesta consulta.</p>}
              </details>
            </>
          )}
          {visible && onImportRequested && (
            <div className="bankPanelActions">
              <button className="bankRefreshButton" type="button" onClick={() => onImportRequested(data)}>
                Preencher controle com estes dados
              </button>
            </div>
          )}
        </>
      )}
      </div>
    </section>
  );
}
