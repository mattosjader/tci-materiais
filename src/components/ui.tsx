// Componentes de interface simples e reutilizáveis (server-safe).
import Link from "next/link";

export function Titulo({ children, sub }: { children: React.ReactNode; sub?: React.ReactNode }) {
  return (
    <div className="mb-4">
      <h1 className="text-xl font-bold text-tci-azul">{children}</h1>
      {sub && <p className="text-sm text-gray-600">{sub}</p>}
    </div>
  );
}

export function Cartao({
  rotulo, valor, detalhe, destaque,
}: { rotulo: string; valor: React.ReactNode; detalhe?: React.ReactNode; destaque?: boolean }) {
  return (
    <div className={`cartao ${destaque ? "border-l-4 border-l-red-700" : ""}`}>
      <div className="rotulo">{rotulo}</div>
      <div className="mt-1 text-2xl font-bold text-gray-900">{valor}</div>
      {detalhe && <div className="mt-1 text-xs text-gray-600">{detalhe}</div>}
    </div>
  );
}

export function Aviso({ tipo = "info", children }: { tipo?: "info" | "alerta" | "erro" | "ok"; children: React.ReactNode }) {
  const cor = {
    info: "bg-blue-50 text-blue-900 border-blue-200",
    alerta: "bg-amber-50 text-amber-900 border-amber-300",
    erro: "bg-red-50 text-red-900 border-red-200",
    ok: "bg-green-50 text-green-900 border-green-200",
  }[tipo];
  return <div role={tipo === "erro" ? "alert" : "status"} className={`rounded border p-3 text-sm ${cor}`}>{children}</div>;
}

export function LinkBotao({ href, children }: { href: string; children: React.ReactNode }) {
  return <Link href={href} className="btn">{children}</Link>;
}

