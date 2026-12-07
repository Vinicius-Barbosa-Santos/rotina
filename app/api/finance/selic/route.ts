import { NextResponse } from "next/server";
import { createSelicReader } from "@/lib/selic";
export const dynamic = "force-dynamic";
const readSelic = createSelicReader();
const readCdi = createSelicReader(fetch, () => new Date(), "https://api.bcb.gov.br/dados/serie/bcdata.sgs.12/dados/ultimos/1?formato=json");
const headers = { "Cache-Control": "no-store" };
export async function GET(request: Request) {
  const force = new URL(request.url).searchParams.get("refresh") === "1";
  try {
    const [selic, cdi] = await Promise.allSettled([readSelic(force), readCdi(force)]);
    if (selic.status === "rejected" && cdi.status === "rejected") throw selic.reason;
    return NextResponse.json({ ...(selic.status === "fulfilled" ? selic.value : { quote: null, stale: true }), cdi: cdi.status === "fulfilled" ? cdi.value : null }, { headers });
  } catch {
    return NextResponse.json({ message: "Não foi possível atualizar a Selic no Banco Central." }, { status: 503, headers });
  }
}
