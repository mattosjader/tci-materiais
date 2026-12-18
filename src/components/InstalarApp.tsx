"use client";
// Botão "Instalar aplicativo" (Edge/Chrome no computador e Android) + instruções do iPhone.
import { useEffect, useState } from "react";

type EventoInstalar = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

export default function InstalarApp() {
  const [evento, setEvento] = useState<EventoInstalar | null>(null);
  const [instalado, setInstalado] = useState(false);
  const [iphone, setIphone] = useState(false);

  useEffect(() => {
    setInstalado(window.matchMedia("(display-mode: standalone)").matches);
    setIphone(/iphone|ipad|ipod/i.test(navigator.userAgent));
    const antes = (e: Event) => { e.preventDefault(); setEvento(e as EventoInstalar); };
    const depois = () => { setInstalado(true); setEvento(null); };
    window.addEventListener("beforeinstallprompt", antes);
    window.addEventListener("appinstalled", depois);
    return () => { window.removeEventListener("beforeinstallprompt", antes); window.removeEventListener("appinstalled", depois); };
  }, []);

  if (instalado) return <p className="text-sm font-semibold text-green-800">✓ Você já está usando o aplicativo instalado.</p>;
  return (
    <div className="space-y-3 text-sm">
      {evento ? (
        <button className="btn btn-destaque" onClick={async () => { await evento.prompt(); await evento.userChoice; setEvento(null); }}>
          ⬇ Instalar aplicativo neste aparelho
        </button>
      ) : (
        <p className="text-tci-ardosia">
          {iphone
            ? "No iPhone, siga os passos abaixo (o botão automático só existe no Android e no computador)."
            : "Se o botão de instalar não aparecer, use o menu do navegador (passos abaixo)."}
        </p>
      )}
      <ul className="list-disc space-y-1 pl-5 text-gray-700">
        <li><b>Computador (Edge ou Chrome):</b> ícone <b>⊕ Instalar</b> no fim da barra de endereço, ou menu ⋯ → <i>Aplicativos → Instalar este site como aplicativo</i>. Cria um atalho na área de trabalho e no menu Iniciar.</li>
        <li><b>Android (Chrome):</b> menu ⋮ → <i>Instalar aplicativo</i> (ou <i>Adicionar à tela inicial</i>).</li>
        <li><b>iPhone (Safari):</b> botão <i>Compartilhar</i> (quadrado com seta) → <i>Adicionar à Tela de Início</i>.</li>
      </ul>
    </div>
  );
}
