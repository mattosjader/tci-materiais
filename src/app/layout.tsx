import type { Metadata, Viewport } from "next";
import "./globals.css";
import AppCliente from "@/components/AppCliente";

export const metadata: Metadata = {
  title: "Relação de Materiais — TCI",
  description: "Projeto de galpão Q30 e relação de materiais",
  robots: { index: false, follow: false },
  applicationName: "TCI Materiais",
  // iPhone: "Adicionar à Tela de Início" abre como aplicativo
  appleWebApp: { capable: true, title: "TCI Materiais", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: "#1E3259",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="min-h-screen antialiased">
        {children}
        <AppCliente />
      </body>
    </html>
  );
}
