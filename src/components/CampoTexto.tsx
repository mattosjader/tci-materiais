"use client";
// Campo de uma linha que cresce quando o texto é comprido, para ler tudo sem clicar. Enter salva.
export default function CampoTexto({ valor, mudar, salvar, faltando, rotulo }: {
  valor: string; mudar: (v: string) => void; salvar: () => void; faltando: boolean; rotulo: string;
}) {
  return (
    <textarea
      rows={1} maxLength={500} placeholder="Sem justificativa" aria-label={rotulo} value={valor}
      className={`campo w-full resize-none [field-sizing:content] ${faltando ? "border-red-400" : ""}`}
      onChange={(e) => mudar(e.target.value.replace(/\s*\n\s*/g, " "))}
      onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); salvar(); } }}
    />
  );
}
