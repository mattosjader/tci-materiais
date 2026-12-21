"use client";
// Folha impressa / PDF do projeto: 1) relação, amarrações e observações; 2 a 4) desenho técnico de montagem
// (frente, lateral e planta, uma por folha, com cotas). Só aparece na impressão (ver .folha-impressao no CSS).
import { createPortal } from "react-dom";
import Logo from "@/components/Logo";
import {
  CAMINHOES, amarracoes, fmt, linhas, observacoes, tituloGalpao, type Calculo, type Galpao,
} from "@/domain/galpao";
import { VistaFrente, VistaLateral, VistaPlanta, geometria, cotaTxt } from "./DesenhoTecnico";

export interface InfoProjeto { nome: string; local: string; dataEvento: string; observacao: string }

const dataBR = (iso: string) => (iso ? iso.split("-").reverse().join("/") : "—");

function Cabecalho({ titulo, info, S }: { titulo: string; info: InfoProjeto; S: Galpao }) {
  return (
    <header className="mb-3 flex items-center gap-4 border-b-2 border-tci-azul pb-2">
      <Logo largura={130} />
      <div className="min-w-0 flex-1">
        <div className="text-[15pt] font-extrabold uppercase tracking-wide text-tci-azul">{titulo}</div>
        <div className="text-[10pt] font-semibold">{info.nome || "Projeto sem nome"} · {tituloGalpao(S)}</div>
      </div>
      <div className="text-right text-[8pt] text-gray-600">TCI Materiais<br />Impresso em {new Date().toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" })}</div>
    </header>
  );
}

function Vista({ titulo, detalhe, children }: { titulo: string; detalhe: string; children: React.ReactNode }) {
  return (
    <figure className="flex min-h-0 flex-col rounded border border-gray-300 p-1.5">
      <figcaption className="mb-1 text-[9pt]"><b className="text-tci-azul">{titulo}</b> <span className="text-gray-600">· {detalhe}</span></figcaption>
      <div className="min-h-0 flex-1">{children}</div>
    </figure>
  );
}

export default function FolhaImpressao({ info, S, c }: { info: InfoProjeto; S: Galpao; c: Calculo }) {
  const itens = linhas(S, c).filter(([, q]) => q && q !== "-");
  const metade = Math.ceil(itens.length / 2);
  const colunas = [itens.slice(0, metade), itens.slice(metade)];
  const k = CAMINHOES.find((x) => x.id === S.cam);
  const g = geometria(S);
  const obs = observacoes(S, c);

  return createPortal(
    <div className="folha-impressao text-[10pt] text-black">
      {/* ---------------- Página 1: relação ---------------- */}
      <section className="pagina-relacao">
        <Cabecalho titulo="Relação de materiais" info={info} S={S} />
        <table className="mb-3 w-full border-collapse text-[9pt]">
          <tbody>
            <tr>
              <td className="border border-gray-400 px-2 py-1"><b>Projeto:</b> {info.nome || "—"}</td>
              <td className="border border-gray-400 px-2 py-1"><b>Local:</b> {info.local || "—"}</td>
              <td className="border border-gray-400 px-2 py-1"><b>Data do evento:</b> {dataBR(info.dataEvento)}</td>
            </tr>
            <tr>
              <td className="border border-gray-400 px-2 py-1"><b>Galpão:</b> {tituloGalpao(S).replace(/^Galpão /, "")}</td>
              <td className="border border-gray-400 px-2 py-1"><b>Composição:</b> {obs[0]}</td>
              <td className="border border-gray-400 px-2 py-1"><b>Caminhão:</b> {k ? k.n : "—"}</td>
            </tr>
          </tbody>
        </table>
        <div className="grid grid-cols-2 gap-3">
          {colunas.map((col, i) => (
            <table key={i} className="tabela-impressa w-full self-start border-collapse">
              <thead><tr><th className="text-left">Material</th><th className="w-16 text-center">Qtd.</th><th className="w-10 text-center">OK</th></tr></thead>
              <tbody>
                {col.map(([n, q]) => (
                  <tr key={n}><td>{n}</td><td className="text-center font-bold tabular-nums">{typeof q === "number" ? (q < 10 ? "0" + q : q) : q}</td><td className="text-center"><span className="caixa" /></td></tr>
                ))}
              </tbody>
            </table>
          ))}
        </div>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <div className="rounded border border-gray-400 p-2">
            <h2 className="mb-1 text-[10pt] font-bold uppercase text-tci-azul">Amarrações</h2>
            <ul className="list-disc space-y-0.5 pl-4 text-[9pt]">{amarracoes(S, c).map((a) => <li key={a}>{a}</li>)}</ul>
          </div>
          <div className="rounded border border-gray-400 p-2">
            <h2 className="mb-1 text-[10pt] font-bold uppercase text-tci-azul">Observações gerais</h2>
            <ul className="list-disc space-y-0.5 pl-4 text-[9pt]">{obs.map((a) => <li key={a}>{a}</li>)}</ul>
            {info.observacao && <p className="mt-1.5 whitespace-pre-line border-t border-gray-300 pt-1 text-[9pt]"><b>Do projeto:</b> {info.observacao}</p>}
          </div>
        </div>
      </section>

      {/* ---------------- Páginas 2 a 4: desenho de montagem, uma vista por folha ---------------- */}
      {[
        ["Frente", `meia tesoura ${S.meia.map(fmt).join(" + ")} m · coluna ${S.colComp.map(fmt).join(" + ")} m · eixo das colunas ${cotaTxt(2 * g.Xs)} m`, <VistaFrente key="f" S={S} />],
        ["Lateral", `${g.vaos.length} vãos · ligações ${S.ligG.map(fmt).join(" + ")} m · comprimento ${cotaTxt(g.L)} m`, <VistaLateral key="l" S={S} />],
        ["Planta (vista de cima)", `${cotaTxt(2 * g.Xs)} m (eixo) × ${cotaTxt(g.L)} m · ${c.nT} tesouras, ${c.cols} colunas`, <VistaPlanta key="p" S={S} />],
      ].map(([titulo, detalhe, vista], n) => (
        <section key={n} className="pagina-desenho">
          <Cabecalho titulo={`Desenho de montagem ${n + 1}/3 · ${titulo}`} info={info} S={S} />
          <div className="desenhos grid"><Vista titulo={titulo as string} detalhe={detalhe as string}>{vista}</Vista></div>
          <p className="mt-1.5 flex flex-wrap items-center gap-x-5 gap-y-1 text-[8.5pt] text-gray-700">
            <span className="font-bold text-tci-azul">Como ler:</span>
            <span>medidas em metros, de eixo a eixo</span>
            <span><span className="mr-1 inline-grid h-4 w-4 place-items-center rounded-full border border-tci-azul bg-[#F5B800] align-middle text-[6pt] font-bold text-tci-azul">T1</span>tesoura 1 = a da frente</span>
            <span><span className="mr-1 inline-block h-2.5 w-4 border border-tci-azul bg-[#dde5f3] align-middle" />conexões (sleeve, cumeeira)</span>
            <span><span className="mr-1 inline-block h-2.5 w-4 bg-tci-azul align-middle" />sapata e pau de carga</span>
          </p>
        </section>
      ))}

    </div>,
    document.body,
  );
}
