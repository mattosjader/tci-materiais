// Saúde do sistema (o Render consulta). Público, sem dados pessoais. Não consulta o banco, para não impedir que ele durma.
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export function GET() {
  return NextResponse.json({ ok: true, versao: process.env.NEXT_PUBLIC_VERSAO ?? "0.0.0" }, { headers: { "Cache-Control": "no-store" } });
}
