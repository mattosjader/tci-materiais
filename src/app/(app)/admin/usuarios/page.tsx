import { exigirUsuario } from "@/server/auth";
import { prisma } from "@/server/db";
import { Titulo } from "@/components/ui";
import { FormNovoUsuario, LinhaUsuario } from "./Formularios";

export default async function Usuarios() {
  const u = await exigirUsuario("admin");
  const lista = await prisma.usuario.findMany({ orderBy: [{ ativo: "desc" }, { nome: "asc" }] });
  return (
    <div className="space-y-4">
      <Titulo sub="Perfis: Administrador (tudo, inclusive usuários), Projetos (cria, edita e arquiva projetos), Consulta (só abre, imprime e copia a relação).">
        Usuários
      </Titulo>
      <div className="cartao overflow-x-auto p-0">
        <table className="tabela tabela-cartoes">
          <thead><tr><th>Nome</th><th>E-mail</th><th>Perfil</th><th>Ativo</th><th>Último login</th><th></th></tr></thead>
          <tbody>
            {lista.map((x) => (
              <LinhaUsuario
                key={x.id}
                eu={x.id === u.id}
                usuario={{
                  id: x.id, nome: x.nome, email: x.email, perfil: x.perfil, ativo: x.ativo,
                  ultimoLogin: x.ultimoLogin ? x.ultimoLogin.toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" }) : "—",
                  bloqueado: !!x.bloqueadoAte && x.bloqueadoAte > new Date(), trocarSenha: x.trocarSenha,
                }}
              />
            ))}
          </tbody>
        </table>
      </div>
      <FormNovoUsuario />
    </div>
  );
}
