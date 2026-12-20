"use client";

import { useEffect, useState } from "react";
import { fixedExpensesKey, fixedExpenseTotal, isFixedExpenses } from "@/lib/fixed-expenses";
import { readStorageJson } from "@/lib/storage";
import { personalTrajectory, type TrajectoryStatus } from "@/lib/personal-trajectory";

const labels: Record<TrajectoryStatus, string> = {
  good: "Bom · no caminho", improve: "Precisa melhorar", attention: "Merece atenção", unknown: "Dados insuficientes"
};

export default function PersonalTrajectory({ balance, bankBacked }: { balance: number; bankBacked: boolean }) {
  const [fixed, setFixed] = useState<number | null>(null);
  useEffect(() => {
    const read = () => {
      const stored = readStorageJson<unknown>(fixedExpensesKey, null);
      setFixed(isFixedExpenses(stored) && stored.some((row) => row.active && row.amount > 0) ? fixedExpenseTotal(stored) : null);
    };
    read();
    window.addEventListener("storage", read);
    window.addEventListener("fixed-expenses-updated", read);
    return () => { window.removeEventListener("storage", read); window.removeEventListener("fixed-expenses-updated", read); };
  }, []);
  const { reserve, coverage } = personalTrajectory(balance, 0, fixed ?? 0, 0, null);
  return <article className={`trajectoryAssessment trajectoryAssessment-${reserve}`} aria-labelledby="trajectory-base-title">
    <span className="trajectoryStatusBadge">{labels[reserve]}</span>
    <h4 id="trajectory-base-title">Base patrimonial</h4>
    <p>{coverage === null ? "Cadastre seus custos fixos para avaliar sua base patrimonial."
      : <>Seus investimentos líquidos equivalem a <strong>{coverage.toLocaleString("pt-BR", { maximumFractionDigits: 1 })} meses</strong> dos custos fixos cadastrados. {reserve === "good"
        ? "Você construiu uma boa base: a cobertura é de pelo menos seis meses, referência adotada neste painel."
        : reserve === "improve" ? "A cobertura está entre três e seis meses. Fortalecer essa base é o próximo passo."
        : "A cobertura está abaixo de três meses. Fortalecer essa base merece atenção."}</>}</p>
    <p>Essa comparação usa {bankBacked ? "a posição líquida informada pelo banco" : "o saldo manual de referência"} e os custos fixos ativos. Não confirma disponibilidade para resgate nem considera gastos variáveis ou dívidas.</p>
  </article>;
}
