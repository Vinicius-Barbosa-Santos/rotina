"use client";

import { Flag, Sprout, Target } from "lucide-react";
import { trajectoryAssessment } from "@/lib/trajectory-assessment";
import { money } from "@/lib/finance";
import { ageOnDate, balanceOnDate, projectDatedWealth } from "@/lib/wealth-projection";

type Props = {
  balance: number; contribution: number; monthlyIncome: number; annualNetRate: number;
  goalAge: number; goal: number; birthDate: string; today: string; startDate: string; visible: boolean; bankBacked: boolean;
};
export default function FinancialTrajectory({ balance, contribution, monthlyIncome, annualNetRate, goalAge, goal, birthDate, today, startDate, visible, bankBacked }: Props) {
  const age = ageOnDate(birthDate, today);
  const goalDate = `${Number(birthDate.slice(0, 4)) + goalAge}${birthDate.slice(4)}`;
  const projectedAtDeadline = balanceOnDate(balance, contribution, annualNetRate, today, startDate, goalDate);
  const assessment = trajectoryAssessment(projectedAtDeadline, goal);
  const gap = Math.max(0, goal - projectedAtDeadline);
  const milestones = [...new Set([10000, 25000, 50000, 100000, goal].filter((value) => value <= goal))].sort((a, b) => a - b);
  const next = milestones.find((value) => value > balance);
  const nextProjection = next ? projectDatedWealth(balance, contribution, next, annualNetRate, today, startDate) : null;
  const target = projectDatedWealth(balance, contribution, goal, annualNetRate, today, startDate);
  const dateLabel = (date: string) => date.split("-").reverse().join("/");
  return <section className="financialTrajectory" aria-labelledby="financial-trajectory-title">
    <header className="trajectoryHeading"><span className="trajectoryIcon"><Sprout size={22} aria-hidden /></span>
      <div><p className="eyebrow">SUA TRAJETÓRIA</p><h3 id="financial-trajectory-title">Uma base para continuar crescendo</h3></div></header>
    {!visible ? <p className="financeHint">Mostre os valores para visualizar sua análise e seus próximos marcos.</p> : <>
      <div className={`trajectoryAssessment trajectoryAssessment-${assessment.status}`} role="status">
        <span className="trajectoryStatusBadge">{assessment.label}</span>
        <h4>Seu ritmo para {money.format(goal)} aos {goalAge} anos</h4>
        <p>{goalDate <= today ? "O prazo escolhido já chegou. A avaliação compara seu saldo atual com a meta." : `No cenário atual, o patrimônio estimado em ${dateLabel(goalDate)} é ${money.format(projectedAtDeadline)}.`}</p>
        <p>{assessment.status === "good" ? "O cenário atual alcança a meta no prazo. Isso depende de manter os aportes e das hipóteses da simulação." : `A projeção cobre ${((assessment.ratio ?? 0) * 100).toLocaleString("pt-BR", { maximumFractionDigits: 1 })}% da meta; faltariam ${money.format(gap)} no prazo. Reveja o aporte, a meta ou a idade desejada, respeitando seu orçamento.`}</p>
        <details><summary>Critérios das cores</summary><ul>
          <li>Verde — projeção de pelo menos 100% da meta na idade escolhida.</li>
          <li>Amarelo — de 80% até menos de 100% da meta.</li>
          <li>Vermelho — menos de 80% da meta.</li>
        </ul><p>Faixas de acompanhamento escolhidas para este painel, não um padrão financeiro ou comparação com outras pessoas. Avaliam o plano para essa meta; não medem sua saúde financeira geral. Reserva, dívidas e renda não foram avaliadas.</p></details>
        {!bankBacked && <p>Base manual: confirme o saldo usado antes de interpretar esta avaliação.</p>}
        <p className="financeHint">Altere a idade em Personalizar plano. A referência inicial é 40 anos, conforme seu objetivo anterior.</p>
      </div>
      <p className="trajectoryIntro">Aos <strong>{age} anos</strong>, {balance > 0
        ? <>você já tem <strong>{money.format(balance)}</strong> de patrimônio investido líquido {bankBacked ? "informado pelo banco" : "na referência manual"}. Esse é o ponto de partida do seu plano.</>
        : <>seu plano começa com a construção do patrimônio. Um aporte que caiba no orçamento é o primeiro passo para criar essa base.</>}</p>
      <div className="trajectoryEvidence">
        <article><span>O que você já construiu</span><strong>{money.format(balance)}</strong><p>Saldo líquido atual usado no plano. É uma posição de hoje; ainda não mede sua evolução passada.</p></article>
        <article><span>Seu esforço em 12 aportes</span><strong>{money.format(contribution * 12)}</strong><p>{money.format(contribution)} de dinheiro novo por mês, a partir de {dateLabel(startDate)}. Esse valor depende de cumprir os aportes.</p></article>
        <article><span>Rendimento mensal estimado</span><strong>{money.format(monthlyIncome)}</strong><p>Juros líquidos simulados sobre a base atual, reinvestidos junto com seus aportes.</p></article>
      </div>
      <div className="trajectoryNext"><Flag size={19} aria-hidden /><div><h4>{next ? `Próximo marco: ${money.format(next)}` : "Você alcançou a meta configurada"}</h4>
        <p>{next ? <>Faltam <strong>{money.format(next - balance)}</strong>. {nextProjection?.targetDate
          ? `No cenário atual: ${dateLabel(nextProjection.targetDate)}, aos ${ageOnDate(birthDate, nextProjection.targetDate)} anos.`
          : "O cenário atual não alcança esse marco no horizonte simulado."}</> : "Você pode escolher uma nova meta em Personalizar plano."}</p></div></div>
      <div className="trajectoryMilestones" aria-label="Marcos do patrimônio">{milestones.map((value) => {
        const achieved = balance >= value;
        return <div key={value} className={achieved ? "trajectoryMilestone achieved" : "trajectoryMilestone"}>
          <div><strong>{money.format(value)}</strong><span>{achieved ? "Alcançado no saldo atual" : `${(Math.max(0, balance) / value * 100).toLocaleString("pt-BR", { maximumFractionDigits: 1 })}% do marco`}</span></div>
          <progress aria-label={`Progresso até ${money.format(value)}`} max={value} value={Math.min(value, Math.max(0, balance))} />
        </div>;
      })}</div>
      <div className="trajectoryOutlook"><Target size={18} aria-hidden /><p>{target.targetDate
        ? `Sua meta de ${money.format(goal)} está projetada para ${dateLabel(target.targetDate)}, aos ${ageOnDate(birthDate, target.targetDate)} anos. O prazo muda quando você altera o aporte, o saldo ou as taxas.`
        : "Sua meta ainda não é alcançada no cenário atual. Rever o valor da meta, o prazo e a capacidade de aporte ajuda a construir um plano possível."}</p></div>
      <details className="trajectoryReading"><summary>Como interpretar sua trajetória</summary>
        <p>Estes são marcos pessoais de acompanhamento, sem comparação com médias de patrimônio por idade. Ter esse saldo não permite concluir se a reserva é suficiente: isso também depende dos gastos essenciais, das dívidas e da estabilidade da renda.</p>
        <p>{contribution > 0 ? "Seu plano prevê aportes regulares. Cumpri-los, acompanhar os gastos e ampliar sua renda são ações que ajudam a avançar." : "Seu aporte está em zero. Você pode ajustar o plano quando houver espaço no orçamento."} Não use o limite do cartão como patrimônio.</p>
        <p>Datas e rendimentos são simulações líquidas simplificadas com o IR escolhido. Não incluem IOF, taxas ou inflação e não garantem a manutenção dos juros atuais.</p>
        <p>Na carreira, use a Rota Profissional 2026–2027 para registrar entregas e evidências. Conhecimento aplicado e resultados demonstráveis ajudam a fundamentar novas oportunidades.</p>
      </details>
      <p className="trajectoryEncouragement">{balance > 0 ? "Você já construiu uma base. Use o próximo marco para acompanhar o progresso, sem transformar a idade em uma cobrança." : "Cada aporte possível conta. Comece com um valor sustentável e acompanhe os próximos passos."}</p>
    </>}
  </section>;
}
