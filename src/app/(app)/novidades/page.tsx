import { exigirUsuario } from "@/server/auth";
import { NOVIDADES } from "@/novidades";
import { formatarBR } from "@/domain/datas";
import { Titulo } from "@/components/ui";
import InstalarApp from "@/components/InstalarApp";

const VERSAO = process.env.NEXT_PUBLIC_VERSAO ?? "0.0.0";

export default async function Novidades() {
  await exigirUsuario();
  return (
    <div className="max-w-3xl space-y-4">
      <Titulo sub="Instalação do aplicativo e histórico de versões.">Sobre o sistema</Titulo>

      <div className="cartao flex flex-wrap items-center justify-between gap-3 border-t-4 border-t-tci-amarelo">
        <div>
          <div className="rotulo">Versão instalada</div>
          <div className="text-3xl font-bold text-tci-azul">{VERSAO}</div>
        </div>
        <p className="max-w-sm text-sm text-tci-ardosia">
          As atualizações chegam sozinhas: quando houver versão nova, aparece um aviso para atualizar. Não é preciso baixar nada.
        </p>
      </div>

      <div className="cartao">
        <div className="mb-2 font-semibold text-tci-azul">Instalar como aplicativo (computador e celular)</div>
        <InstalarApp />
      </div>

      <div className="cartao">
        <div className="mb-3 font-semibold text-tci-azul">Novidades</div>
        <ol className="space-y-5 border-l-2 border-tci-amarelo pl-4">
          {NOVIDADES.map((v) => (
            <li key={v.versao}>
              <div className="flex flex-wrap items-baseline gap-2">
                <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${v.versao === VERSAO ? "bg-tci-azul text-white" : "bg-tci-cinza text-tci-azul"}`}>
                  {v.versao}
                </span>
                <span className="font-semibold text-tci-azul">{v.titulo}</span>
                <span className="text-xs text-tci-ardosia">{formatarBR(v.data)}</span>
              </div>
              <ul className="mt-1 list-disc space-y-0.5 pl-5 text-sm text-gray-700">
                {v.itens.map((i) => <li key={i}>{i}</li>)}
              </ul>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
