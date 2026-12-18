"use server";
import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { prisma } from "@/server/db";
import { hashSenha, senhaForte, usuarioAtual } from "@/server/auth";
import { registrarLog } from "@/server/auditoria";

export async function acaoTrocarSenha(_p: string | null, form: FormData): Promise<string | null> {
  const u = await usuarioAtual();
  if (!u) redirect("/login");
  const atual = String(form.get("atual") ?? "");
  const nova = String(form.get("nova") ?? "");
  const confirma = String(form.get("confirma") ?? "");
  const reg = await prisma.usuario.findUnique({ where: { id: u.id } });
  if (!reg || !(await bcrypt.compare(atual, reg.senhaHash))) return "Senha atual incorreta.";
  if (nova !== confirma) return "A confirmação não confere.";
  if (nova === atual) return "A nova senha deve ser diferente da atual.";
  const fraca = senhaForte(nova);
  if (fraca) return fraca;
  await prisma.usuario.update({ where: { id: u.id }, data: { senhaHash: await hashSenha(nova), trocarSenha: false } });
  await registrarLog({ usuarioId: u.id, acao: "TROCAR_SENHA", entidade: "Usuario", entidadeId: u.id });
  redirect("/");
}
