// Matriz de permissões — regra pura, aplicada no servidor.
// ADMIN: tudo, inclusive usuários. PROJETOS: cria, edita e arquiva projetos. CONSULTA: só abre, imprime e copia.

export const PERFIS = ["ADMIN", "PROJETOS", "CONSULTA"] as const;
export type Perfil = (typeof PERFIS)[number];
export const NOME_PERFIL: Record<Perfil, string> = { ADMIN: "Administrador", PROJETOS: "Projetos", CONSULTA: "Consulta" };

export interface Ator {
  id: number;
  perfil: Perfil;
}

export type Tela = "projetos" | "admin";

const TELAS: Record<Tela, Perfil[]> = {
  projetos: ["ADMIN", "PROJETOS", "CONSULTA"],
  admin: ["ADMIN"],
};

export function podeVerTela(a: Ator, t: Tela): boolean {
  return TELAS[t].includes(a.perfil);
}

export function podeEditarProjeto(a: Ator): boolean {
  return a.perfil === "ADMIN" || a.perfil === "PROJETOS";
}

export function podeAdministrar(a: Ator): boolean {
  return a.perfil === "ADMIN";
}
