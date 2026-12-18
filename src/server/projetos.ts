import "server-only";
import { prisma } from "./db";

export interface ItemLista {
  id: number; nome: string; local: string | null; dataEvento: string | null; resumo: string; arquivado: boolean;
  atualizadoEm: Date; alteradoPor: string | null;
}

/** Projetos para a lista, mais recentes primeiro. `busca` procura no nome, local e resumo. */
export async function listarProjetos(busca: string, arquivados: boolean): Promise<ItemLista[]> {
  const termo = busca.trim();
  const linhas = await prisma.projeto.findMany({
    where: {
      arquivado: arquivados,
      ...(termo ? { OR: ["nome", "local", "resumo", "observacao"].map((c) => ({ [c]: { contains: termo, mode: "insensitive" as const } })) } : {}),
    },
    orderBy: { atualizadoEm: "desc" },
    take: 300,
    select: { id: true, nome: true, local: true, dataEvento: true, resumo: true, arquivado: true, atualizadoEm: true, alteradoPor: { select: { nome: true } } },
  });
  return linhas.map(({ alteradoPor, ...p }) => ({ ...p, alteradoPor: alteradoPor?.nome ?? null }));
}

export async function lerProjeto(id: number) {
  if (!Number.isInteger(id) || id < 1) return null;
  return prisma.projeto.findUnique({
    where: { id },
    include: { criadoPor: { select: { nome: true } }, alteradoPor: { select: { nome: true } } },
  });
}
