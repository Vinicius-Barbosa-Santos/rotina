"use client";

import { CalendarDays } from "lucide-react";

const months = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];

export default function FinancialMonthPicker({ value, onChange, disabled = false }: {
  value: string; onChange: (month: string) => void; disabled?: boolean;
}) {
  return (
    <div className="bankMonthPicker">
      <CalendarDays size={17} aria-hidden />
      <label><span>Mês de referência</span>
        <select value={value.slice(5)} disabled={disabled} onChange={(event) => onChange(value.slice(0, 4) + "-" + event.target.value)}>
          {months.map((month, index) => <option key={month} value={String(index + 1).padStart(2, "0")}>{month}</option>)}
        </select>
      </label>
      <label><span>Ano</span>
        <select value={value.slice(0, 4)} disabled={disabled} onChange={(event) => onChange(event.target.value + value.slice(4))}>
          {Array.from({ length: 61 }, (_, index) => Number(value.slice(0, 4)) - 30 + index)
            .map((year) => <option key={year} value={year}>{year}</option>)}
        </select>
      </label>
    </div>
  );
}
