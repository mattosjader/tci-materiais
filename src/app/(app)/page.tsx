import Link from "next/link";
import { exigirUsuario } from "@/server/auth";
import { listarProjetos } from "@/server/projetos";
import { podeEditarProjeto } from "@/domain/permissoes";
import { Titulo } from "@/components/ui";
import LinhaProjeto from "./projetos/LinhaProjeto";

type Busca = Promise<Record<string, string | string[] | undefined>>;
const texto = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
const dataBR = (iso: string | null) => (iso ? iso.split("-").reverse().join("/") : "—");

export default async function Projetos({ searchParams }: { searchParams: Busca }) {
  const u = await exigirUsuario("projetos");
  const sp = await searchParams;
  const busca = texto(sp.busca).slice(0, 80);
  const arquivados = texto(sp.arquivados) === "1";
  const lista = await listarProjetos(busca, arquivados);
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <Titulo sub="Galpões Q30: relação de materiais, amarrações, 3D e caminhão. Tudo salvo na nuvem para a equipe toda.">Projetos de galpão</Titulo>
        {podeEditarProjeto(u) && <Link href="/projetos/novo" className="btn btn-amarelo">+ Novo projeto</Link>}
      </div>
      <form className="filtros flex flex-wrap items-end gap-2" role="search">
        <label className="text-sm"><span className="rotulo">Buscar</span><input type="search" name="busca" defaultValue={busca} placeholder="Projeto, local ou medida" className="campo w-64" /></label>
        <label className="text-sm"><span className="rotulo">Mostrar</span>
          <select name="arquivados" defaultValue={arquivados ? "1" : ""} className="campo"><option value="">Em uso</option><option value="1">Arquivados</option></select>
        </label>
        <button className="btn btn-primario">Filtrar</button>
      </form>
      {lista.length === 0 ? (
        <div className="cartao text-sm text-gray-600">
          {busca || arquivados ? "Nenhum projeto encontrado com esse filtro." : podeEditarProjeto(u) ? <>Nenhum projeto ainda. Clique em <b>+ Novo projeto</b> para montar o primeiro galpão.</> : "Nenhum projeto ainda."}
        </div>
      ) : (
        <div className="cartao overflow-x-auto p-0">
          <table className="tabela tabela-cartoes">
            <thead><tr><th>Projeto</th><th>Local</th><th className="text-center">Data do evento</th><th>Galpão</th><th>Atualizado</th></tr></thead>
            <tbody>
              {lista.map((p) => (
                <LinhaProjeto key={p.id} href={`/projetos/${p.id}`} celulas={[
                  p.nome, p.local ?? "—", dataBR(p.dataEvento), p.resumo,
                  p.atualizadoEm.toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo", dateStyle: "short", timeStyle: "short" }) + (p.alteradoPor ? ` · ${p.alteradoPor}` : ""),
                ]} />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
