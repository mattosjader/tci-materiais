// Ícones simples em SVG (traço), sem dependência externa.
const caminhos: Record<string, string> = {
  inicio: "M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10",
  programacao: "M4 5h16v15H4zM4 9h16M9 3v4M15 3v4M8 13h3M8 16h6",
  os: "M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6",
  al: "M3 7h11v9H3zM14 10h4l3 3v3h-7M7 19a2 2 0 100-4 2 2 0 000 4zM17 19a2 2 0 100-4 2 2 0 000 4z",
  separacao: "M4 7l8-4 8 4-8 4-8-4zM4 7v10l8 4 8-4V7M12 11v10",
  materiais: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  veiculos: "M3 13l2-6h14l2 6v5H3zM3 13h18M7 18v2M17 18v2M7 15.5h.01M17 15.5h.01",
  funcionarios: "M12 12a4 4 0 100-8 4 4 0 000 8zM4 21a8 8 0 0116 0",
  equipes: "M9 11a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM2 20a7 7 0 0114 0M16 4.5a3.5 3.5 0 010 6.5M18 13.5a7 7 0 014 6.5",
  clientes: "M4 21V8l8-5 8 5v13M9 21v-6h6v6M8 11h.01M16 11h.01",
  historico: "M3 12a9 9 0 109-9 9 9 0 00-7 3.3M3 4v4h4M12 7v5l3 2",
  indicadores: "M4 20V10M10 20V4M16 20v-7M22 20H2",
  configuracoes: "M12 15a3 3 0 100-6 3 3 0 000 6zM19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z",
  alerta: "M12 3l10 18H2zM12 10v5M12 18h.01",
  seta_esq: "M15 18l-6-6 6-6",
  seta_dir: "M9 18l6-6-6-6",
  baixar: "M12 3v12m0 0-5-5m5 5 5-5M4 17v3h16v-3",
  imprimir: "M6 9V3h12v6M6 18H4v-7h16v7h-2M8 14h8v7H8z",
  busca: "M11 18a7 7 0 100-14 7 7 0 000 14zM21 21l-5-5",
  mais: "M12 5v14M5 12h14",
  copiar: "M8 8h12v12H8zM4 16V4h12",
  check: "M5 12l5 5 9-10",
  whatsapp: "M20.5 3.5A11 11 0 003.2 17.4L2 22l4.7-1.2A11 11 0 0020.5 3.5zM8.5 7.5c.3-.6.6-.6.9-.6h.6c.2 0 .5 0 .7.6l.9 2.1c.1.2.1.4 0 .6l-.5.7c-.1.2-.2.4 0 .6.6 1 1.4 1.8 2.4 2.4.2.1.4.1.6 0l.7-.8c.2-.2.4-.2.6-.1l2 1c.2.1.4.2.4.4.1.3 0 1.1-.4 1.6-.5.6-1.4.9-2.1.8-1.3-.2-3.2-.9-4.9-2.6S8.6 11 8.4 9.8c-.1-.8.1-1.7.6-2.3z",
  menu: "M4 6h16M4 12h16M4 18h16",
  fechar: "M6 6l12 12M18 6L6 18",
  duplicar: "M9 9h11v11H9zM5 15H4V4h11v1",
  porta: "M5 21V4h10v17M15 21h4V9l-4-2M11 12h.01",
};

export type NomeIcone = keyof typeof caminhos;

export function Icone({ nome, className = "w-5 h-5" }: { nome: NomeIcone; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={caminhos[nome]} />
    </svg>
  );
}
