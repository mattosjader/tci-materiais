"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { Icone } from "./icones";
import { confirmarSaida, estaVoltando, gravarEstado, lerEstado, ligarNavegacao, marcarNaoSalvo, nomeTela, telaAberta, telaAcima, temNaoSalvo, voltarOuSubir } from "@/domain/navegacao";

/** Botão "Voltar" do topo: aparece em todas as telas e leva para a tela anterior (com filtros e posição). */
export function Voltar() {
  const caminho = usePathname();
  const busca = useSearchParams().toString();
  const router = useRouter();
  const url = busca ? `${caminho}?${busca}` : caminho;
  const [anterior, setAnterior] = useState<string | null>(null);

  useEffect(() => ligarNavegacao(), []);
  useEffect(() => { setAnterior(telaAberta(url)); }, [url, caminho]);
  // Links do menu e das telas também perguntam antes de perder o que foi digitado
  useEffect(() => {
    const clique = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.target === "_blank" || a.hasAttribute("download") || e.ctrlKey || e.metaKey || e.button !== 0) return;
      if (!confirmarSaida()) { e.preventDefault(); e.stopPropagation(); }
    };
    const fechar = (e: BeforeUnloadEvent) => { if (temNaoSalvo()) e.preventDefault(); };
    document.addEventListener("click", clique, true);
    window.addEventListener("beforeunload", fechar);
    return () => { document.removeEventListener("click", clique, true); window.removeEventListener("beforeunload", fechar); };
  }, []);

  const destino = anterior ?? telaAcima(url);
  if (!destino) return null;
  const nome = nomeTela(destino);
  return (
    <button type="button" className="btn btn-borda py-1" title={`Voltar para ${nome}`} aria-label={`Voltar para ${nome}`}
      onClick={() => { if (!confirmarSaida()) return; voltarOuSubir(router.push); }}>
      <Icone nome="seta_esq" className="w-4 h-4" /> Voltar <span className="hidden md:inline font-normal">para {nome}</span>
    </button>
  );
}

/** Como useState, mas lembra o valor quando a pessoa volta para a tela. Entrando pelo menu, começa limpo. */
export function useGuardado<T>(chave: string, inicial: T | (() => T)) {
  const [valor, setValor] = useState<T>(() => {
    const padrao = typeof inicial === "function" ? (inicial as () => T)() : inicial;
    return typeof window !== "undefined" && estaVoltando() ? lerEstado(chave, padrao) : padrao;
  });
  useEffect(() => { gravarEstado(chave, valor); }, [chave, valor]);
  return [valor, setValor] as const;
}

/** Lembra a posição da rolagem de uma lista com barra própria. Use no elemento que rola. */
export function useRolagem(chave: string) {
  const [inicio] = useState(() => ({ y: typeof window !== "undefined" && estaVoltando() ? lerEstado(`lista:${chave}`, 0) : 0 }));
  return useCallback((el: HTMLDivElement | null) => {
    if (!el) return;
    if (inicio.y) { el.scrollTop = inicio.y; inicio.y = 0; } // só na chegada
    const rolou = () => gravarEstado(`lista:${chave}`, el.scrollTop);
    el.addEventListener("scroll", rolou, { passive: true });
    return () => { rolou(); el.removeEventListener("scroll", rolou); };
  }, [chave, inicio]);
}

/** Avisa antes de sair da tela com dados digitados e não salvos. */
export function useAvisoNaoSalvo(mudou: boolean) {
  const [id] = useState(() => Symbol("formulario"));
  useEffect(() => { marcarNaoSalvo(id, mudou); return () => marcarNaoSalvo(id, false); }, [id, mudou]);
}
