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

export class PluggyError extends Error {
  constructor(message: string, public readonly code: string) {
    super(message);
    this.name = "PluggyError";
  }
}

async function requestPluggy(path: string, options: RequestInit, stage: string) {
  try {
    return await fetch(apiOrigin + path, {
      ...options, cache: "no-store", signal: AbortSignal.timeout(12000)
    });
  } catch (error) {
    const timedOut = error instanceof Error && ["TimeoutError", "AbortError"].includes(error.name);
    throw new PluggyError(
      timedOut
        ? `A Pluggy demorou para responder durante ${stage}. Tente novamente.`
        : `O servidor não conseguiu acessar a Pluggy durante ${stage}. Verifique a rede do servidor.`,
      timedOut ? "PLUGGY_TIMEOUT" : "PLUGGY_NETWORK"
    );
  }
}

async function apiKey() {
  if (auth && auth.expiresAt > Date.now()) return auth.key;
  const response = await requestPluggy("/auth", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ clientId: process.env.PLUGGY_CLIENT_ID?.trim(), clientSecret: process.env.PLUGGY_CLIENT_SECRET?.trim() }),
  }, "a autenticação");
  if (!response.ok) throw new PluggyError(
    `A Pluggy recusou a autenticação (HTTP ${response.status}). Confira PLUGGY_CLIENT_ID e PLUGGY_CLIENT_SECRET na Vercel e publique novamente.`,
    "PLUGGY_AUTH"
  );
  const data = await response.json() as { apiKey?: string };
  if (!data.apiKey) throw new PluggyError("A Pluggy retornou uma autenticação inválida.", "PLUGGY_AUTH_RESPONSE");
  auth = { key: data.apiKey, expiresAt: Date.now() + 90 * 60 * 1000 };
  return auth.key;
}

async function get<T>(path: string): Promise<T> {
  const response = await requestPluggy(path, {
    headers: { "X-API-KEY": await apiKey() }
  }, "a consulta bancária");
  if (!response.ok) {
    if (response.status === 401) auth = undefined;
    if (response.status === 404 && path.startsWith("/items/")) {
      throw new PluggyError("Conexão não encontrada (HTTP 404). Confira PLUGGY_ITEM_ID e se ele pertence à mesma aplicação das credenciais.", "PLUGGY_ITEM_NOT_FOUND");
    }
    if (response.status === 403) {
      throw new PluggyError("A Pluggy negou acesso aos dados (HTTP 403). Confira a autorização da conexão MeuPluggy nesta aplicação.", "PLUGGY_FORBIDDEN");
    }
    if (response.status === 429) {
      throw new PluggyError("O limite de consultas da Pluggy foi atingido. Aguarde antes de tentar novamente.", "PLUGGY_RATE_LIMIT");
    }
    throw new PluggyError(`Falha na leitura da Pluggy (HTTP ${response.status}). Confira a conexão no Meu Pluggy.`, "PLUGGY_READ");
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

async function transactions(accountId: string, month: string, endMonth = month) {
  const lastDay = new Date(Number(endMonth.slice(0, 4)), Number(endMonth.slice(5)), 0).getDate();
  let query: string | null = "?" + new URLSearchParams({
    accountId, dateFrom: month + "-01", dateTo: endMonth + "-" + lastDay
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

async function loadSnapshot(month: string, months: number): Promise<BankSnapshot> {
  const startDate = new Date(Date.UTC(Number(month.slice(0, 4)), Number(month.slice(5)) - months, 1));
  const startMonth = startDate.toISOString().slice(0, 7);
  const itemId = process.env.PLUGGY_ITEM_ID!.trim();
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
      transactions(accountId, startMonth, month),
      account.type === "CREDIT" ? list("/bills", { accountId }) : Promise.resolve([])
    ]);
    if (movementResult.status === "rejected") warnings.push("Movimentações indisponíveis para " + name + ".");
    if (billsResult.status === "rejected") warnings.push("Faturas indisponíveis para " + name + ".");
    return {
      transactions: (movementResult.status === "fulfilled" ? movementResult.value : []).map((row): BankTransaction => ({
        id: textValue(row.id), accountId, balance: numberValue(row.balance), accountName: name, accountType: textValue(account.type),
        description: textValue(row.description), date: textValue(row.date),
        amount: numberValue(row.amount), currency: textValue(row.currencyCode, "BRL"),
        merchantName: textValue((row.merchant as RecordData | null)?.name) || null,
        operationType: textValue(row.operationType) || null,
        billId: textValue((row.creditCardMetadata as RecordData | null)?.billId) || null,
        category: textValue(row.category, "Sem categoria"), status: textValue(row.status), type: textValue(row.type)
      })),
      bills: (billsResult.status === "fulfilled" ? billsResult.value : []).map((row) => ({
        id: textValue(row.id), accountName: name, dueDate: textValue(row.dueDate),
        paidAmount: Array.isArray(row.payments) && row.payments.every((payment: RecordData) => typeof payment.amount === "number" && Number.isFinite(payment.amount) && payment.currencyCode === row.totalAmountCurrencyCode)
          ? row.payments.reduce((sum: number, payment: RecordData) => sum + Math.round(Number(payment.amount) * 100), 0) / 100 : null,
        amount: numberValue(row.totalAmount), currency: textValue(row.totalAmountCurrencyCode, "BRL")
      }))
    };
  }));

  return {
    historyStartMonth: startMonth, fetchedAt: new Date().toISOString(), updatedAt: textValue(item.lastUpdatedAt) || null,
    status: textValue(item.status), month, warnings,
    accounts: accounts.map((row) => ({
      id: textValue(row.id), name: textValue(row.name), type: textValue(row.type),
      balance: numberValue(row.balance), currency: textValue(row.currencyCode, "BRL"),
      dueDate: textValue((row.creditData as RecordData | null)?.balanceDueDate) || null,
      creditLimit: numberValue((row.creditData as RecordData | null)?.creditLimit),
      availableCreditLimit: numberValue((row.creditData as RecordData | null)?.availableCreditLimit)
    })),
    investments: investments.filter((row) => row.status !== "TOTAL_WITHDRAWAL").map((row) => ({
      id: textValue(row.id), name: textValue(row.name), balance: numberValue(row.balance),
      referenceDate: textValue(row.date) || null,
      rate: numberValue(row.rate), rateType: textValue(row.rateType) || null, fixedAnnualRate: numberValue(row.fixedAnnualRate),
      grossBalance: numberValue(row.amount), incomeTax: numberValue(row.taxes), financialTax: numberValue(row.taxes2),
      currency: textValue(row.currencyCode, "BRL"), status: textValue(row.status), type: textValue(row.type)
    })),
    bills: accountResults.flatMap((result) => result.bills).sort((a, b) => b.dueDate.localeCompare(a.dueDate)),
    transactions: accountResults.flatMap((result) => result.transactions).sort((a, b) => b.date.localeCompare(a.date))
  };
}

export async function readBankSnapshot(month: string, months: 1 | 12 = 1) {
  const key = process.env.PLUGGY_ITEM_ID + ":" + month + ":" + months;
  const cached = snapshots.get(key);
  if (cached && cached.expiresAt > Date.now()) return cached.data;
  const running = pending.get(key);
  if (running) return running;

  const request = loadSnapshot(month, months).then((data) => {
    if (snapshots.size >= 12) snapshots.delete(snapshots.keys().next().value!);
    snapshots.set(key, { expiresAt: Date.now() + (months === 12 ? 15 * 60000 : 60000), data });
    return data;
  }).finally(() => pending.delete(key));
  pending.set(key, request);
  return request;
}
