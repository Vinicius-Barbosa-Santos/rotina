"use client";

import PersonalTrajectory from "./PersonalTrajectory";

type Props = { balance: number; visible: boolean; bankBacked: boolean };
export default function FinancialTrajectory({ balance, visible, bankBacked }: Props) {
  return <section aria-label="Sua trajetória patrimonial">
    {visible ? <PersonalTrajectory balance={balance} bankBacked={bankBacked} />
      : <p className="financeHint">A análise patrimonial está oculta pela configuração de privacidade.</p>}
  </section>;
}
