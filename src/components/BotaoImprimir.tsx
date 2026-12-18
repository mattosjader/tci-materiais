"use client";

export default function BotaoImprimir({ rotulo = "Imprimir / salvar PDF" }: { rotulo?: string }) {
  return (
    <button type="button" className="btn btn-primario nao-imprimir" onClick={() => window.print()}>
      {rotulo}
    </button>
  );
}
