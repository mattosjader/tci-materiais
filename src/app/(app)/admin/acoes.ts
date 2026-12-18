"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/server/db";
import { exigirUsuarioAcao, hashSenha, senhaForte } from "@/server/auth";
import { registrarLog } from "@/server/auditoria";
import { PERFIS } from "@/domain/permissoes";

export type Estado = { erro?: string; ok?: string } | null;

// ------------------------------------------------------------------ Usuários
const esqUsuario = z.object({
  id: z.coerce.number().int().optional(),
  nome: z.string().trim().min(2).max(100),
  email: z.string().trim().toLowerCase().regex(/^[a-z0-9._@+-]{3,200}$/, "Usuário: use pelo menos 3 letras ou números, sem espaço nem acento (ou um e-mail)."),
  perfil: z.enum(PERFIS),
  ativo: z.string().optional().transform((v) => v === "on" || v === "true"),
});

const semSenha = <T extends { senhaHash?: string }>(u: T) => {
  const { senhaHash: _s, ...r } = u;
  void _s;
  return r;
};

export async function salvarUsuario(_p: Estado, form: FormData): Promise<Estado> {
  const u = await exigirUsuarioAcao("admin");
  const p = esqUsuario.safeParse(Object.fromEntries(form));
  if (!p.success) return { erro: p.error.issues[0]?.message ?? "Dados inválidos." };
  const d = p.data;
  const dup = await prisma.usuario.findFirst({ where: { email: d.email, NOT: d.id ? { id: d.id } : undefined } });
  if (dup) return { erro: "Já existe esse usuário." };
  if (d.id === u.id && (!d.ativo || d.perfil !== "ADMIN")) return { erro: "Você não pode desativar nem rebaixar o seu próprio usuário." };

  if (d.id) {
    const antes = await prisma.usuario.findUniqueOrThrow({ where: { id: d.id } });
    const depois = await prisma.usuario.update({
      where: { id: d.id },
      data: { nome: d.nome, email: d.email, perfil: d.perfil, ativo: d.ativo },
    });
    if (!d.ativo) await prisma.sessao.deleteMany({ where: { usuarioId: d.id } });
    await registrarLog({ usuarioId: u.id, acao: "EDITAR", entidade: "Usuario", entidadeId: d.id, antes: semSenha(antes), depois: semSenha(depois) });
    revalidatePath("/admin/usuarios");
    return { ok: "Usuário atualizado." };
  }
  const senha = String(form.get("senha") ?? "");
  const fraca = senhaForte(senha);
  if (fraca) return { erro: fraca };
  const novo = await prisma.usuario.create({
    data: { nome: d.nome, email: d.email, perfil: d.perfil, ativo: true, senhaHash: await hashSenha(senha), trocarSenha: true },
  });
  await registrarLog({ usuarioId: u.id, acao: "CRIAR", entidade: "Usuario", entidadeId: novo.id, depois: semSenha(novo) });
  revalidatePath("/admin/usuarios");
  return { ok: `Usuário ${novo.email} criado. Ele deverá trocar a senha no primeiro acesso.` };
}

export async function redefinirSenha(_p: Estado, form: FormData): Promise<Estado> {
  const u = await exigirUsuarioAcao("admin");
  const id = Number(form.get("id"));
  const senha = String(form.get("senha") ?? "");
  const fraca = senhaForte(senha);
  if (fraca) return { erro: fraca };
  const alvo = await prisma.usuario.findUnique({ where: { id } });
  if (!alvo) return { erro: "Usuário não encontrado." };
  await prisma.usuario.update({
    where: { id },
    data: { senhaHash: await hashSenha(senha), trocarSenha: true, tentativasFalhas: 0, bloqueadoAte: null },
  });
  await prisma.sessao.deleteMany({ where: { usuarioId: id } });
  await registrarLog({ usuarioId: u.id, acao: "REDEFINIR_SENHA", entidade: "Usuario", entidadeId: id });
  return { ok: `Senha provisória definida para ${alvo.email}. Ele deverá trocá-la no próximo acesso.` };
}
