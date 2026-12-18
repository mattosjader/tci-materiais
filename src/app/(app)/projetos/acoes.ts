"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma, TRAVA } from "@/server/db";
import { registrarLog } from "@/server/auditoria";
import { ErroPermissao, exigirUsuarioAcao } from "@/server/auth";
import { podeEditarProjeto } from "@/domain/permissoes";
import { conferir, lerDados, tituloGalpao } from "@/domain/galpao";

const Entrada = z.object({
  id: z.number().int().positive().optional(),
  versao: z.number().int().positive().optional(),
  nome: z.string().trim().min(2, "Dê um nome ao projeto (cliente ou evento).").max(120),
  local: z.string().trim().max(160).optional().default(""),
  dataEvento: z.string().regex(/^(\d{4}-\d{2}-\d{2})?$/, "Data inválida.").optional().default(""),
  observacao: z.string().trim().max(2000).optional().default(""),
  dados: z.string().max(100_000),
});
export type EntradaProjeto = z.input<typeof Entrada>;
export type RespostaSalvar = { ok: true; id: number; versao: number } | { ok: false; erro: string };

async function editor() {
  const u = await exigirUsuarioAcao("projetos");
  if (!podeEditarProjeto(u)) throw new ErroPermissao("Seu acesso é só de consulta.");
  return u;
}

export async function salvarProjeto(bruto: EntradaProjeto): Promise<RespostaSalvar> {
  let u;
  try { u = await editor(); } catch (e) { return { ok: false, erro: e instanceof Error ? e.message : "Acesso negado." }; }
  const p = Entrada.safeParse(bruto);
  if (!p.success) return { ok: false, erro: p.error.issues[0]?.message ?? "Dados inválidos." };
  const e = p.data;
  // Grava só o que o sistema entende (o JSON é relido e limpo)
  const d = lerDados(e.dados);
  const resumo = tituloGalpao(d.S) + (d.gerado && conferir(d.S).tudo ? "" : " (em montagem)");
  const campos = {
    nome: e.nome, local: e.local || null, dataEvento: e.dataEvento || null, observacao: e.observacao || null,
    dados: JSON.stringify(d), resumo, alteradoPorId: u.id, atualizadoEm: new Date(),
  };
  return prisma.$transaction(async (tx) => {
    await tx.$queryRawUnsafe(TRAVA);
    if (!e.id) {
      const novo = await tx.projeto.create({ data: { ...campos, criadoPorId: u.id } });
      await registrarLog({ usuarioId: u.id, acao: "CRIAR", entidade: "Projeto", entidadeId: novo.id, depois: { nome: e.nome, resumo } }, tx);
      return { ok: true as const, id: novo.id, versao: novo.versao };
    }
    const atual = await tx.projeto.findUnique({ where: { id: e.id } });
    if (!atual) return { ok: false as const, erro: "Projeto não encontrado (pode ter sido apagado)." };
    if (atual.versao !== e.versao) return { ok: false as const, erro: "Outra pessoa salvou este projeto enquanto você editava. Copie o que mudou, recarregue a página e faça de novo." };
    const salvo = await tx.projeto.update({ where: { id: e.id }, data: { ...campos, versao: { increment: 1 } } });
    await registrarLog({ usuarioId: u.id, acao: "EDITAR", entidade: "Projeto", entidadeId: e.id, antes: { nome: atual.nome, resumo: atual.resumo }, depois: { nome: e.nome, resumo } }, tx);
    return { ok: true as const, id: salvo.id, versao: salvo.versao };
  }, { timeout: 30_000, maxWait: 30_000 }).finally(() => revalidatePath("/"));
}

export async function arquivarProjeto(id: number, arquivar: boolean) {
  const u = await editor();
  await prisma.projeto.update({ where: { id }, data: { arquivado: arquivar } });
  await registrarLog({ usuarioId: u.id, acao: arquivar ? "ARQUIVAR" : "DESARQUIVAR", entidade: "Projeto", entidadeId: id });
  revalidatePath("/");
  redirect(arquivar ? "/" : `/projetos/${id}`);
}

/** Copia um projeto (para montar outro parecido). */
export async function duplicarProjeto(id: number) {
  const u = await editor();
  const o = await prisma.projeto.findUnique({ where: { id } });
  if (!o) redirect("/");
  const novo = await prisma.projeto.create({
    data: { nome: `${o.nome} (cópia)`.slice(0, 120), local: o.local, dataEvento: o.dataEvento, observacao: o.observacao, dados: o.dados, resumo: o.resumo, criadoPorId: u.id, alteradoPorId: u.id },
  });
  await registrarLog({ usuarioId: u.id, acao: "CRIAR", entidade: "Projeto", entidadeId: novo.id, motivo: `Cópia do projeto ${id}` });
  revalidatePath("/");
  redirect(`/projetos/${novo.id}`);
}
