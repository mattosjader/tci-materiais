"use client";
// Liga o aplicativo instalável (service worker) e avisa quando o servidor
// foi atualizado para uma versão nova enquanto a tela estava aberta.
import { useEffect, useState } from "react";

const VERSAO = process.env.NEXT_PUBLIC_VERSAO ?? "0.0.0";

export default function AppCliente() {
  const [nova, setNova] = useState<string | null>(null);

  useEffect(() => {
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
    const verificar = async () => {
      try {
        const r = await fetch("/api/versao", { cache: "no-store" });
        const { versao } = (await r.json()) as { versao: string };
        if (versao && versao !== VERSAO) setNova(versao);
      } catch { /* sem conexão: tenta depois */ }
    };
    verificar();
    const t = setInterval(verificar, 5 * 60_000);
    const aoVoltar = () => { if (document.visibilityState === "visible") verificar(); };
    document.addEventListener("visibilitychange", aoVoltar);
    return () => { clearInterval(t); document.removeEventListener("visibilitychange", aoVoltar); };
  }, []);

  if (!nova) return null;
  return (
    <div role="status" className="nao-imprimir fixed inset-x-3 bottom-3 z-50 mx-auto flex max-w-xl flex-wrap items-center justify-between gap-3 rounded-xl border-l-4 border-l-tci-amarelo bg-tci-azul px-4 py-3 text-sm text-white shadow-lg">
      <span>🎉 <b>Nova versão {nova}</b> disponível (você está na {VERSAO}).</span>
      <span className="flex gap-2">
        <a href="/novidades" className="underline">Ver novidades</a>
        <button className="btn btn-destaque py-1" onClick={() => location.reload()}>Atualizar agora</button>
      </span>
    </div>
  );
}
