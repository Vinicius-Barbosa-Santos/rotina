"use client";

import { useState } from "react";
import { ArrowDownLeft, ArrowUpRight, Wallet } from "lucide-react";
import type { BankSnapshot } from "@/lib/bank-types";
import { money } from "@/lib/finance";

export default function BankFlow({ data, visible }: { data: BankSnapshot; visible: boolean }) {
  const [source, setSource] = useState("BANK");
  const [search, setSearch] = useState("");
  const [direction, setDirection] = useState("all");
  const sourceRows = data.transactions.filter((row) => row.accountType === source);
  const rows = sourceRows.filter((row) =>
    (row.description + " " + row.category + " " + row.accountName).toLocaleLowerCase("pt-BR").includes(search.toLocaleLowerCase("pt-BR"))
    && (direction === "all" || (row.amount !== null && (direction === "in" ? row.amount > 0 : row.amount < 0))));
  const confirmed = sourceRows.filter((row) => row.status === "POSTED" && row.currency === "BRL" && row.amount !== null);
  const incoming = confirmed.reduce((sum, row) => sum + Math.max(0, Math.round(row.amount! * 100)), 0) / 100;
  const outgoing = confirmed.reduce((sum, row) => sum + Math.max(0, -Math.round(row.amount! * 100)), 0) / 100;

  return (
    <section className="bankFlow">
      <div className="bankViewHeading"><h3>Fluxo do mês</h3><p className="financeHint">Movimentações de {data.month}</p></div>
      <div className="bankFilters">
        <label>Origem<select value={source} onChange={(event) => { setSource(event.target.value); setDirection("all"); }}>
          <option value="BANK">Contas bancárias</option><option value="CREDIT">Cartões de crédito</option>
        </select></label>
        <label>Buscar<input type="search" value={search} placeholder="Descrição, categoria ou conta" onChange={(event) => setSearch(event.target.value)} /></label>
        <label>Movimentação<select value={direction} onChange={(event) => setDirection(event.target.value)}>
          <option value="all">Todas</option><option value="in">Valores positivos</option><option value="out">Valores negativos</option>
        </select></label>
      </div>
      {source === "BANK" && (
        <>
          <div className="bankOverviewGrid">
            {[
              { title: "Entradas na conta", value: incoming, Icon: ArrowDownLeft, style: "bankIncoming" },
              { title: "Saídas da conta", value: outgoing, Icon: ArrowUpRight, style: "bankOutgoing" },
              { title: "Fluxo líquido", value: incoming - outgoing, Icon: Wallet, style: "" }
            ].map(({ title, value, Icon, style }) => (
              <article className={"bankOverviewCard " + style} key={title}>
                <h3><Icon size={16} aria-hidden />{title}</h3>
                <strong className="bankOverviewTotal">{visible ? money.format(value) : "••••••"}</strong>
              </article>
            ))}
          </div>
          <p className="financeHint">Totais das contas em reais, com movimentações confirmadas. Incluem transferências e aplicações. Os filtros de busca e sinal se aplicam à lista.</p>
          {sourceRows.some((row) => row.currency !== "BRL" || row.amount === null) && <p className="financeWarning">Há valores indisponíveis ou em outra moeda, excluídos dos totais.</p>}
        </>
      )}
      {visible ? (
        <>
          <div className="financeTable bankDataTable"><table>
            <thead><tr><th>Data</th><th>Descrição</th><th>Conta / cartão</th><th>Categoria</th><th>Estado</th><th>Valor</th></tr></thead>
            <tbody>{rows.map((row) => (
              <tr key={row.id}><td>{row.date.slice(0, 10)}</td><th scope="row">{row.description}</th>
                <td>{row.accountName}</td><td>{row.category}</td><td>{row.status}</td>
                <td className={source === "BANK" && row.amount !== null ? row.amount >= 0 ? "bankIncoming" : "bankOutgoing" : ""}>
                  {row.amount === null ? "Não informado" : new Intl.NumberFormat("pt-BR", { style: "currency", currency: row.currency }).format(row.amount)}
                </td></tr>
            ))}</tbody>
          </table></div>
          {!rows.length && <p className="bankEmpty">Nenhuma movimentação encontrada para os filtros deste mês.</p>}
        </>
      ) : <p className="bankEmpty">Mostre os valores para consultar as movimentações.</p>}
    </section>
  );
}
