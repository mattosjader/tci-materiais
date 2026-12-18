// Prepara o banco quando o sistema sobe: cria/atualiza as tabelas e a carga inicial. Pode rodar quantas vezes quiser.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { registrarLog } from "./auditoria";
import { prisma as padrao, TRAVA } from "./db";

export async function prepararBanco(db: PrismaClient = padrao) {
  await db.$executeRawUnsafe('CREATE TABLE IF NOT EXISTS "_versoes" (arquivo TEXT PRIMARY KEY, em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP)');
  const pasta = join(process.cwd(), "prisma", "sql");
  const arquivos = readdirSync(pasta).filter((f) => f.endsWith(".sql")).sort();
  await db.$transaction(async (tx) => {
    await tx.$queryRawUnsafe(TRAVA);
    const feitos = new Set((await tx.$queryRawUnsafe<{ arquivo: string }[]>('SELECT arquivo FROM "_versoes"')).map((r) => r.arquivo));
    for (const arq of arquivos.filter((a) => !feitos.has(a))) {
      const comandos = readFileSync(join(pasta, arq), "utf8").replace(/^--.*$/gm, "").split(/;\s*(?:\r?\n|$)/).map((s) => s.trim()).filter(Boolean);
      for (const c of comandos) await tx.$executeRawUnsafe(c);
      await tx.$executeRawUnsafe('INSERT INTO "_versoes" (arquivo) VALUES ($1)', arq);
    }
  }, { timeout: 120_000, maxWait: 60_000 });

  // Primeiro acesso: só cria o administrador quando ainda não existe ninguém. A senha provisória vem de TCI_ADMIN_SENHA.
  if ((await db.usuario.count()) === 0) {
    const senha = process.env.TCI_ADMIN_SENHA;
    if (!senha) console.warn("[inicio] Nenhum usuário no banco. Defina TCI_ADMIN_SENHA para criar o usuário admin.");
    else {
      await db.usuario.createMany({
        data: [{ nome: "Administrador", email: "admin", perfil: "ADMIN", senhaHash: await bcrypt.hash(senha, 12), trocarSenha: true }],
        skipDuplicates: true,
      });
    }
  }
  await recuperarAdmin(db);
}

/**
 * Recuperação de acesso: o dono do site põe uma senha provisória em TCI_ADMIN_REDEFINIR (painel do Render) e o admin
 * volta a entrar com ela, sendo obrigado a trocar. Cada valor vale uma única vez: reiniciar o site não repete a troca.
 */
async function recuperarAdmin(db: PrismaClient) {
  const senha = process.env.TCI_ADMIN_REDEFINIR?.trim();
  if (!senha) return;
  if (senha.length < 10 || !/[A-Za-z]/.test(senha) || !/\d/.test(senha)) {
    console.warn("[inicio] TCI_ADMIN_REDEFINIR ignorada: use pelo menos 10 caracteres, com letras e números.");
    return;
  }
  const marca = "senha-admin:";
  await db.$transaction(async (tx) => {
    await tx.$queryRawUnsafe(TRAVA);
    const usadas = await tx.$queryRawUnsafe<{ arquivo: string }[]>(`SELECT arquivo FROM "_versoes" WHERE arquivo LIKE '${marca}%'`);
    for (const u of usadas) if (await bcrypt.compare(senha, u.arquivo.slice(marca.length))) return;
    const adm = (await tx.usuario.findUnique({ where: { email: "admin" } })) ?? (await tx.usuario.findFirst({ where: { perfil: "ADMIN" }, orderBy: { id: "asc" } }));
    if (!adm || adm.perfil !== "ADMIN") { console.warn("[inicio] TCI_ADMIN_REDEFINIR ignorada: administrador não encontrado."); return; }
    const senhaHash = await bcrypt.hash(senha, 12);
    await tx.usuario.update({ where: { id: adm.id }, data: { senhaHash, trocarSenha: true, ativo: true, tentativasFalhas: 0, bloqueadoAte: null } });
    await tx.sessao.deleteMany({ where: { usuarioId: adm.id } });
    await registrarLog({ usuarioId: null, acao: "REDEFINIR_SENHA", entidade: "Usuario", entidadeId: adm.id, motivo: "Recuperação pelo painel do servidor" }, tx);
    await tx.$executeRawUnsafe('INSERT INTO "_versoes" (arquivo) VALUES ($1)', marca + senhaHash);
    console.warn("[inicio] Senha do administrador redefinida. Já pode apagar TCI_ADMIN_REDEFINIR.");
  }, { timeout: 60_000, maxWait: 60_000 });
}
