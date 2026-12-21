"use client";
// Folha impressa / PDF do projeto: 1) relação, amarrações e observações; 2) desenho de montagem (topo, frente,
// lateral, sem lona). Só aparece na impressão (ver .folha-impressao no CSS).
import { createPortal } from "react-dom";
import Logo from "@/components/Logo";
import {
  CAMINHOES, amarracoes, fmt, linhas, observacoes, tituloGalpao, type Calculo, type Galpao,
} from "@/domain/galpao";
import type { Fotos } from "./motor3d";

export interface InfoProjeto { nome: string; local: string; dataEvento: string; observacao: string }

/** Tamanho das fotos (px), na proporção do espaço de cada uma na página deitada. */
export const TAMANHO_FOTOS = { topo: [1600, 850], frente: [1170, 850], lateral: [2800, 720] } as const;

const m1 = (n: number) => fmt(Math.round(n * 100) / 100);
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

function Foto({ src, titulo, detalhe }: { src?: string; titulo: string; detalhe: string }) {
  return (
    <figure className="flex min-h-0 flex-col rounded border border-gray-300 p-1.5">
      <figcaption className="mb-1 text-[9pt]"><b className="text-tci-azul">{titulo}</b> <span className="text-gray-600">· {detalhe}</span></figcaption>
      {src
        // eslint-disable-next-line @next/next/no-img-element
        ? <img src={src} alt={titulo} className="min-h-0 w-full flex-1 object-contain" />
        : <div className="grid flex-1 place-items-center text-[9pt] text-gray-500">Desenho indisponível neste aparelho</div>}
    </figure>
  );
}

export default function FolhaImpressao({ info, S, c, fotos }: { info: InfoProjeto; S: Galpao; c: Calculo; fotos: Fotos | null }) {
  const itens = linhas(S, c).filter(([, q]) => q && q !== "-");
  const metade = Math.ceil(itens.length / 2);
  const colunas = [itens.slice(0, metade), itens.slice(metade)];
  const k = CAMINHOES.find((x) => x.id === S.cam);
  const d = fotos?.dim;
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

      {/* ---------------- Página 2: desenho ---------------- */}
      <section className="pagina-desenho">
        <Cabecalho titulo="Desenho de montagem (sem lona)" info={info} S={S} />
        <div className="desenhos grid grid-cols-[1.37fr_1fr] grid-rows-[1.15fr_1fr] gap-2">
          <Foto src={fotos?.topo} titulo="Vista superior (de cima)" detalhe={d ? `${m1(d.W)} m (eixo das colunas) × ${m1(d.L)} m · ${c.nT} tesouras, ${c.cols} colunas` : ""} />
          <Foto src={fotos?.frente} titulo="Frente" detalhe={d ? `largura ${m1(d.W)} m · cumeeira a ${m1(Math.round(d.H * 10) / 10)} m · meia tesoura ${S.meia.map(fmt).join(" + ")} m` : ""} />
          <div className="col-span-2 grid min-h-0"><Foto src={fotos?.lateral} titulo="Lateral" detalhe={d ? `comprimento ${m1(d.L)} m · coluna ${S.colH} m (${S.colComp.map(fmt).join(" + ")} m)` : ""} /></div>
        </div>
        <p className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[8.5pt] text-gray-700">
          <span className="font-bold text-tci-azul">Como ler:</span>
          <span><span className="mr-1 inline-block h-2.5 w-2.5 rounded-full border-2 border-tci-azul bg-[#F5B800] align-middle" />ponto amarelo = peça indicada</span>
          <span><span className="mr-1 inline-block rounded bg-tci-azul px-1 text-[7pt] font-semibold text-white">Nome</span>caixa azul = nome e tamanho da peça</span>
          <span><span className="mr-1 inline-block rounded bg-[#F5B800] px-1 text-[7pt] font-bold text-tci-azul">T1</span>tesoura 1 = a da frente</span>
          <span><span className="mr-1 font-bold text-[#B42318]">↔</span>vermelho = medida</span>
        </p>
      </section>

    </div>,
    document.body,
  );
}
