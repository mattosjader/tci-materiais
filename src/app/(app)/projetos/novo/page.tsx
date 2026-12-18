import { redirect } from "next/navigation";
import { exigirUsuario } from "@/server/auth";
import { podeEditarProjeto } from "@/domain/permissoes";
import { projetoNovo } from "@/domain/galpao";
import { Titulo } from "@/components/ui";
import EditorProjeto from "@/components/galpao/EditorProjeto";

export default async function NovoProjeto() {
  const u = await exigirUsuario("projetos");
  if (!podeEditarProjeto(u)) redirect("/sem-permissao");
  return (
    <div>
      <Titulo sub="Dê um nome, responda os passos e salve. Depois de salvo, a equipe toda vê o projeto.">Novo projeto de galpão</Titulo>
      <EditorProjeto podeEditar projeto={{ nome: "", local: "", dataEvento: "", observacao: "", dados: JSON.stringify(projetoNovo()) }} />
    </div>
  );
}
