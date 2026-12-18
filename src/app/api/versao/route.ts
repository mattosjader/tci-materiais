// Versão em execução no servidor. O aplicativo aberto compara com a sua e,
// se o servidor tiver sido atualizado, mostra "Nova versão disponível".
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export function GET() {
  return NextResponse.json({ versao: process.env.NEXT_PUBLIC_VERSAO ?? "0.0.0" }, { headers: { "Cache-Control": "no-store" } });
}
