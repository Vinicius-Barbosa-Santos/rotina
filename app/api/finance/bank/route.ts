import { NextResponse } from "next/server";
import { getGoogleAccessToken } from "@/lib/google-auth";
import { validMonth } from "@/lib/finance";
import { readBankSnapshot } from "@/lib/pluggy";

export const dynamic = "force-dynamic";
const headers = { "Cache-Control": "private, no-store", Vary: "Cookie" };

export async function GET(request: Request) {
  const owner = process.env.FINANCE_OWNER_EMAIL?.trim().toLowerCase();
  const missing = [
    "PLUGGY_CLIENT_ID", "PLUGGY_CLIENT_SECRET", "PLUGGY_ITEM_ID", "FINANCE_OWNER_EMAIL"
  ].filter((key) => !process.env[key]?.trim());
  if (missing.length) {
    return NextResponse.json({
      message: `Faltam configurações neste deploy: ${missing.join(", ")}. Salve essas variáveis no ambiente Production da Vercel e publique um novo deploy.`
    }, { status: 503, headers });
  }
  const month = new URL(request.url).searchParams.get("month") ?? "";
  if (!validMonth(month)) return NextResponse.json({ message: "Escolha um mês válido." }, { status: 400, headers });

  try {
    const accessToken = await getGoogleAccessToken();
    if (!accessToken) {
      return NextResponse.json({ message: "Entre com seu Google para acessar os dados bancários.", authRequired: true }, { status: 401, headers });
    }
    const identity = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
      headers: { Authorization: "Bearer " + accessToken },
      cache: "no-store", signal: AbortSignal.timeout(10000)
    });
    if (!identity.ok) {
      return NextResponse.json({ message: "Reconecte o Google para confirmar sua identidade.", authRequired: true }, { status: 401, headers });
    }
    const user = await identity.json() as { email?: string; verified_email?: boolean };
    if (!user.verified_email || user.email?.toLowerCase() !== owner) {
      return NextResponse.json({ message: "Acesso financeiro permitido somente ao titular configurado." }, { status: 403, headers });
    }
    return NextResponse.json(await readBankSnapshot(month), { headers });
  } catch {
    return NextResponse.json({
      message: "Não foi possível consultar o banco. Confira a conexão no Meu Pluggy, as credenciais e a rede do servidor."
    }, { status: 502, headers });
  }
}
