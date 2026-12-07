"use client";

import { useState } from "react";
import { todayKey } from "@/lib/date";
import { money, type FinanceMonth, type MovementKind } from "@/lib/finance";
import type { BankSnapshot } from "@/lib/bank-types";
import { applyBankImport, prepareBankImport, movementLabels } from "@/lib/bank-import";

export default function BankImport({ snapshot, month, onApply, onCancel }: {
  snapshot: BankSnapshot;
  month: FinanceMonth;
  onApply: (month: FinanceMonth) => void;
  onCancel: () => void;
}) {
  const [entries, setEntries] = useState(() => {
    const previous = new Map((month.bankMovements ?? []).map((row) => [row.sourceId, row]));
    const ignored = new Set(month.ignoredBankIds ?? []);
    return prepareBankImport(snapshot).map((entry) => ({
      ...entry, selected: !ignored.has(entry.sourceId),
      direction: previous.get(entry.sourceId)?.kind ?? entry.direction,
      category: previous.get(entry.sourceId)?.category ?? entry.category
    }));
  });
  const currentMonth = snapshot.month === todayKey().slice(0, 7);
  const [includeInvestments, setIncludeInvestments] = useState(currentMonth && !snapshot.warnings.length);
  const [autoSync, setAutoSync] = useState(month.syncBankData ?? true);
  const [message, setMessage] = useState("");
  const selected = entries.filter((entry) => entry.selected);
  const total = (direction: MovementKind) => selected.filter((entry) => entry.direction === direction)
    .reduce((sum, entry) => sum + Math.round(entry.amount * 100), 0) / 100;

  return (
    <section className="bankImport">
      <h2>Preencher controle de {snapshot.month}</h2>
      <p className="financeHint">Revise as categorias e os lançamentos. Aportes, resgates, transferências e pagamentos de fatura têm classificações próprias. Revise os itens “A revisar” para que receitas e despesas reflitam sua realidade.</p>
      <p className="financeHint">Os valores avulsos já digitados continuam somando aos lançamentos. Desmarque despesas que você já registrou manualmente. Os valores previstos continuam editáveis.</p>
      {snapshot.warnings.length > 0 && <p className="financeWarning">A consulta trouxe avisos. A prévia pode estar incompleta.</p>}
      <div className="financeCards">
        <div className="financeCard"><span>Receitas selecionadas</span><strong>{money.format(total("income"))}</strong></div>
        <div className="financeCard"><span>Despesas selecionadas</span><strong>{money.format(total("expenses"))}</strong></div>
        <div className="financeCard"><span>Resgates de investimentos</span><strong>{money.format(total("withdrawal"))}</strong></div>
        <div className="financeCard"><span>Aportes em investimentos</span><strong>{money.format(total("contribution"))}</strong></div>
        <div className="financeCard"><span>A revisar</span><strong>{money.format(total("review"))}</strong></div>
      </div>
      <div className="financeTable bankDataTable"><table>
        <thead><tr><th>Importar</th><th>Data e descrição</th><th>Tipo</th><th>Categoria</th><th>Valor</th></tr></thead>
        <tbody>{entries.map((entry, index) => (
          <tr key={entry.sourceId}>
            <td><input type="checkbox" aria-label={"Importar " + entry.description} checked={entry.selected}
              onChange={(event) => { const selected = event.target.checked; setEntries((rows) => rows.map((row, i) => i === index ? { ...row, selected } : row)); }} /></td>
            <th scope="row">{entry.date}<br />{entry.description}{entry.review && <small className="financeHint"> · Revisar classificação</small>}</th>
            <td><select aria-label={"Tipo de " + entry.description} value={entry.direction} onChange={(event) => {
              const direction = event.target.value as MovementKind;
              setEntries((rows) => rows.map((row, i) => i === index ? { ...row, direction, edited: true } : row));
            }}>{Object.entries(movementLabels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></td>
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
      <p className="financeHint">Os saldos importados entram como base das aplicações. Os aportes e resgates identificados nos lançamentos são registrados no resumo. Os saldos atuais das aplicações já refletem suas movimentações. O saldo da conta não entra como receita.</p>
      <label className="bankImportCheck"><input type="checkbox" checked={autoSync} onChange={(event) => setAutoSync(event.target.checked)} />
        Atualizar este mês automaticamente nas próximas consultas bancárias</label>
      <div className="financeActions">
        <button type="button" disabled={!selected.length && !includeInvestments} onClick={() => {
          try {
            const updated = applyBankImport(month, entries, snapshot, includeInvestments);
            onApply({ ...updated, syncBankData: autoSync, syncInvestments: includeInvestments });
          } catch (error) { setMessage(error instanceof Error ? error.message : "Não foi possível importar."); }
        }}>Importar seleção</button>
        <button type="button" onClick={onCancel}>Cancelar</button>
      </div>
      {message && <p role="status" className="financeWarning">{message}</p>}
    </section>
  );
}
