import { NextResponse, type NextRequest } from "next/server";

// Barreira leve: sem cookie de sessão → login. A validação real da sessão e das
// permissões acontece no servidor (páginas, server actions e rotas de API).
const PUBLICAS = ["/login", "/esqueci-senha"];
// Arquivos do aplicativo instalável (sem dados pessoais) precisam abrir sem login
const ARQUIVOS_APP = ["/manifest.webmanifest", "/sw.js", "/offline.html", "/icons/", "/icon.png", "/apple-icon.png", "/api/versao", "/api/saude"];

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (PUBLICAS.some((p) => pathname.startsWith(p))) return NextResponse.next();
  if (ARQUIVOS_APP.some((p) => (p.endsWith("/") ? pathname.startsWith(p) : pathname === p))) return NextResponse.next();
  if (!req.cookies.get("tci_sessao")) {
    if (pathname.startsWith("/api/")) return NextResponse.json({ erro: "Não autenticado." }, { status: 401 });
    return NextResponse.redirect(new URL("/login", req.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
