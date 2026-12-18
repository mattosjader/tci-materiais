"use client";
// Linha clicável da lista (a linha inteira abre o projeto; o nome também é link, para teclado e leitor de tela).
import Link from "next/link";
import { useRouter } from "next/navigation";

const ROTULOS = ["Projeto", "Local", "Data do evento", "Galpão", "Atualizado"];

export default function LinhaProjeto({ href, celulas }: { href: string; celulas: string[] }) {
  const router = useRouter();
  return (
    <tr className="clicavel" onClick={(e) => { if (!(e.target as HTMLElement).closest("a")) router.push(href); }}>
      {celulas.map((c, i) => i === 0
        ? <td key={i} className="principal"><Link href={href} className="font-semibold text-tci-azul hover:underline">{c}</Link></td>
        : <td key={i} data-rotulo={ROTULOS[i]} className={`${i === 2 ? "text-center" : ""} ${i === 4 ? "text-xs text-gray-600" : ""}`}>{c}</td>)}
    </tr>
  );
}
