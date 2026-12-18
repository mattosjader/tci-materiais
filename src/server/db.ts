// Banco de dados. Na nuvem: PostgreSQL do Neon (DATABASE_URL). No computador: PGlite, o mesmo
// PostgreSQL guardado numa pasta (TCI_DADOS, padrão "dados"), sem instalar nada.
import { mkdirSync } from "node:fs";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { PGlite } from "@electric-sql/pglite";
import { PrismaPGlite } from "pglite-prisma-adapter";

export const naNuvem = () => /^postgres(ql)?:\/\//.test(process.env.DATABASE_URL ?? "");

/** `pasta`: onde fica o banco local ("memory://" nos testes). Sem ela, segue as variáveis de ambiente. */
export function criarBanco(pasta?: string): PrismaClient {
  if (!pasta && naNuvem()) return new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL, max: 5 }) });
  if (!pasta && process.env.TCI_MODO === "producao") throw new Error("DATABASE_URL não configurada: sem ela os dados se perderiam a cada reinício.");
  const onde = pasta ?? process.env.TCI_DADOS ?? "dados";
  if (!onde.startsWith("memory://")) mkdirSync(onde, { recursive: true });
  return new PrismaClient({ adapter: new PrismaPGlite(new PGlite(onde)) });
}

const g = globalThis as unknown as { __tciPrisma?: PrismaClient };

// Só abre o banco no primeiro uso (a montagem do site carrega este arquivo sem precisar de banco).
export const prisma = new Proxy({} as PrismaClient, {
  get(_alvo, nome) {
    const c = (g.__tciPrisma ??= criarBanco());
    const v = Reflect.get(c, nome);
    return typeof v === "function" ? v.bind(c) : v;
  },
});

/** Uma gravação de cada vez, mesmo com vários computadores. Solta sozinha no fim da transação. */
export const TRAVA = "SELECT 1 AS ok FROM (SELECT pg_advisory_xact_lock(7002)) t";
