import "server-only";
import { cache } from "react";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import bcrypt from "bcryptjs";
import { prisma } from "./db";
import { registrarLog } from "./auditoria";
import { type Ator, type Perfil, type Tela, podeVerTela } from "@/domain/permissoes";

export const COOKIE_SESSAO = "tci_sessao";
const MAX_TENTATIVAS = 5;
const BLOQUEIO_MIN = 15;

const horasSessao = () => {
  const h = Number(process.env.SESSAO_HORAS ?? 8);
  return Number.isFinite(h) && h > 0 ? h : 8;
};

const sha256 = (s: string) => createHash("sha256").update(s).digest("hex");

// ---------- Rate limit simples por IP (memória do processo) ----------
const tentativasIp = new Map<string, { n: number; desde: number }>();
function ipLimitado(ip: string): boolean {
  const agora = Date.now();
  const r = tentativasIp.get(ip);
  if (!r || agora - r.desde > BLOQUEIO_MIN * 60000) {
    tentativasIp.set(ip, { n: 1, desde: agora });
    return false;
  }
  r.n++;
  return r.n > 30;
}

export async function ipDaRequisicao(): Promise<string> {
  const h = await headers();
  // Atrás do Cloudflare Tunnel o IP real vem em cf-connecting-ip; depois proxies comuns
  return h.get("cf-connecting-ip")?.trim() || h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "local";
}

export const MSG_LOGIN_INVALIDO = "Usuário ou senha inválidos, ou acesso temporariamente bloqueado.";

export async function hashSenha(senha: string) {
  return bcrypt.hash(senha, 12);
}

export function senhaForte(s: string): string | null {
  if (s.length < 10) return "A senha deve ter pelo menos 10 caracteres.";
  if (!/[A-Za-z]/.test(s) || !/\d/.test(s)) return "A senha deve ter letras e números.";
  return null;
}

/** Autentica e cria sessão. Retorna null em sucesso ou mensagem genérica. */
export async function autenticar(emailBruto: string, senha: string): Promise<string | null> {
  const email = emailBruto.trim().toLowerCase();
  const ip = await ipDaRequisicao();
  if (ipLimitado(ip)) return MSG_LOGIN_INVALIDO;

  const u = await prisma.usuario.findUnique({ where: { email } });
  const agora = new Date();
  if (!u || !u.ativo) {
    await bcrypt.compare(senha, "$2a$12$CwTycUXWue0Thq9StjUM0uJ8.AAAAAAAAAAAAAAAAAAAAAAAAAAAAA"); // tempo constante
    await registrarLog({ usuarioId: null, acao: "LOGIN_FALHA", entidade: "Usuario", depois: { email } });
    return MSG_LOGIN_INVALIDO;
  }
  if (u.bloqueadoAte && u.bloqueadoAte > agora) {
    await registrarLog({ usuarioId: u.id, acao: "LOGIN_BLOQUEADO", entidade: "Usuario", entidadeId: u.id });
    return MSG_LOGIN_INVALIDO;
  }
  const ok = await bcrypt.compare(senha, u.senhaHash);
  if (!ok) {
    const n = u.tentativasFalhas + 1;
    await prisma.usuario.update({
      where: { id: u.id },
      data: {
        tentativasFalhas: n >= MAX_TENTATIVAS ? 0 : n,
        bloqueadoAte: n >= MAX_TENTATIVAS ? new Date(agora.getTime() + BLOQUEIO_MIN * 60000) : u.bloqueadoAte,
      },
    });
    await registrarLog({ usuarioId: u.id, acao: "LOGIN_FALHA", entidade: "Usuario", entidadeId: u.id, depois: { tentativa: n } });
    return MSG_LOGIN_INVALIDO;
  }

  const token = randomBytes(32).toString("base64url");
  const expiraEm = new Date(agora.getTime() + horasSessao() * 3600000);
  await prisma.$transaction([
    prisma.sessao.create({
      data: { tokenHash: sha256(token), usuarioId: u.id, csrfToken: randomBytes(24).toString("base64url"), expiraEm },
    }),
    prisma.usuario.update({ where: { id: u.id }, data: { tentativasFalhas: 0, bloqueadoAte: null, ultimoLogin: agora } }),
    prisma.sessao.deleteMany({ where: { expiraEm: { lt: agora } } }),
  ]);
  await registrarLog({ usuarioId: u.id, acao: "LOGIN", entidade: "Usuario", entidadeId: u.id });

  (await cookies()).set(COOKIE_SESSAO, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiraEm,
  });
  return null;
}

export async function encerrarSessao() {
  const jar = await cookies();
  const token = jar.get(COOKIE_SESSAO)?.value;
  if (token) await prisma.sessao.deleteMany({ where: { tokenHash: sha256(token) } });
  jar.delete(COOKIE_SESSAO);
}

export interface UsuarioSessao extends Ator {
  nome: string;
  email: string;
  trocarSenha: boolean;
  csrfToken: string;
}

export const usuarioAtual = cache(async (): Promise<UsuarioSessao | null> => {
  const token = (await cookies()).get(COOKIE_SESSAO)?.value;
  if (!token) return null;
  const s = await prisma.sessao.findUnique({ where: { tokenHash: sha256(token) }, include: { usuario: true } });
  if (!s || s.expiraEm < new Date() || !s.usuario.ativo) return null;
  const u = s.usuario;
  return {
    id: u.id,
    nome: u.nome,
    email: u.email,
    perfil: u.perfil as Perfil,
    trocarSenha: u.trocarSenha,
    csrfToken: s.csrfToken,
  };
});

/** Para páginas: exige login (e permissão da tela). Redireciona se não puder. */
export async function exigirUsuario(tela?: Tela): Promise<UsuarioSessao> {
  const u = await usuarioAtual();
  if (!u) redirect("/login");
  if (u.trocarSenha) redirect("/trocar-senha");
  if (tela && !podeVerTela(u, tela)) redirect("/sem-permissao");
  return u;
}

export class ErroPermissao extends Error {
  constructor(msg = "Acesso negado.") {
    super(msg);
  }
}

/** Para server actions / API: lança erro em vez de redirecionar. */
export async function exigirUsuarioAcao(tela?: Tela): Promise<UsuarioSessao> {
  const u = await usuarioAtual();
  if (!u || u.trocarSenha) throw new ErroPermissao("Sessão inválida ou expirada.");
  if (tela && !podeVerTela(u, tela)) throw new ErroPermissao();
  return u;
}

/** CSRF para rotas de API que alteram dados: Origin igual ao Host + token do cabeçalho. */
export async function validarCsrf(req: Request, u: UsuarioSessao): Promise<boolean> {
  const origin = req.headers.get("origin");
  const host = req.headers.get("host");
  if (origin && host && new URL(origin).host !== host) return false;
  const t = req.headers.get("x-csrf-token") ?? "";
  const a = Buffer.from(t);
  const b = Buffer.from(u.csrfToken);
  return a.length === b.length && timingSafeEqual(a, b);
}
