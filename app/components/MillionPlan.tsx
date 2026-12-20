"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { fallbackCdi, netReturnRates, projectDatedWealth, validPlanDate, ageOnDate, benchmarkRate, benchmarkDate, benchmarkSource } from "@/lib/wealth-projection";
import { isSelicQuote, type SelicQuote } from "@/lib/selic";
import { investmentReference } from "@/lib/investment-reference";
import { money } from "@/lib/finance";
import { investmentTotals } from "@/lib/bank-values";
import { portfolioReturn } from "@/lib/portfolio-return";
import type { BankInvestment } from "@/lib/bank-types";
import type { BankSnapshot } from "@/lib/bank-types";
import BankPanel from "./BankPanel";
import InvestmentBoxes from "./InvestmentBoxes";
import EditableAmount from "./EditableAmount";
import FinancialTrajectory from "./FinancialTrajectory";
import { readStorageJson } from "@/lib/storage";

type Plan = { targetAge: number; birthDate: string; startDate: string; monthlyContribution: number; targetBalance: number; balance: number };
const storageKey = "rotina_million_plan_v3";
const visibilityKey = "rotina_finance_visible";
const defaults: Plan = { targetAge: 40, birthDate: "1997-10-21", startDate: "2027-01-01", monthlyContribution: 750, targetBalance: 1000000, balance: 38500 };
function isPlan(value: unknown): value is Plan {
  if (!value || typeof value !== "object") return false;
  const plan = value as Plan;
  return (plan.targetAge === undefined || (Number.isInteger(plan.targetAge) && plan.targetAge >= 18 && plan.targetAge <= 100))
    && (plan.birthDate === undefined || validPlanDate(plan.birthDate))
    && (plan.startDate === undefined || validPlanDate(plan.startDate))
    && Number.isFinite(plan.monthlyContribution) && plan.monthlyContribution >= 0 && plan.monthlyContribution <= 1e9
    && Number.isFinite(plan.targetBalance) && plan.targetBalance > 0 && plan.targetBalance <= 1e12
    && Number.isFinite(plan.balance) && plan.balance >= 0 && plan.balance <= 1e12;
}

