"use client";
// Moldura do desenho 3D: carrega o three.js só no navegador e redesenha quando as medidas do galpão mudam.
import { useEffect, useRef, useState } from "react";
import type { Galpao } from "@/domain/galpao";
import type { Cena3D } from "./motor3d";

const VISTAS = [["3d", "3D"], ["fr", "Frente"], ["la", "Lateral"], ["to", "Topo"]] as const;

/** Só o que muda o desenho (fechamentos e amarrações não mudam). */
const chaveDesenho = (S: Galpao) => JSON.stringify([S.larg, S.nG, S.nP, S.meia, S.ligG, S.ligP, S.colComp]);

export default function Galpao3D({ S, pronto, cenaRef }: { S: Galpao; pronto: boolean; cenaRef?: React.MutableRefObject<Cena3D | null> }) {
  const caixa = useRef<HTMLDivElement>(null);
  const cena = useRef<Cena3D | null>(null);
  const [falhou, setFalhou] = useState(false);
  const [carregado, setCarregado] = useState(false);
  const [medida, setMedida] = useState("");
  const [lona, setLona] = useState(true);
  const chave = chaveDesenho(S);
  const atual = useRef(S);
  atual.current = S;

  useEffect(() => {
    let vivo = true;
    import("./motor3d")
      .then((m) => { if (vivo && caixa.current) { cena.current = m.criarCena(caixa.current); if (cenaRef) cenaRef.current = cena.current; setCarregado(true); } })
      .catch((e) => { console.error(e); if (vivo) setFalhou(true); });
    return () => { vivo = false; cena.current?.destruir(); cena.current = null; if (cenaRef) cenaRef.current = null; };
  }, [cenaRef]);

  useEffect(() => {
    if (!carregado || !cena.current) return;
    try {
      if (pronto) setMedida(cena.current.montar(atual.current));
      else { cena.current.limpar(); setMedida(""); }
    } catch (e) { console.error(e); setFalhou(true); }
  }, [carregado, pronto, chave]);

  const trocarLona = () => { const v = !lona; setLona(v); cena.current?.lona(v); };

  return (
    <section className="cartao overflow-hidden p-0">
      <div ref={caixa} className="relative h-[min(48vh,420px)] touch-pan-y overflow-hidden bg-[#e9edf1] md:h-[min(62vh,560px)] [&>canvas]:absolute [&>canvas]:inset-0 [&>canvas]:h-full [&>canvas]:w-full">
        {(falhou || !pronto) && (
          <div className="absolute inset-0 z-10 grid place-items-center p-5 text-center text-sm text-gray-600">
            {falhou
              ? "O 3D não carregou neste aparelho (precisa de um navegador como Chrome, Edge ou Safari). A relação e os caminhões funcionam normalmente."
              : <span>Responda os passos ao lado.<br />O galpão montado aparece aqui depois do OK nas amarrações.</span>}
          </div>
        )}
      </div>
      <div className="nao-imprimir flex flex-wrap items-center gap-2 border-t border-[#e4e9f2] px-3 py-2.5">
        <span className="text-xs text-gray-600">Vista:</span>
        {VISTAS.map(([k, n]) => <button key={k} type="button" className="chip" disabled={!pronto || falhou} onClick={() => cena.current?.vista(k)}>{n}</button>)}
        <button type="button" className="chip" aria-pressed={lona} disabled={!pronto || falhou} onClick={trocarLona}>{lona ? "Lona: aparecendo" : "Lona: escondida"}</button>
        {medida && <span className="text-xs text-gray-600 md:ml-auto">{medida}</span>}
      </div>
    </section>
  );
}
