export const selicSource = "https://www.bcb.gov.br/controleinflacao/historicotaxasjuros";
export const selicEndpoint = "https://api.bcb.gov.br/dados/serie/bcdata.sgs.432/dados/ultimos/1?formato=json";
export type SelicQuote = { rate: number; date: string; checkedAt: string };
export function isSelicQuote(value: unknown): value is SelicQuote {
  if (!value || typeof value !== "object") return false;
  const row = value as SelicQuote;
  return Number.isFinite(row.rate) && row.rate >= 0 && row.rate <= 100
    && typeof row.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(row.date)
    && Number.isFinite(Date.parse(row.date + "T00:00:00Z"))
    && new Date(row.date + "T00:00:00Z").toISOString().slice(0, 10) === row.date
    && typeof row.checkedAt === "string" && Number.isFinite(Date.parse(row.checkedAt));
}
export function parseSelic(data: unknown, now: Date): SelicQuote {
  const row = Array.isArray(data) && data.length === 1 ? data[0] : null;
  if (!row || typeof row.data !== "string" || !/^\d{2}\/\d{2}\/\d{4}$/.test(row.data)
    || typeof row.valor !== "string" || !/^\d+(?:[.,]\d+)?$/.test(row.valor)) throw new Error("Invalid Selic response");
  const quote = { rate: Number(row.valor.replace(",", ".")), date: row.data.split("/").reverse().join("-"), checkedAt: now.toISOString() };
  if (!isSelicQuote(quote) || quote.date > now.toLocaleDateString("en-CA", { timeZone: "America/Sao_Paulo" })) throw new Error("Invalid Selic quote");
  return quote;
}

export function createSelicReader(fetcher: typeof fetch = fetch, clock = () => new Date(), endpoint = selicEndpoint) {
  let cached: SelicQuote | null = null;
  let expires = 0;
  let pending: Promise<{ quote: SelicQuote; stale: boolean }> | null = null;
  return async function read(force = false) {
    if (!force && cached && clock().getTime() < expires) return { quote: cached, stale: false };
    if (pending) return pending;
    pending = (async () => {
      try {
        const response = await fetcher(endpoint, { cache: "no-store", signal: AbortSignal.timeout(10000) });
        if (!response.ok) throw new Error("BCB unavailable");
        cached = parseSelic(await response.json(), clock());
        expires = clock().getTime() + 60 * 60 * 1000;
        return { quote: cached, stale: false };
      } catch (error) {
        if (cached) return { quote: cached, stale: true };
        throw error;
      } finally { pending = null; }
    })();
    return pending;
  };
}
