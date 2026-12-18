import { notFound } from "next/navigation";
import { exigirUsuario } from "@/server/auth";
import { lerProjeto } from "@/server/projetos";
import { podeEditarProjeto } from "@/domain/permissoes";
import { Titulo } from "@/components/ui";
import EditorProjeto from "@/components/galpao/EditorProjeto";
import { arquivarProjeto, duplicarProjeto } from "../acoes";

const quando = (d: Date) => d.toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo", dateStyle: "short", timeStyle: "short" });

export default async function Projeto({ params }: { params: Promise<{ id: string }> }) {
  const u = await exigirUsuario("projetos");
  const p = await lerProjeto(Number((await params).id));
  if (!p) notFound();
  const editar = podeEditarProjeto(u);
  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <Titulo sub={<>Criado em {quando(p.criadoEm)}{p.criadoPor && ` por ${p.criadoPor.nome}`} · última alteração em {quando(p.atualizadoEm)}{p.alteradoPor && ` por ${p.alteradoPor.nome}`}{p.arquivado && " · ARQUIVADO"}</>}>
          {p.nome}
        </Titulo>
        {editar && (
          <div className="nao-imprimir flex flex-wrap gap-2">
            <form action={duplicarProjeto.bind(null, p.id)}><button className="btn btn-borda" title="Começa um projeto novo com as mesmas respostas">Duplicar</button></form>
            <form action={arquivarProjeto.bind(null, p.id, !p.arquivado)}><button className="btn btn-borda">{p.arquivado ? "Desarquivar" : "Arquivar"}</button></form>
          </div>
        )}
      </div>
      <EditorProjeto key={p.id} podeEditar={editar && !p.arquivado}
        projeto={{ id: p.id, versao: p.versao, nome: p.nome, local: p.local ?? "", dataEvento: p.dataEvento ?? "", observacao: p.observacao ?? "", dados: p.dados }} />
    </div>
  );
}
