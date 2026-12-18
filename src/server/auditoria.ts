import type { Prisma, PrismaClient } from "@prisma/client";
import { prisma } from "./db";

type Tx = PrismaClient | Prisma.TransactionClient;

export interface EntradaLog {
  usuarioId: number | null;
  acao: string;
  entidade: string;
  entidadeId?: string | number | null;
  antes?: unknown;
  depois?: unknown;
  motivo?: string | null;
}

export async function registrarLog(e: EntradaLog, tx: Tx = prisma) {
  await tx.logAuditoria.create({
    data: {
      usuarioId: e.usuarioId,
      acao: e.acao,
      entidade: e.entidade,
      entidadeId: e.entidadeId == null ? null : String(e.entidadeId),
      antes: e.antes === undefined ? null : JSON.stringify(e.antes),
      depois: e.depois === undefined ? null : JSON.stringify(e.depois),
      motivo: e.motivo ?? null,
    },
  });
}
