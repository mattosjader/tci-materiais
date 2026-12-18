import type { MetadataRoute } from "next";

// Manifesto do aplicativo instalável (PWA): ícone, nome e janela própria
// no computador (Edge/Chrome) e no celular (Android/iPhone).
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "TCI · Relação de Materiais",
    short_name: "TCI Materiais",
    description: "Projeto de galpão Q30, relação de materiais, 3D e caminhões — TCI Group",
    lang: "pt-BR",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "any",
    background_color: "#F2F2F2",
    theme_color: "#1E3259",
    icons: [
      { src: "/icons/icone-192.png?v=2", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icone-512.png?v=2", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icone-maskable-512.png?v=2", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Novo projeto", url: "/projetos/novo", icons: [{ src: "/icons/icone-192.png?v=2", sizes: "192x192" }] },
      { name: "Projetos", url: "/", icons: [{ src: "/icons/icone-192.png?v=2", sizes: "192x192" }] },
    ],
  };
}
