"use client";

import { useEffect, useState } from "react";
import EditableAmount from "./EditableAmount";
import { fixedExpensesKey, fixedExpenseTotal, isFixedExpenses } from "@/lib/fixed-expenses";
import { readStorageJson } from "@/lib/storage";
import { money } from "@/lib/finance";
import { personalTrajectory, type TrajectoryStatus } from "@/lib/personal-trajectory";
import { ageOnDate, balanceOnDate } from "@/lib/wealth-projection";

const settingsKey = "rotina_trajectory_context_v1";
type Context = { income: number; variables: number; includeVariables: boolean };
const defaults: Context = { income: 6500, variables: 0, includeVariables: false };
const labels: Record<TrajectoryStatus, string> = { good: "Bom · no caminho", improve: "Precisa melhorar", attention: "Merece atenção", unknown: "Dados insuficientes" };

export default function PersonalTrajectory({ balance, contribution, annualNetRate, today, birthDate, startDate, bankBacked }: {
  balance: number; contribution: number; annualNetRate: number; today: string; birthDate: string; startDate: string; bankBacked: boolean;
}) {
  const [fixed, setFixed] = useState<number | null>(null);
  const [context, setContext] = useState<Context>(defaults);
  const [error, setError] = useState("");
  useEffect(() => {
    const read = () => {
      const stored = readStorageJson<unknown>(fixedExpensesKey, null);
      setFixed(isFixedExpenses(stored) && stored.some((row) => row.active && row.amount > 0) ? fixedExpenseTotal(stored) : null);
    };
    read();
    const stored = readStorageJson<Context | null>(settingsKey, null);
    if (stored && Number.isFinite(stored.income) && stored.income >= 0 && Number.isFinite(stored.variables) && stored.variables >= 0 && typeof stored.includeVariables === "boolean") setContext(stored);
    window.addEventListener("storage", read);
    window.addEventListener("fixed-expenses-updated", read);
    return () => { window.removeEventListener("storage", read); window.removeEventListener("fixed-expenses-updated", read); };
  }, []);
  function save(next: Context) {
    setContext(next);
    try { localStorage.setItem(settingsKey, JSON.stringify(next)); setError(""); }
    catch { setError("Não foi possível salvar os ajustes neste navegador."); }
  }
  const analysis = personalTrajectory(balance, context.income, fixed ?? 0, contribution, context.includeVariables ? context.variables : null);
  const age = ageOnDate(birthDate, today);
  const nextAge = age < 30 ? 30 : age + 1;
  const birthdayYear = Number(birthDate.slice(0, 4)) + nextAge;
  const month = Number(birthDate.slice(5, 7));
  const day = Math.min(Number(birthDate.slice(8)), new Date(Date.UTC(birthdayYear, month, 0)).getUTCDate());
  const birthday = `${birthdayYear}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  const projected = balanceOnDate(balance, contribution, annualNetRate, today, startDate, birthday);
  const noInterest = balanceOnDate(balance, contribution, 0, today, startDate, birthday);
  return <div className="personalTrajectory">
    <div className={`trajectoryAssessment trajectoryAssessment-${analysis.overall}`} role="status">
      <span className="trajectoryStatusBadge">{labels[analysis.overall]}</span>
      <h4>Seu patrimônio em relação ao seu próprio orçamento</h4>
      <p>{analysis.overall === "good" ? "Você tem uma base que cobre pelo menos seis meses dos custos considerados, e o aporte cabe no orçamento com pelo menos 10% da renda de folga. Esse cenário está no caminho proposto."
        : analysis.overall === "attention" ? "Há um ponto concreto para ajustar: a cobertura está abaixo de três meses ou o aporte e os custos superam a renda de referência. Veja os motivos abaixo."
        : analysis.overall === "unknown" ? "Faltam custos fixos ou renda válidos para concluir a avaliação. Os dados ausentes não são tratados como custo zero."
        : "Você está construindo sua base. O amarelo indica cobertura entre três e seis meses, folga pequena, aporte zerado ou custos variáveis ainda não considerados. Veja qual motivo se aplica a você abaixo."}</p>
      <p>Despesas excepcionais e resgates de dezembro não entram nesta avaliação. O saldo atual já reflete as retiradas; nenhum valor retirado é somado de volta. Os rendimentos reinvestidos não são tratados como renda para pagar contas.</p>
    </div>
    <div className="trajectoryPersonalGrid">
      <article className={`trajectoryAssessment trajectoryAssessment-${analysis.reserve}`}>
        <span className="trajectoryStatusBadge">{labels[analysis.reserve]}</span><h4>Base patrimonial</h4>
        <p><strong>{money.format(balance)}</strong> de investimentos líquidos {bankBacked ? "informados pelo banco" : "na referência manual"}.</p>
        <p>{analysis.coverage === null ? "Cadastre seus custos fixos para calcular a cobertura." : `Equivalem a ${analysis.coverage.toLocaleString("pt-BR", { maximumFractionDigits: 1 })} meses de ${context.includeVariables ? "custos fixos e variáveis considerados" : "custos fixos cadastrados"}. ${analysis.reserve === "good" ? "Essa cobertura é a razão do verde." : analysis.reserve === "improve" ? "A cobertura está entre três e seis meses: vale fortalecer a base." : "A cobertura está abaixo de três meses: a base merece atenção."}`}</p>
        <p>Equivalência patrimonial, não confirmação de reserva disponível. Liquidez, dívidas e despesas ausentes não foram verificadas.</p>
      </article>
      <article className={`trajectoryAssessment trajectoryAssessment-${analysis.budget}`}>
        <span className="trajectoryStatusBadge">{labels[analysis.budget]}</span><h4>Seu aporte cabe na rotina?</h4>
        <p>Receita de referência: <strong>{money.format(context.income)}/mês</strong><br />Custos fixos cadastrados: <strong>{fixed === null ? "Não disponíveis" : money.format(fixed)}</strong><br />Aporte planejado: <strong>{money.format(contribution)}/mês</strong></p>
        {context.includeVariables && <p>Variáveis adicionais: {money.format(context.variables)}/mês.</p>}
        {fixed !== null && <p><strong>{money.format(analysis.margin ?? 0)}</strong> {context.includeVariables ? "de folga estimada após os custos e o aporte." : "restantes para variáveis e imprevistos após os fixos e o aporte."}</p>}
        <p>{analysis.budget === "unknown" ? "Faltam renda ou custos fixos para avaliar."
          : (analysis.margin ?? 0) < 0 ? "Vermelho: os custos considerados e o aporte excedem a receita. Ajuste o plano para não depender de retiradas."
          : !context.includeVariables ? "Amarelo: o aporte cabe após os custos fixos, mas ainda falta considerar os gastos variáveis adicionais para confirmar a folga."
          : contribution === 0 ? "Amarelo: o aporte está zerado; a construção do patrimônio depende apenas do rendimento simulado."
          : analysis.budget === "improve" ? "Amarelo: sobra menos de 10% da receita após custos e aporte. A margem para imprevistos está pequena."
          : "Verde: o aporte cabe após os custos considerados e ainda sobra pelo menos 10% da receita."}</p>
      </article>
    </div>
    <div className="trajectoryEvidence">
      <article><span>O que você tem aos {age} anos</span><strong>{money.format(balance)}</strong><p>Patrimônio investido líquido atual. Não exige ter sido milionário em uma idade predeterminada.</p></article>
      <article><span>Referência pessoal aos {nextAge} · {birthday.split("-").reverse().join("/")}</span><strong>{money.format(projected)}</strong><p>Projeção com seu aporte e rendimento líquido simulado. Sem retiradas e mantendo as hipóteses atuais.</p></article>
      <article><span>Na mesma data, sem novos rendimentos</span><strong>{money.format(noInterest)}</strong><p>Saldo de hoje mais os aportes planejados até a data. Não é garantia: depende de cumprir os aportes e não retirar.</p></article>
    </div>
    <p className="financeHint">Não existe um valor obrigatório aos {nextAge} anos. A referência acima parte do que você já tem e do que planeja aportar; não comprova que você cumpriu o plano. Os custos mostram se o aporte tem espaço no orçamento.</p>
    <details className="trajectoryReading"><summary>Base da análise e critérios das cores</summary>
      <p>Receita inicial de R$ 6.500/mês baseada no valor PJ que você informou, antes dos custos cadastrados, incluindo Contabilizei. Não é renda líquida confirmada pelo banco. Evite descontar impostos ou contabilidade duas vezes se alterar para uma renda já líquida.</p>
      <label>Receita mensal de referência (R$)<EditableAmount value={context.income} onChange={(income) => save({ ...context, income })} /></label>
      <label><input type="checkbox" checked={context.includeVariables} onChange={(event) => save({ ...context, includeVariables: event.target.checked })} />Considerar estimativa de variáveis adicionais</label>
      {context.includeVariables && <label>Variáveis mensais fora dos custos fixos (R$)<EditableAmount value={context.variables} onChange={(variables) => save({ ...context, variables })} /></label>}
      <p>Não repita alimentação, assinaturas ou outras contas já cadastradas nos fixos. Os custos fixos são lidos automaticamente do cadastro neste navegador e atualizados quando ele muda.</p>
      <p>Base patrimonial: verde a partir de seis meses de custos; amarelo entre três e menos de seis; vermelho abaixo de três. Orçamento: vermelho se faltar dinheiro; amarelo se faltar estimativa de variáveis, não houver aporte ou a folga for menor que 10% da receita; verde com aporte positivo, variáveis consideradas e folga de pelo menos 10%.</p>
      <p>São critérios de acompanhamento deste painel, não padrões universais por idade. A síntese usa o ponto mais fraco; dados insuficientes ficam cinza, salvo déficit ou cobertura baixa já identificados. Não avalia toda a saúde financeira nem compara você com outras pessoas.</p>
      <p>A idade e os valores projetados usam as hipóteses líquidas do plano. Taxas futuras, tributação real e inflação podem alterar o resultado. Atingir o milhão em outra idade não muda a cor desta avaliação.</p>
      {error && <p role="status">{error}</p>}
    </details>
  </div>;
}