export default function MillionPlan() {
  const router = useRouter();
  const [plan, setPlan] = useState<Plan>(defaults);
  const [taxRate, setTaxRate] = useState(22.5);
  const [visible, setVisible] = useState(false);
  const [ready, setReady] = useState(false);
  const [bankBalance, setBankBalance] = useState<{ amount: number; date: string; basis: string } | null>(null);
  const [selic, setSelic] = useState<SelicQuote | null>(null);
  const [selicState, setSelicState] = useState<"loading" | "updated" | "fallback">("loading");
  const [investments, setInvestments] = useState<BankInvestment[]>([]);
  const [cdi, setCdi] = useState<SelicQuote>(fallbackCdi);
  const [ratesLoading, setRatesLoading] = useState(false);
  const [rateFeedback, setRateFeedback] = useState("");
  const [rateRefresh, setRateRefresh] = useState(0);
  const [cdiStale, setCdiStale] = useState(true);
  const marketRate = selic?.rate ?? benchmarkRate;
  const portfolio = portfolioReturn(investments, marketRate, cdi?.rate ?? null);
  const rate = portfolio.annualRate ?? marketRate;
  const rateDate = selic ? selic.date.split("-").reverse().join("/") : benchmarkDate;
  const [message, setMessage] = useState("");

  useEffect(() => {
    const stored = readStorageJson<unknown>(storageKey, null);
    if (isPlan(stored)) setPlan({ ...defaults, ...stored });
    setVisible(readStorageJson<boolean>(visibilityKey, false) === true);
    const storedTax = readStorageJson<number>("rotina_income_ir_v1", 22.5);
    if ([22.5, 20, 17.5, 15].includes(storedTax)) setTaxRate(storedTax);
    if (!isPlan(stored)) {
      const previous = readStorageJson<{ balance?: number; targetBalance?: number }>("rotina_million_plan_v2",
        readStorageJson<{ balance?: number }>("rotina_million_plan_v1", {}));
      if (Number.isFinite(previous.balance) && previous.balance! >= 0) setPlan({ ...defaults, balance: previous.balance!, targetBalance: Number.isFinite(previous.targetBalance) && previous.targetBalance! > 0 ? previous.targetBalance! : defaults.targetBalance });
    }
    setReady(true);
  }, []);

  useEffect(() => {
    const stored = readStorageJson<unknown>("rotina_selic_v1", null);
    if (isSelicQuote(stored)) setSelic(stored);
    const storedCdi = readStorageJson<unknown>("rotina_cdi_v1", null);
    if (isSelicQuote(storedCdi) && storedCdi.date >= fallbackCdi.date) setCdi(storedCdi);
    const controller = new AbortController();
    let busy = false;
    let force = rateRefresh > 0;
    async function refresh() {
      if (busy || document.visibilityState === "hidden") return;
      busy = true;
      setRatesLoading(true);
      setRateFeedback("");
      try {
        const response = await fetch("/api/finance/selic" + (force ? "?refresh=1" : ""), { cache: "no-store", signal: controller.signal });
        if (!response.ok) throw new Error("Selic unavailable");
        const result = await response.json();
        if (controller.signal.aborted) return;
        if (isSelicQuote(result.quote)) {
          setSelic((previous) => previous && previous.date > result.quote.date ? previous : result.quote);
          setSelicState(result.stale ? "fallback" : "updated");
          try { localStorage.setItem("rotina_selic_v1", JSON.stringify(result.quote)); } catch { /* Optional cache. */ }
        } else setSelicState("fallback");
        if (result.cdi && isSelicQuote(result.cdi.quote)) {
          setCdi((previous) => previous.date > result.cdi.quote.date ? previous : result.cdi.quote);
          setCdiStale(Boolean(result.cdi.stale));
          setRateFeedback(result.cdi.stale ? "O Banco Central não respondeu. Mantida a última taxa disponível." : `Consulta concluída às ${new Date(result.cdi.quote.checkedAt).toLocaleTimeString("pt-BR")}. Se o Banco Central não publicou uma nova taxa, o valor permanece igual.`);
          try { localStorage.setItem("rotina_cdi_v1", JSON.stringify(result.cdi.quote)); } catch { /* Optional cache. */ }
        } else { setCdiStale(true); setRateFeedback("Não foi possível atualizar o CDI. Mantida a última referência disponível."); }
      } catch {
        if (!controller.signal.aborted) { setSelicState("fallback"); setCdiStale(true); setRateFeedback("Falha ao consultar as taxas. Tente novamente; a última referência foi mantida."); }
      } finally { busy = false; force = false; if (!controller.signal.aborted) setRatesLoading(false); }
    }
    void refresh();
    const interval = window.setInterval(() => void refresh(), 60 * 60 * 1000);
    const onVisible = () => { if (document.visibilityState === "visible") void refresh(); };
    document.addEventListener("visibilitychange", onVisible);
    return () => { controller.abort(); window.clearInterval(interval); document.removeEventListener("visibilitychange", onVisible); };
  }, [rateRefresh]);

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
      setInvestments([]);
      setBankBalance(null);
      return;
    }
    const totals = investmentTotals(snapshot.investments);
    if (totals.net === null || totals.net < 0) {
      setInvestments([]);
      setBankBalance(null);
      return;
    }
    setInvestments(snapshot.investments);
    setBankBalance({ amount: totals.net, date: snapshot.updatedAt ?? snapshot.fetchedAt, basis: "líquido" });
  }, []);

  const currentBalance = bankBalance?.amount ?? plan.balance;
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "America/Sao_Paulo" });
  const currentAge = ageOnDate(plan.birthDate, today);
  const remainingGoal = Math.max(0, plan.targetBalance - currentBalance);
  const monthlyContribution = plan.monthlyContribution;
  const netRates = netReturnRates(rate, taxRate);
  const estimatedMonthlyReturn = currentBalance * netRates.monthly;
  const estimatedMonthlyGrowth = monthlyContribution + estimatedMonthlyReturn;
  const projection = projectDatedWealth(currentBalance, monthlyContribution, plan.targetBalance, netRates.annual, today, plan.startDate);
  const targetDate = projection.targetDate;
  const displayedRows = projection.points.filter((_, index, all) => index === 0 || index % 12 === 0 || index === all.length - 1)
    .map((point) => ({ ...point, age: ageOnDate(plan.birthDate, point.date), monthlyIncome: point.balance * netRates.monthly }));
  const dateLabel = (date: string) => date.split("-").reverse().join("/");
  const showMoney = (value: number) => visible ? money.format(value) : "••••••";

  function updateTax(next: number) {
    setTaxRate(next);
    try { localStorage.setItem("rotina_income_ir_v1", JSON.stringify(next)); }
    catch { setMessage("Não foi possível salvar a alíquota neste navegador."); }
  }

  if (!ready) return null;

  return (
    <section className="financePanel millionPlan" aria-labelledby="million-plan-title">
      <div className="financeHeading">
        <div><p className="eyebrow">patrimônio e metas</p><h2 id="million-plan-title">Plano patrimonial líquido</h2></div>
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
      <div className="millionSelic" role="status">
        <div><span>Selic de referência</span><strong>{marketRate.toLocaleString("pt-BR", { maximumFractionDigits: 2 })}% ao ano</strong></div>
        <div><span>Data de referência</span><b>{rateDate}</b></div>
        <p>{selicState === "loading" ? "Consultando Banco Central…" : selicState === "updated" ? "Consulta automática ativa" : "Atualização indisponível · última referência disponível"}</p>
        <a href={benchmarkSource} target="_blank" rel="noreferrer">Banco Central ↗</a>
        <small>{portfolio.annualRate !== null ? `A projeção usa a taxa estimada da carteira de ${rate.toLocaleString("pt-BR", { maximumFractionDigits: 2 })}% ao ano. A Selic participa das aplicações atreladas a ela; aplicações em CDI usam o CDI.` : "A projeção usa esta Selic como referência enquanto as taxas da carteira estiverem incompletas."}</small>
      </div>
      <div className="financeCards">
        <div className="financeCard"><span>{bankBalance ? `Investimentos · ${bankBalance.basis}` : "Patrimônio manual"}</span><strong>{showMoney(currentBalance)}</strong></div>
        <div className="financeCard"><span>Seu aporte mensal</span><strong>{showMoney(monthlyContribution)}</strong></div>
        <div className="financeCard"><span>Meta patrimonial</span><strong>{showMoney(plan.targetBalance)}</strong></div>
      </div>
      {bankBalance && <p className="financeHint">{investmentReference(investments)}. Atualização da conexão: {new Date(bankBalance.date).toLocaleString("pt-BR")}.</p>}
      <div className="planMonthlyComposition" aria-label="Composição do crescimento mensal estimado">
        <div><span>Seu aporte mensal</span><strong>{showMoney(monthlyContribution)}</strong><small>Dinheiro novo, a partir de {dateLabel(plan.startDate)}</small></div>
        <span className="planCompositionSymbol" aria-hidden>+</span>
        <div><span>Rendimento líquido mensal estimado</span><strong>{showMoney(estimatedMonthlyReturn)}</strong><small>Calculado sobre o patrimônio atual</small></div>
        <span className="planCompositionSymbol" aria-hidden>=</span>
        <div className="planCompositionTotal"><span>Crescimento mensal estimado</span><strong>{showMoney(estimatedMonthlyGrowth)}</strong><small>Aporte + rendimentos reinvestidos</small></div>
        <p>A projeção abaixo já reinveste os rendimentos e soma seu aporte nas datas planejadas. O total acima é uma referência mensal com o saldo e a taxa atuais, válida após o início dos aportes; varia com o patrimônio e não é um aporte adicional. Valores líquidos simulados com IR hipotético de {taxRate.toLocaleString("pt-BR")}%, sem IOF, taxas ou inflação.</p>
      </div>
      <InvestmentBoxes taxRate={taxRate} onTaxRateChange={updateTax} investments={investments} visible={visible} selic={marketRate} cdiDaily={cdi.rate} cdiDate={cdi.date} cdiFallback={cdiStale} refreshing={ratesLoading} feedback={rateFeedback} onRefresh={() => setRateRefresh((value) => value + 1)} />
      {visible && <div className="millionOverallProgress">
        <div><span>Progresso até sua meta</span><strong>{Math.min(100, currentBalance / plan.targetBalance * 100).toLocaleString("pt-BR", { maximumFractionDigits: 2 })}%</strong></div>
        <progress aria-label="Progresso real até sua meta" max={plan.targetBalance} value={Math.min(plan.targetBalance, currentBalance)} />
        <small>Faltam {money.format(Math.max(0, plan.targetBalance - currentBalance))}</small>
      </div>}
      {visible && <p className="financeHint">
        Você tem {currentAge} anos. {remainingGoal === 0 ? "Sua meta já foi alcançada." : targetDate
          ? `Com aportes de ${money.format(monthlyContribution)} a partir de ${dateLabel(plan.startDate)}, a meta de ${money.format(plan.targetBalance)} é projetada para ${dateLabel(targetDate)}, aos ${ageOnDate(plan.birthDate, targetDate)} anos.`
          : "A meta não foi alcançada nos 120 anos simulados. Experimente aumentar o aporte."}
        {" "}Juros compostos proporcionais aos dias corridos (base 365,25), rendimentos reinvestidos e aportes nas datas planejadas. Projeção líquida estimada: saldo líquido informado pelo banco e desconto simplificado de IR de {taxRate.toLocaleString("pt-BR")}% sobre os juros mensais reinvestidos. Não desconta IOF, taxas ou inflação e não reproduz a tributação de cada aplicação no resgate.
      </p>}
      {!bankBalance && <p className="financeHint">Saldo líquido bancário indisponível. A projeção usa o patrimônio manual de referência de {showMoney(plan.balance)}; confirme o valor líquido em Personalizar plano.</p>}
      <p className="financeHint">Seu patrimônio atual continua rendendo antes do primeiro aporte. A data de início é a data do primeiro aporte planejado; os seguintes ocorrem no mesmo dia de cada mês. Datas passadas não recriam aportes já feitos. O patrimônio é atualizado pela consulta bancária. O prazo é recalculado quando você altera o aporte, a meta ou o patrimônio muda.</p>
      {visible && <div className="financePanel">
        <h3>Sua estratégia de aportes</h3>
        <p>Separe {showMoney(monthlyContribution)} por mês para investir e acompanhe a evolução do patrimônio. Aumentar o aporte quando houver espaço no orçamento reduz o prazo.</p>
        <p className="financeHint">{portfolio.annualRate !== null
          ? `Taxa bruta estimada da carteira: ${rate.toLocaleString("pt-BR", { maximumFractionDigits: 2 })}% ao ano, ponderada pelo valor de cada posição e pelas taxas contratuais informadas pelo banco. A simulação mantém a composição atual também nos novos aportes, sem considerar vencimentos ou limites promocionais.`
          : `Usando Selic de ${marketRate.toLocaleString("pt-BR")}% ao ano como referência. As taxas informadas cobrem ${(portfolio.coverage * 100).toLocaleString("pt-BR", { maximumFractionDigits: 1 })}% do patrimônio; não há dados completos para estimar a taxa da carteira.`}
          {" "}Selic com referência em {rateDate}. Taxas e composição constantes são hipóteses, não uma garantia de retorno.</p>
        <p className="financeHint" role="status">{selicState === "loading" ? "Consultando a Selic no Banco Central; usando a última referência disponível." : selicState === "fallback" ? "Não foi possível atualizar a Selic. Usando a última referência disponível, sem interromper a projeção." : "Selic consultada automaticamente no Banco Central. Nova consulta a cada hora enquanto a página estiver visível e ao retornar à página."}
          {selic && ` Última consulta bem-sucedida: ${new Date(selic.checkedAt).toLocaleString("pt-BR")}.`}</p>
        {cdi && <p className="financeHint">CDI diário do Banco Central, série 12: {cdi.rate.toLocaleString("pt-BR", { maximumFractionDigits: 6 })}% ao dia · referência {cdi.date.split("-").reverse().join("/")}.{cdiStale ? " Usando última referência disponível; atualização indisponível." : " Atualizado automaticamente."}</p>}
        {portfolio.details.length > 0 && <details><summary>Taxas dos investimentos recebidas do banco</summary><ul>{portfolio.details.map((item) => <li key={item.id}>{item.name} · {item.label}</li>)}</ul></details>}
        <a href={benchmarkSource} target="_blank" rel="noreferrer">Fonte da taxa · Banco Central</a>
        <h4>Comparação de cenários</h4>
        <p className="financeHint">As taxas de 8% e 10% são hipóteses para comparar prazos. As taxas abaixo são brutas; os prazos são recalculados após aplicar o IR hipotético selecionado. Sem IOF, taxas ou inflação e sem garantia de retorno.</p>
        <ul>{Array.from(new Set([8, 10, rate])).map((rate) => {
          const result = projectDatedWealth(currentBalance, monthlyContribution, plan.targetBalance, netReturnRates(rate, taxRate).annual, today, plan.startDate);
          return <li key={rate}>{rate.toLocaleString("pt-BR")}% ao ano · {result.targetDate === null ? "Meta fora do horizonte simulado" : `${dateLabel(result.targetDate)} · ${ageOnDate(plan.birthDate, result.targetDate)} anos`}</li>;
        })}</ul>
      </div>}
      <FinancialTrajectory balance={currentBalance} contribution={monthlyContribution} monthlyIncome={estimatedMonthlyReturn}
        annualNetRate={netRates.annual} goalAge={plan.targetAge} goal={plan.targetBalance} birthDate={plan.birthDate} today={today}
        startDate={plan.startDate} visible={visible} bankBacked={Boolean(bankBalance)} />
      {visible && <section className="netProjectionSection" aria-labelledby="net-projection-title">
        <h3 id="net-projection-title">Projeção patrimonial líquida</h3>
        <p className="financeHint">Aporte de {money.format(monthlyContribution)} por mês e reinvestimento dos rendimentos líquidos estimados. IR hipotético: {taxRate.toLocaleString("pt-BR")}%.</p>
        <div className="financeTable millionProjection netProjectionTable"><table>
          <thead><tr><th>Idade</th><th>Patrimônio líquido aproximado</th><th>Rendimento líquido mensal estimado</th></tr></thead>
          <tbody>{displayedRows.map((row, index) => <tr className={index === 0 ? "millionCurrent" : ""} key={row.date}>
            <th scope="row"><span className="millionAge">{row.age}</span> anos <small>· {dateLabel(row.date)}</small></th>
            <td><strong className="millionTarget">{money.format(row.balance)}</strong></td>
            <td><strong className="netProjectionIncome">{money.format(row.monthlyIncome)}</strong><small> / mês</small></td>
          </tr>)}</tbody>
        </table></div>
        <p className="financeHint">O rendimento de cada linha considera o patrimônio projetado naquela data, não inclui o aporte e permanece reinvestido na simulação. Os valores dependem das taxas futuras e da tributação real.</p>
      </section>}
      {visible && <details className="millionSettings">
        <summary>Personalizar plano</summary>
        <div className="financeFields">
          <label>Data de nascimento<input type="date" max={today} value={plan.birthDate} onChange={(event) => {
            const birthDate = event.currentTarget.value;
            if (validPlanDate(birthDate) && birthDate <= today) save({ ...plan, birthDate });
          }} /></label>
          <label>Data do primeiro aporte<input type="date" min={plan.birthDate} value={plan.startDate} onChange={(event) => {
            const startDate = event.currentTarget.value;
            if (validPlanDate(startDate) && startDate >= plan.birthDate) save({ ...plan, startDate });
          }} /></label>
          <label>IR hipotético sobre rendimentos<select value={taxRate} onChange={(event) => updateTax(Number(event.target.value))}>
            {[22.5, 20, 17.5, 15].map((value) => <option key={value} value={value}>{value.toLocaleString("pt-BR")}%</option>)}
          </select></label>
          {!bankBalance && <label>Patrimônio líquido manual (R$)<EditableAmount value={plan.balance} onChange={(balance) => save({ ...plan, balance })} /></label>}
          <label>Idade desejada para a meta<input type="number" min={18} max={100} step={1} value={plan.targetAge} onChange={(event) => {
            if (event.currentTarget.value !== "" && event.currentTarget.validity.valid) save({ ...plan, targetAge: event.currentTarget.valueAsNumber });
          }} /></label>
          <label>Quero ter líquido (R$)<EditableAmount min={0.01} max={1e12} value={plan.targetBalance}
            onChange={(targetBalance) => save({ ...plan, targetBalance })} /></label>
          <label>Quanto posso investir por mês (R$)<EditableAmount max={1e9} value={plan.monthlyContribution}
            onChange={(monthlyContribution) => save({ ...plan, monthlyContribution })} /></label>
        </div>
      </details>}
      <BankPanel visible={visible} onSnapshot={updateBankBalance}
        onImportRequested={(snapshot) => router.push("/controle-financeiro?importar=" + encodeURIComponent(snapshot.month))} />
      <Link className="millionFinanceLink" href="/controle-financeiro">Abrir controle financeiro <span aria-hidden>→</span></Link>
      {message && <p role="status">{message}</p>}
    </section>
  );
}
