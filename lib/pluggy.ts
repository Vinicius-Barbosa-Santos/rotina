import "server-only";
import type { BankSnapshot, BankTransaction } from "./bank-types";

type RecordData = Record<string, unknown>;
type Page = { results: RecordData[]; totalPages?: number; next?: string | null };
const apiOrigin = "https://api.pluggy.ai";
let auth: { key: string; expiresAt: number } | undefined;
const snapshots = new Map<string, { expiresAt: number; data: BankSnapshot }>();
const pending = new Map<string, Promise<BankSnapshot>>();

const numberValue = (value: unknown) => typeof value === "number" && Number.isFinite(value) ? value : null;
const textValue = (value: unknown, fallback = "") => typeof value === "string" ? value : fallback;

export function isPluggyConfigured() {
  return Boolean(process.env.PLUGGY_CLIENT_ID && process.env.PLUGGY_CLIENT_SECRET && process.env.PLUGGY_ITEM_ID);
}

async function apiKey() {
  if (auth && auth.expiresAt > Date.now()) return auth.key;
  const response = await fetch(apiOrigin + "/auth", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ clientId: process.env.PLUGGY_CLIENT_ID, clientSecret: process.env.PLUGGY_CLIENT_SECRET }),
    cache: "no-store", signal: AbortSignal.timeout(12000)
  });
  if (!response.ok) throw new Error("A Pluggy recusou a autenticação. Confira as credenciais da aplicação.");
  const data = await response.json() as { apiKey?: string };
  if (!data.apiKey) throw new Error("A Pluggy retornou uma autenticação inválida.");
  auth = { key: data.apiKey, expiresAt: Date.now() + 90 * 60 * 1000 };
  return auth.key;
}

async function get<T>(path: string): Promise<T> {
  const response = await fetch(apiOrigin + path, {
    headers: { "X-API-KEY": await apiKey() },
    cache: "no-store", signal: AbortSignal.timeout(12000)
  });
  if (!response.ok) {
    if (response.status === 401) auth = undefined;
    throw new Error("Não foi possível ler os dados da Pluggy. Confira a conexão no Meu Pluggy e tente novamente.");
  }
  return response.json() as Promise<T>;
}

async function list(path: string, params: Record<string, string>) {
  const rows: RecordData[] = [];
  let totalPages = 1;
  for (let page = 1; page <= totalPages; page++) {
    if (page > 100) throw new Error("A consulta excedeu o limite de páginas.");
    const query = new URLSearchParams({ ...params, page: String(page), pageSize: "500" });
    const data = await get<Page>(path + "?" + query);
    if (!Array.isArray(data.results)) throw new Error("A Pluggy retornou dados inválidos.");
    rows.push(...data.results);
    totalPages = data.totalPages ?? 1;
  }
  return rows;
}

async function transactions(accountId: string, month: string) {
  const lastDay = new Date(Number(month.slice(0, 4)), Number(month.slice(5)), 0).getDate();
  let query: string | null = "?" + new URLSearchParams({
    accountId, dateFrom: month + "-01", dateTo: month + "-" + lastDay
  });
  const rows: RecordData[] = [];
  const seen = new Set<string>();
  while (query) {
    if (!query.startsWith("?") || seen.has(query) || seen.size >= 100) {
      throw new Error("A paginação das movimentações não pôde ser concluída.");
    }
    seen.add(query);
    const data: Page = await get<Page>("/v2/transactions" + query);
    if (!Array.isArray(data.results)) throw new Error("A Pluggy retornou movimentações inválidas.");
    rows.push(...data.results);
    query = data.next ?? null;
  }
  return [...new Map(rows.map((row) => [textValue(row.id), row])).values()];
}

async function loadSnapshot(month: string): Promise<BankSnapshot> {
  const itemId = process.env.PLUGGY_ITEM_ID!;
  const warnings: string[] = [];
  const [item, accounts] = await Promise.all([
    get<RecordData>("/items/" + encodeURIComponent(itemId)),
    list("/accounts", { itemId })
  ]);
  const investmentsResult = await Promise.allSettled([list("/investments", { itemId })]);
  const investments = investmentsResult[0].status === "fulfilled" ? investmentsResult[0].value : [];
  if (investmentsResult[0].status === "rejected") warnings.push("Os investimentos não puderam ser consultados.");

  const accountResults = await Promise.all(accounts.map(async (account) => {
    const accountId = textValue(account.id);
    const name = textValue(account.name, "Conta");
    const [movementResult, billsResult] = await Promise.allSettled([
      transactions(accountId, month),
      account.type === "CREDIT" ? list("/bills", { accountId }) : Promise.resolve([])
    ]);
    if (movementResult.status === "rejected") warnings.push("Movimentações indisponíveis para " + name + ".");
    if (billsResult.status === "rejected") warnings.push("Faturas indisponíveis para " + name + ".");
    return {
      transactions: (movementResult.status === "fulfilled" ? movementResult.value : []).map((row): BankTransaction => ({
        id: textValue(row.id), accountId, balance: numberValue(row.balance), accountName: name, accountType: textValue(account.type),
        description: textValue(row.description), date: textValue(row.date),
        amount: numberValue(row.amount), currency: textValue(row.currencyCode, "BRL"),
        category: textValue(row.category, "Sem categoria"), status: textValue(row.status)
      })),
      bills: (billsResult.status === "fulfilled" ? billsResult.value : []).map((row) => ({
        id: textValue(row.id), accountName: name, dueDate: textValue(row.dueDate),
        amount: numberValue(row.totalAmount), currency: textValue(row.totalAmountCurrencyCode, "BRL")
      }))
    };
  }));

  return {
    fetchedAt: new Date().toISOString(), updatedAt: textValue(item.lastUpdatedAt) || null,
    status: textValue(item.status), month, warnings,
    accounts: accounts.map((row) => ({
      id: textValue(row.id), name: textValue(row.name), type: textValue(row.type),
      balance: numberValue(row.balance), currency: textValue(row.currencyCode, "BRL"),
      creditLimit: numberValue((row.creditData as RecordData | null)?.creditLimit),
      availableCreditLimit: numberValue((row.creditData as RecordData | null)?.availableCreditLimit)
    })),
    investments: investments.filter((row) => row.status !== "TOTAL_WITHDRAWAL").map((row) => ({
      id: textValue(row.id), name: textValue(row.name), balance: numberValue(row.balance),
      currency: textValue(row.currencyCode, "BRL"), status: textValue(row.status), type: textValue(row.type)
    })),
    bills: accountResults.flatMap((result) => result.bills).sort((a, b) => b.dueDate.localeCompare(a.dueDate)),
    transactions: accountResults.flatMap((result) => result.transactions).sort((a, b) => b.date.localeCompare(a.date))
  };
}

export async function readBankSnapshot(month: string) {
  const key = process.env.PLUGGY_ITEM_ID + ":" + month;
  const cached = snapshots.get(key);
  if (cached && cached.expiresAt > Date.now()) return cached.data;
  const running = pending.get(key);
  if (running) return running;

  const request = loadSnapshot(month).then((data) => {
    if (snapshots.size >= 12) snapshots.delete(snapshots.keys().next().value!);
    snapshots.set(key, { expiresAt: Date.now() + 60000, data });
    return data;
  }).finally(() => pending.delete(key));
  pending.set(key, request);
  return request;
}
