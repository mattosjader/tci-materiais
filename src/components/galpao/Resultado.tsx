"use client";
// Relação de materiais, amarrações, observações e "Caminhões: cabe ou não cabe?".
import { useState } from "react";
import { Icone } from "@/components/icones";
import DesenhoCarga from "./DesenhoCarga";
import {
  CAMINHOES, amarracoes, avaliar, fmt, linhaVazia, linhas, observacoes, qtdTexto, textoPedidoChat, textoRelacao, tituloGalpao,
  type Calculo, type Galpao,
} from "@/domain/galpao";

async function copiar(texto: string, avisar: (m: string) => void, msg: string) {
  try { await navigator.clipboard.writeText(texto); avisar(msg); } catch { avisar("Não deu para copiar aqui"); }
}

export function Relacao({ S, c, avisar, imprimir, baixarPdf, gerandoPdf }: { S: Galpao; c: Calculo; avisar: (m: string) => void; imprimir: () => void; baixarPdf: () => void; gerandoPdf: boolean }) {
  const [conferidos, setConferidos] = useState<Record<string, boolean>>({});
  return (
    <section className="cartao">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,.9fr)]">
        <div>
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <h2 className="min-w-[14rem] flex-1 text-base font-bold text-tci-azul">Relação - {tituloGalpao(S).replace(/^Galpão/, "galpão")}</h2>
            <div className="nao-imprimir flex shrink-0 flex-wrap gap-2">
              <button type="button" className="btn btn-primario" onClick={baixarPdf} disabled={gerandoPdf} title="Gera o arquivo PDF colorido: relação e desenho de montagem"><Icone nome="baixar" className="h-4 w-4" />{gerandoPdf ? "Gerando PDF..." : "Baixar PDF"}</button>
              <button type="button" className="btn btn-borda" onClick={imprimir} title="Abre a impressão do navegador"><Icone nome="imprimir" className="h-4 w-4" />Imprimir</button>
            </div>
          </div>
          <table className="tabela">
            <thead><tr><th>Q30</th><th className="w-20 text-center">Total</th><th className="nao-imprimir w-14 text-center">OK</th></tr></thead>
            <tbody>
              {linhas(S, c).map(([n, q]) => {
                const vazia = linhaVazia(q);
                return (
                  <tr key={n} className={vazia ? "text-gray-400" : ""}>
                    <td>{n}</td>
                    <td className={`text-center tabular-nums ${vazia ? "" : "font-bold text-gray-900"}`}>{qtdTexto(q)}</td>
                    <td className="nao-imprimir text-center">
                      <input type="checkbox" className="h-[18px] w-[18px] align-middle" aria-label={`ok ${n}`} checked={!!conferidos[n]} onChange={(e) => setConferidos((x) => ({ ...x, [n]: e.target.checked }))} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div>
          <h2 className="mb-2 text-base font-bold text-tci-azul">Amarrações</h2>
          <ul className="list-disc space-y-1 pl-5 text-sm">{amarracoes(S, c).map((a) => <li key={a}>{a}</li>)}</ul>
          <h3 className="mb-1.5 mt-4 text-sm font-bold text-tci-azul">Observações</h3>
          <ul className="list-disc space-y-1 pl-5 text-[13px] text-gray-600">{observacoes(S, c).map((a) => <li key={a}>{a}</li>)}</ul>
          <div className="nao-imprimir mt-4 flex flex-wrap gap-2">
            <button type="button" className="btn btn-borda" onClick={() => copiar(textoRelacao(S, c), avisar, "Relação copiada")}>Copiar relação</button>
            <button type="button" className="btn btn-borda" onClick={() => copiar(textoPedidoChat(S, c), avisar, "Pedido copiado: cole no chat")}>Copiar pedido para o chat</button>
          </div>
        </div>
      </div>
    </section>
  );
}

const COR = { ok: "text-green-700", ap: "text-amber-600", no: "text-red-700" } as const;
const ROTULO = { ok: "Cabe", ap: "Apertado", no: "Não cabe" } as const;

export function Caminhoes({ S, c, escolher }: { S: Galpao; c: Calculo; escolher?: (id: string) => void }) {
  const k = CAMINHOES.find((x) => x.id === S.cam);
  const a = k ? avaliar(S, c, k) : null;
  return (
    <section className="cartao">
      <h2 className="mb-1 text-base font-bold text-tci-azul">Caminhões: cabe ou não cabe?</h2>
      <p className="text-[13px] text-gray-600">Estimativa pelo bloco de torres Q30 (maiores primeiro, distribuídas na largura e na altura) mais o volume das peças menores. A carga 3D detalhada continua sendo feita no chat.</p>
      <div className="my-3 grid grid-cols-2 gap-2 sm:grid-cols-[repeat(auto-fit,minmax(150px,1fr))]">
        {CAMINHOES.map((x) => {
          const av = avaliar(S, c, x);
          return (
            <button key={x.id} type="button" disabled={!escolher} onClick={() => escolher?.(x.id)} aria-pressed={S.cam === x.id}
              className={`rounded-xl border bg-white px-3 py-2 text-left text-sm leading-tight transition disabled:cursor-default ${S.cam === x.id ? "border-2 border-tci-azul bg-[#e8eefb]" : "border-[#cfd8e8] hover:bg-[#f3f6fc]"}`}>
              <span className="font-semibold text-tci-azul">{x.n}</span>
              <small className="block text-xs text-gray-600">{fmt(x.L)} x {fmt(x.W)} x {fmt(x.H)} m</small>
              <small className={`block text-xs font-semibold ${COR[av.st]}`}>{ROTULO[av.st]}</small>
            </button>
          );
        })}
      </div>
      {k && a && (
        <div className="mt-2">
          <div className={`text-lg font-extrabold ${COR[a.st]}`}>{k.n}: {a.msg}</div>
          {a.bloco != null && (<>
            <div className="my-2 flex h-6 overflow-hidden rounded-md bg-[#e7eaee]" role="img" aria-label={`Ocupação estimada: ${fmt(Math.round((a.ocup ?? 0) * 10) / 10)} m de ${fmt(k.L)} m`}>
              <i className="block h-full bg-[#b9c2cc]" style={{ width: Math.min(100, (a.bloco / k.L) * 100) + "%" }} />
              <i className="block h-full bg-[#3D62AE]" style={{ width: Math.max(0, Math.min(100 - Math.min(100, (a.bloco / k.L) * 100), ((a.resto ?? 0) / k.L) * 100)) + "%" }} />
            </div>
            <div className="flex flex-wrap gap-3.5 text-xs text-gray-600">
              <span><b className="mr-1 inline-block h-3 w-3 rounded-sm bg-[#b9c2cc] align-[-2px]" />Bloco de torres Q30</span>
              <span><b className="mr-1 inline-block h-3 w-3 rounded-sm bg-[#3D62AE] align-[-2px]" />Peças menores e lonas</span>
              <span><b className="mr-1 inline-block h-3 w-3 rounded-sm bg-[#e7eaee] align-[-2px]" />Livre</span>
            </div>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-[13px] text-gray-600">
              <li>{a.pcs} torres Q30 em {a.nW} na largura x {a.nH} na altura ({a.ns} posições): bloco de cerca de {fmt(Math.round(a.bloco * 10) / 10)} m na frente</li>
              <li>Peças menores, lonas e diversos: cerca de {fmt(Math.round((a.resto ?? 0) * 10) / 10)} m a mais (volume {fmt(Math.round((a.vol ?? 0) * 100) / 100)} m³, já descontando os vãos atrás das torres mais curtas)</li>
              <li>Comprimento ocupado estimado: {fmt(Math.round((a.ocup ?? 0) * 10) / 10)} m de {fmt(k.L)} m</li>
              <li>Peso parcial (Q30, sleeves, graus, cumeeiras, sapatas, paus de carga e parafusos): cerca de {Math.round(a.peso ?? 0).toLocaleString("pt-BR")} kg</li>
              <li>{k.t === "carroceria" ? "Carroceria: altura de carga até 3 m (máximo 4,5 m do chão)" : "Baú: nada em cima do baú" + (k.id === "b17" ? " (exceto as 8 peças de 9 m)" : "")}</li>
            </ul>
          </>)}
          <div className="mt-4 border-t border-[#e4e9f2] pt-3"><DesenhoCarga S={S} c={c} k={k} /></div>
          <p className="mt-2 text-[13px] text-gray-600">É uma estimativa. Para a carga montada em 3D, use &quot;Copiar pedido para o chat&quot; e cole lá.</p>
        </div>
      )}
    </section>
  );
}
