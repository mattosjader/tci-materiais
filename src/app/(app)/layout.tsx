import Shell, { type ItemMenu } from "@/components/Shell";
import { exigirUsuario } from "@/server/auth";
import { NOME_PERFIL, podeEditarProjeto, podeVerTela, type Tela } from "@/domain/permissoes";
import { acaoLogout } from "../login/acoes";

const ITENS: (ItemMenu & { tela: Tela; editor?: boolean })[] = [
  { href: "/", rotulo: "Projetos", icone: "os", tela: "projetos" },
  { href: "/projetos/novo", rotulo: "Novo projeto", icone: "check", tela: "projetos", editor: true },
  { href: "/admin", rotulo: "Configurações", icone: "configuracoes", grupo: "Gestão", tela: "admin" },
];

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const u = await exigirUsuario();
  const itens = ITENS.filter((i) => podeVerTela(u, i.tela) && (!i.editor || podeEditarProjeto(u))).map(({ href, rotulo, icone, grupo }) => ({ href, rotulo, icone, grupo }));
  return (
    <Shell itens={itens} usuario={u.nome} perfil={NOME_PERFIL[u.perfil] ?? u.perfil} sair={acaoLogout}>
      {children}
    </Shell>
  );
}
