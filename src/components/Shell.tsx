"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import Logo from "./Logo";
import { Icone, type NomeIcone } from "./icones";
import { Voltar } from "./Navegacao";
import { confirmarSaida } from "@/domain/navegacao";

export interface ItemMenu { href: string; rotulo: string; icone: NomeIcone; grupo?: string; badge?: number }

export default function Shell({ itens, usuario, perfil, sair, children }: {
  itens: ItemMenu[]; usuario: string; perfil: string; sair: () => Promise<void>; children: React.ReactNode;
}) {
  const caminho = usePathname();
  const [aberto, setAberto] = useState(false);
  const [recolhido, setRecolhido] = useState(false);
  const [animar, setAnimar] = useState(false); // só anima quando a pessoa clica
  useEffect(() => { try { setRecolhido(localStorage.getItem("tci-materiais-menu") === "recolhido"); } catch { /* ignora */ } }, []);
  useEffect(() => setAberto(false), [caminho]);
  const alternarMenu = () => { setAnimar(true); setRecolhido((r) => { try { localStorage.setItem("tci-materiais-menu", r ? "aberto" : "recolhido"); } catch { /* ignora */ } return !r; }); };
  const curto = recolhido && !aberto; // no celular o menu abre por cima e fica sempre completo
  const ativo = (href: string) => (href === "/" ? caminho === "/" : caminho.startsWith(href));
  let grupoAnterior: string | undefined;

  return (
    <div className="flex min-h-screen">
      <aside className={`nao-imprimir oculto-apresentacao lateral-tci fixed top-0 z-40 flex h-dvh w-64 shrink-0 flex-col text-white lg:sticky ${curto ? "recolhido lg:w-[76px]" : ""} ${animar ? "transition-[width,transform] duration-200" : "transition-transform"} ${aberto ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}>
        <div className={`barra-tci border-b border-white/20 ${curto ? "grid place-items-center p-3" : "px-5 pb-4 pt-5"}`}>
          <button type="button" className="logo-menu cursor-pointer rounded-xl" onClick={() => (aberto ? setAberto(false) : alternarMenu())} aria-expanded={!curto}
            aria-label={curto ? "Clique no sol para expandir o menu" : "Clique no logo para recolher o menu"} title={curto ? "Expandir menu" : "Recolher menu"}>
            {curto ? <Logo claro soSol largura={46} /> : <Logo claro slogan largura={184} />}
          </button>
          {!curto && <div className="mt-3 text-xs font-semibold tracking-wide">TCI MATERIAIS</div>}
        </div>
        <nav className="flex-1 overflow-y-auto py-3" aria-label="Menu principal">
          {itens.map((item) => {
            const cabecalho = item.grupo && item.grupo !== grupoAnterior ? item.grupo : null;
            grupoAnterior = item.grupo;
            return (
              <div key={item.href}>
                {cabecalho && curto && <div className="mx-4 my-2 border-t border-white/25" />}
                {cabecalho && !curto && <div className="px-5 pb-1 pt-4 text-[10px] uppercase tracking-wider text-white/70">{cabecalho}</div>}
                <Link href={item.href} onClick={() => setAberto(false)} aria-current={ativo(item.href) ? "page" : undefined} className="menu-tci" title={curto ? item.rotulo : undefined} aria-label={item.rotulo}>
                  <span className="icone"><Icone nome={item.icone} className="h-[17px] w-[17px]" /></span>
                  {!curto && <span className="flex-1">{item.rotulo}</span>}
                  {!!item.badge && <span className="badge" aria-label={`${item.badge} não lido(s)`}>{item.badge}</span>}
                </Link>
              </div>
            );
          })}
        </nav>
        {!curto && <Link href="/novidades" className="border-t border-white/10 px-5 py-2 text-[11px] text-white/70 hover:text-white hover:underline">Versão {process.env.NEXT_PUBLIC_VERSAO} · Novidades · Instalar app</Link>}
      </aside>
      {aberto && <div className="fixed inset-0 z-30 bg-black/40 lg:hidden" onClick={() => setAberto(false)} />}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="nao-imprimir oculto-apresentacao barra-tci sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-slate-400 px-3 sm:gap-3 sm:px-4">
          <button className="-ml-2 grid h-11 w-11 place-items-center text-white lg:hidden" onClick={() => setAberto(true)} aria-label="Abrir menu"><Icone nome="menu" /></button>
          <Suspense><Voltar /></Suspense>
          <div className="flex-1" />
          <div className="flex items-center gap-2">
            <div className="grid h-8 w-8 place-items-center rounded-full bg-tci-amarelo text-xs font-bold text-tci-azul">{usuario.slice(0, 2).toUpperCase()}</div>
            <Link href="/trocar-senha" title="Trocar minha senha" className="hidden text-xs leading-tight hover:underline md:block">
              <div className="font-semibold text-white">{usuario}</div><div className="text-white/80">{perfil}</div>
            </Link>
            <form action={sair} onSubmit={(e) => { if (!confirmarSaida()) e.preventDefault(); }}>
              <button className="btn btn-borda ml-1 py-1" title="Sair do sistema">Sair</button>
            </form>
          </div>
        </header>
        <main className="min-w-0 flex-1 p-4 md:p-6">{children}</main>
        <footer className="nao-imprimir oculto-apresentacao px-4 py-3 text-center text-xs text-gray-500">
          Uso interno TCI Group: projetos de galpão e relação de materiais.
        </footer>
      </div>
    </div>
  );
}
