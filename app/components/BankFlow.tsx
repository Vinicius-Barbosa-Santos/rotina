"use client";

import { useEffect, useState } from "react";
import type { BankSnapshot } from "@/lib/bank-types";
import { financeStorageKey, isFinanceData, money, type BankMovement } from "@/lib/finance";
import { prepareBankImport, movementLabels } from "@/lib/bank-import";
import { bankStatusLabel, categoryLabel } from "@/lib/bank-labels";
import { readStorageJson } from "@/lib/storage";

export default function BankFlow({ data, visible }: { data: BankSnapshot; visible: boolean }) {
  const [source, setSource] = useState("BANK");
  const [search, setSearch] = useState("");
  const [direction, setDirection] = useState("all");
  const [classified, setClassified] = useState<BankMovement[]>([]);
  useEffect(() => {
    function load() {
      const stored = readStorageJson<unknown>(financeStorageKey, null);
      setClassified(isFinanceData(stored) ? stored.months[data.month]?.bankMovements ?? [] : []);
    }
    load();
    window.addEventListener("finance-budget-updated", load);
    window.addEventListener("storage", load);
    return () => {
      window.removeEventListener("finance-budget-updated", load);
      window.removeEventListener("storage", load);
    };
  }, [data]);
  const saved = new Map(classified.map((entry) => [entry.sourceId, entry]));
  const entries = prepareBankImport(data).map((entry) => ({
    ...entry, direction: saved.get(entry.sourceId)?.kind ?? entry.direction
  }));
  const sum = (kind: keyof typeof movementLabels) => entries.filter((entry) => entry.direction === kind && (kind !== "card_payment" || entry.accountType === "BANK"))
    .reduce((value, entry) => value + Math.round(entry.amount * 100), 0) / 100;
  const rows = data.transactions.filter((row) => row.accountType === source
    && (row.description + " " + categoryLabel(row.category, true) + " " + row.accountName).toLocaleLowerCase("pt-BR").includes(search.toLocaleLowerCase("pt-BR"))
    && (direction === "all" || entries.find((entry) => entry.sourceId === "pluggy:transaction:" + row.id)?.direction === direction));

  return (
    <section className="bankFlow">
      <div className="bankViewHeading"><h3>Movimentação real do mês</h3><p className="financeHint">{data.month.slice(5)}/{data.month.slice(0, 4)}</p></div>
      <div className="financeCards">
        {[
          ["Receitas recebidas", sum("income")],
          ["Despesas e compras", sum("expenses") - sum("refund")],
          ["Resgates de investimentos", sum("withdrawal")],
          ["Aportes em investimentos", sum("contribution")],
          ["Pagamentos de fatura", sum("card_payment")],
          ["A revisar", sum("review")]
        ].map(([title, value]) => <article className="bankOverviewCard" key={title}>
          <h3>{title}</h3><strong className="bankOverviewTotal">{visible ? money.format(Number(value)) : "••••••"}</strong>
        </article>)}
      </div>
      <p className="financeHint">Compras do cartão entram nas despesas. O pagamento da fatura aparece no fluxo da conta. Resgates e aportes têm totais próprios. Os itens a revisar precisam da sua classificação para completar o controle.</p>
      <div className="bankFilters">
        <label>Origem<select value={source} onChange={(event) => setSource(event.target.value)}>
          <option value="BANK">Contas bancárias</option><option value="CREDIT">Cartões de crédito</option>
        </select></label>
        <label>Buscar<input type="search" value={search} placeholder="Descrição, categoria ou conta" onChange={(event) => setSearch(event.target.value)} /></label>
        <label>Tipo<select value={direction} onChange={(event) => setDirection(event.target.value)}>
          <option value="all">Todos</option>
          {Object.entries(movementLabels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
        </select></label>
      </div>
      {visible ? (
        <>
          <div className="financeTable bankDataTable"><table>
            <thead><tr><th>Data</th><th>Descrição</th><th>Conta / cartão</th><th>Categoria</th><th>Tipo</th><th>Estado</th><th>Valor</th></tr></thead>
            <tbody>{rows.map((row) => {
              const entry = entries.find((entry) => entry.sourceId === "pluggy:transaction:" + row.id);
              return <tr key={row.id}><td>{row.date.slice(0, 10).split("-").reverse().join("/")}</td><th scope="row">{row.description}</th>
                <td>{row.accountName}</td><td>{(saved.get("pluggy:transaction:" + row.id)?.category ?? categoryLabel(row.category, true))}</td>
                <td>{entry ? movementLabels[entry.direction] : "Não classificado"}</td><td>{bankStatusLabel(row.status)}</td>
                <td>{row.amount === null ? "Não informado" : new Intl.NumberFormat("pt-BR", { style: "currency", currency: row.currency }).format(row.amount)}</td>
              </tr>;
            })}</tbody>
          </table></div>
          {!rows.length && <p className="bankEmpty">Nenhuma movimentação encontrada para os filtros deste mês.</p>}
        </>
      ) : <p className="bankEmpty">Mostre os valores para consultar as movimentações.</p>}
    </section>
  );
}
