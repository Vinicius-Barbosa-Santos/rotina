"use client";

import { useState } from "react";
import { todayKey } from "@/lib/date";
import { money, type FinanceMonth } from "@/lib/finance";
import type { BankSnapshot } from "@/lib/bank-types";
import { applyBankImport, prepareBankImport } from "@/lib/bank-import";

export default function BankImport({ snapshot, month, onApply, onCancel }: {
  snapshot: BankSnapshot;
  month: FinanceMonth;
  onApply: (month: FinanceMonth) => void;
  onCancel: () => void;
}) {
  const [entries, setEntries] = useState(() => prepareBankImport(snapshot));
  const currentMonth = snapshot.month === todayKey().slice(0, 7);
  const [includeInvestments, setIncludeInvestments] = useState(currentMonth && !snapshot.warnings.length);
  const [message, setMessage] = useState("");
  const selected = entries.filter((entry) => entry.selected);
  const total = (direction: "income" | "expenses") => selected.filter((entry) => entry.direction === direction)
    .reduce((sum, entry) => sum + Math.round(entry.amount * 100), 0) / 100;

  return (
    <section className="bankImport">
      <h2>Preencher controle de {snapshot.month}</h2>
      <p className="financeHint">Revise as categorias e os lançamentos. Transferências, aplicações e lançamentos do cartão começam desmarcados para revisão. Ao incluir compras do cartão, deixe o pagamento da fatura desmarcado.</p>
      <p className="financeHint">Os valores avulsos já digitados continuam somando aos lançamentos. Desmarque despesas que você já registrou manualmente. Os valores previstos continuam editáveis.</p>
      {snapshot.warnings.length > 0 && <p className="financeWarning">A consulta trouxe avisos. A prévia pode estar incompleta.</p>}
      <div className="financeCards">
        <div className="financeCard"><span>Receitas selecionadas</span><strong>{money.format(total("income"))}</strong></div>
        <div className="financeCard"><span>Despesas selecionadas</span><strong>{money.format(total("expenses"))}</strong></div>
      </div>
      <div className="financeTable bankDataTable"><table>
        <thead><tr><th>Importar</th><th>Data e descrição</th><th>Tipo</th><th>Categoria</th><th>Valor</th></tr></thead>
        <tbody>{entries.map((entry, index) => (
          <tr key={entry.sourceId}>
            <td><input type="checkbox" aria-label={"Importar " + entry.description} checked={entry.selected}
              onChange={(event) => { const selected = event.target.checked; setEntries((rows) => rows.map((row, i) => i === index ? { ...row, selected } : row)); }} /></td>
            <th scope="row">{entry.date}<br />{entry.description}{entry.review && <small className="financeHint"> · Revisar classificação</small>}</th>
            <td><select aria-label={"Tipo de " + entry.description} value={entry.direction} onChange={(event) => {
              const direction = event.target.value as "income" | "expenses";
              setEntries((rows) => rows.map((row, i) => i === index ? { ...row, direction } : row));
            }}><option value="income">Receita</option><option value="expenses">Despesa</option></select></td>
            <td><input aria-label={"Categoria de " + entry.description} value={entry.category} onChange={(event) => {
              const category = event.target.value;
              setEntries((rows) => rows.map((row, i) => i === index ? { ...row, category } : row));
            }} /></td>
            <td>{money.format(entry.amount)}</td>
          </tr>
        ))}</tbody>
      </table></div>
      {!entries.length && <p className="financeHint">Não há lançamentos confirmados em reais para este mês.</p>}
      {currentMonth && <label className="bankImportCheck"><input type="checkbox" checked={includeInvestments} onChange={(event) => setIncludeInvestments(event.target.checked)} />
        Atualizar os investimentos com os saldos atuais disponíveis</label>}
      <p className="financeHint">Os saldos importados entram como base das aplicações. Aportes, impostos e rendimentos mensais precisam de registro próprio. O saldo da conta não entra como receita.</p>
      <div className="financeActions">
        <button type="button" disabled={!selected.length && !includeInvestments} onClick={() => {
          try {
            onApply(applyBankImport(month, entries, snapshot, includeInvestments));
          } catch (error) { setMessage(error instanceof Error ? error.message : "Não foi possível importar."); }
        }}>Importar seleção</button>
        <button type="button" onClick={onCancel}>Cancelar</button>
      </div>
      {message && <p role="status" className="financeWarning">{message}</p>}
    </section>
  );
}
