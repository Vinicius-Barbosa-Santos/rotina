"use client";
import { useEffect, useState } from "react";
import { money } from "@/lib/finance";
import { readStorageJson } from "@/lib/storage";
import { fixedExpensesKey, fixedExpenseTotal, isFixedExpenses, type FixedExpense } from "@/lib/fixed-expenses";

type Entry = { sourceId: string; description: string; amount: number; direction: string; flow: string; confirmed: boolean; date: string };
export default function FixedExpenses({ entries, visible }: { entries: Entry[]; visible: boolean }) {
  const [rows, setRows] = useState<FixedExpense[]>([]);
  const [error, setError] = useState("");
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const read = () => { const stored = readStorageJson<unknown>(fixedExpensesKey, []); if (isFixedExpenses(stored)) setRows(stored); };
    read(); setReady(true);
    window.addEventListener("storage", read);
    window.addEventListener("fixed-expenses-updated", read);
    return () => { window.removeEventListener("storage", read); window.removeEventListener("fixed-expenses-updated", read); };
  }, []);
  function save(next: FixedExpense[]) {
    setRows(next);
    try { localStorage.setItem(fixedExpensesKey, JSON.stringify(next)); setError(""); window.dispatchEvent(new Event("fixed-expenses-updated")); }
    catch { setError("Não foi possível salvar os custos fixos neste navegador."); }
  }
  const candidates = entries.filter((row) => row.confirmed && row.flow === "out" && ["expenses", "review"].includes(row.direction));
  return <section className="financePanel fixedExpenses">
    <div className="financeHeading"><h3>Meus custos fixos mensais</h3><strong>{visible ? money.format(fixedExpenseTotal(rows)) : "••••••"}</strong></div>
    <p className="financeHint">Marque as contas que se repetem todo mês. O total soma apenas os valores cadastrados e ativos; não confirma que foram pagos nem representa todas as suas despesas. Faturas e aportes não são classificados como custos fixos automaticamente.</p>
    {ready && visible && <>
      {rows.map((row) => <div className="fixedExpenseRow" key={row.id}>
        <label><input type="checkbox" checked={row.active} onChange={(event) => save(rows.map((item) => item.id === row.id ? { ...item, active: event.target.checked } : item))} />Custo fixo ativo</label>
        <label>Despesa<input value={row.name} onChange={(event) => save(rows.map((item) => item.id === row.id ? { ...item, name: event.target.value } : item))} /></label>
        <label>Valor mensal (R$)<input type="number" min={0} max={1e9} step="0.01" value={row.amount} onChange={(event) => {
          if (event.currentTarget.validity.valid && event.currentTarget.value !== "") save(rows.map((item) => item.id === row.id ? { ...item, amount: event.currentTarget.valueAsNumber } : item));
        }} /></label>
        <button type="button" onClick={() => save(rows.filter((item) => item.id !== row.id))}>Remover</button>
      </div>)}
      {!rows.length && <p className="financeHint">Nenhum custo fixo confirmado. Você pode cadastrar aluguel, internet, energia, academia e assinaturas, conforme sua realidade.</p>}
      <button type="button" onClick={() => save([...rows, { id: crypto.randomUUID(), name: "Nova despesa fixa", amount: 0, active: true }])}>Adicionar custo fixo</button>
      <details><summary>Marcar um lançamento do mês como custo fixo</summary>
        <p className="financeHint">Marcar cria um compromisso mensal separado, sem alterar a classificação do lançamento bancário. Revise transferências antes de marcar. O valor fica salvo até você alterá-lo; energia e outras contas variáveis podem mudar.</p>
        {candidates.map((entry) => {
          const existing = rows.find((row) => row.sourceId === entry.sourceId);
          return <label className="fixedExpenseCandidate" key={entry.sourceId}><input type="checkbox" checked={existing?.active ?? false} onChange={(event) => {
            if (existing) save(rows.map((row) => row.id === existing.id ? { ...row, active: event.target.checked } : row));
            else save([...rows, { id: crypto.randomUUID(), name: entry.description, amount: entry.amount, active: true, sourceId: entry.sourceId }]);
          }} /><span>{entry.date.split("-").reverse().join("/")} · {entry.description}</span><b>{money.format(entry.amount)}</b></label>;
        })}
        {!candidates.length && <p className="financeHint">Nenhuma saída elegível disponível neste mês.</p>}
      </details>
      <p className="financeHint">Cadastro salvo neste navegador. Cadastre uma única vez cada compromisso, para não somar a mesma conta de meses diferentes.</p>
    </>}
    {!visible && <p className="financeHint">Mostre os valores para gerenciar os custos fixos.</p>}
    {error && <p role="status">{error}</p>}
  </section>;
}
