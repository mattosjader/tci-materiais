"use client";
// Os 7 passos do "Iniciar projeto" (largura → caminhão), no mesmo roteiro do arquivo original.
import {
  CAMINHOES, FECH, PQ, calcular, colPadrao, combos, conferir, finalLen, fmt, meiaTesoura, nomeVao, opcoesComp, soma,
  trocarLargura, tuboComp, vaoGrande, type DadosProjeto, type Galpao,
} from "@/domain/galpao";

type Mudar = (f: (d: DadosProjeto) => DadosProjeto) => void;
const inteiro = (v: string, mi: number, ma: number) => Math.max(mi, Math.min(ma, parseInt(v) || 0));

function Dica({ children }: { children: React.ReactNode }) {
  return <p className="my-1 text-[13px] text-gray-600">{children}</p>;
}

function Campo({ rotulo, children }: { rotulo: React.ReactNode; children: React.ReactNode }) {
  return <label className="my-1.5 flex items-center justify-between gap-2 text-sm"><span>{rotulo}</span>{children}</label>;
}

function Numero({ valor, mi, ma, mudar, passo }: { valor: number; mi: number; ma: number; mudar: (n: number) => void; passo?: string }) {
  return <input type="number" inputMode="numeric" className="campo w-24 text-right" min={mi} max={ma} step={passo} value={valor}
    onChange={(e) => mudar(inteiro(e.target.value, mi, ma))} />;
}

/** Montador de peças: a soma precisa fechar a medida. */
function Pecas({ titulo, alvo, pecas, ordem, mudar }: { titulo: string; alvo: number; pecas: number[]; ordem: "asc" | "desc"; mudar: (p: number[]) => void }) {
  const sm = soma(pecas), ok = Math.abs(sm - alvo) < 0.01;
  return (
    <div className="my-2 rounded-xl border border-dashed border-[#cfd8e8] p-2.5">
      <strong className="text-sm text-tci-azul">{titulo} - {fmt(alvo)} m</strong>
      <div className="my-1.5 flex min-h-9 flex-wrap items-center gap-1.5">
        {pecas.map((p, i) => (
          <span key={i} className="inline-flex items-center gap-1 rounded-lg border border-[#cfd8e8] bg-tci-cinza py-0.5 pl-2.5 pr-1 text-sm font-bold tabular-nums">
            {fmt(p)} m
            <button type="button" className="grid h-7 w-7 place-items-center rounded text-red-700 hover:bg-red-50" aria-label={`Tirar peça de ${fmt(p)} m`} onClick={() => mudar(pecas.filter((_, j) => j !== i))}>×</button>
          </span>
        ))}
      </div>
      <div className={`text-[13px] font-bold ${ok ? "text-green-700" : "text-red-700"}`}>Soma: {fmt(sm)} m{ok ? " - certo" : ` - precisa dar ${fmt(alvo)} m`}</div>
      <div className="my-1.5 flex flex-wrap items-center gap-1.5">
        <span className="text-[13px] text-gray-600">Pôr peça:</span>
        {PQ.map((p) => <button key={p} type="button" className="chip" onClick={() => mudar([...pecas, p])}>{fmt(p)}</button>)}
      </div>
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-[13px] text-gray-600">Contas prontas:</span>
        {combos(alvo, 3, PQ).slice(0, 7).map((cb) => {
          const a = ordem === "asc" ? [...cb].reverse() : cb;
          return <button key={a.join("+")} type="button" className="chip" onClick={() => mudar([...a])}>{a.map(fmt).join(" + ")}</button>;
        })}
      </div>
    </div>
  );
}

const TITULOS = ["Largura", "Comprimento e lonas", "Tesoura e ligações", "Coluna", "Fechamentos e testeira", "Confirmar amarrações", "Caminhão"];

function resumo(i: number, d: DadosProjeto): string {
  const S = d.S;
  switch (i) {
    case 0: return S.larg + " m";
    case 1: return fmt(finalLen(S.larg, S.nG, S.nP)) + " m";
    case 2: return S.meia.map(fmt).join("+");
    case 3: return S.colH + " m";
    case 4: { const n = FECH.reduce((s, f) => s + S.fech[f], 0); return (n ? n + " fech." : "sem fech.") + " / " + S.test + " par"; }
    case 5: return d.gerado ? "OK" : "";
    default: return S.cam ? (CAMINHOES.find((c) => c.id === S.cam)?.n ?? "") : "";
  }
}

export default function Passos({ d, mudar }: { d: DadosProjeto; mudar: Mudar }) {
  const S = d.S;
  const maxPasso = d.gerado ? 6 : d.alcancado;
  const setS = (f: (S: Galpao) => Galpao) => mudar((x) => ({ ...x, S: f(x.S) }));
  const abrir = (i: number) => { if (i <= maxPasso) mudar((x) => ({ ...x, passo: i })); };
  const proximo = (extra?: Partial<DadosProjeto>) => mudar((x) => {
    const passo = x.passo + 1;
    return { ...x, ...extra, passo, alcancado: Math.max(x.alcancado, passo) };
  });
  const conf = conferir(S);

  const Proximo = ({ texto = "Próximo", desligado = false, extra }: { texto?: string; desligado?: boolean; extra?: Partial<DadosProjeto> }) => (
    <div className="mt-2"><button type="button" className="btn btn-primario" disabled={desligado} onClick={() => proximo(extra)}>{texto}</button></div>
  );

  function corpo(i: number) {
    const big = nomeVao(S.larg, true), sm = nomeVao(S.larg, false);
    switch (i) {
      case 0: return (<>
        <Dica>Qual a largura do galpão?</Dica>
        <div className="flex gap-2">{([10, 15] as const).map((w) => <button key={w} type="button" className="chip" aria-pressed={S.larg === w} onClick={() => setS((s) => trocarLargura(s, w))}>{w} m</button>)}</div>
        <Dica>{S.larg === 15 ? "15 m: lonas 15x7 (preferência) e 15x5 para bater a metragem; meia tesoura de 7 m." : "10 m: lonas 10x10 e 10x5; meia tesoura de 5 m; tirantes nos vãos de 10x10."}</Dica>
        <Proximo />
      </>);
      case 1: return (<>
        <Campo rotulo="Comprimento pedido (m)">
          <input type="number" inputMode="decimal" className="campo w-24 text-right" min={5} max={200} step={0.5} defaultValue={S.comp}
            onChange={(e) => { const v = parseFloat(e.target.value.replace(",", ".")); if (v > 0) setS((s) => { const o = opcoesComp(v, s.larg)[0]; return o ? { ...s, comp: v, nG: o.a, nP: o.b } : { ...s, comp: v }; }); }} />
        </Campo>
        <Dica>Cada tesoura (sleeve) soma 0,5 m no comprimento final. Escolha a composição:</Dica>
        {opcoesComp(S.comp, S.larg).map((o) => (
          <label key={`${o.a}-${o.b}`} className="my-1 flex cursor-pointer items-center gap-2 rounded-xl border border-[#cfd8e8] px-2.5 py-1.5 text-sm has-[:checked]:border-tci-azul has-[:checked]:bg-[#e8eefb]">
            <input type="radio" name="composicao" className="h-[18px] w-[18px]" checked={o.a === S.nG && o.b === S.nP} onChange={() => setS((s) => ({ ...s, nG: o.a, nP: o.b }))} />
            <span>{(o.a ? o.a + " lona" + (o.a > 1 ? "s " : " ") + big : "") + (o.a && o.b ? " + " : "") + (o.b ? o.b + " lona" + (o.b > 1 ? "s " : " ") + sm : "")} = {fmt(o.f)} m ({o.a + o.b + 1} tesouras)</span>
          </label>
        ))}
        <h3 className="mb-1 mt-3 text-sm font-bold">Ajuste manual</h3>
        <Campo rotulo={`Lonas ${big}`}><Numero valor={S.nG} mi={0} ma={40} mudar={(n) => setS((s) => ({ ...s, nG: n + s.nP < 1 ? 1 : n }))} /></Campo>
        <Campo rotulo={`Lonas ${sm}`}><Numero valor={S.nP} mi={0} ma={6} mudar={(n) => setS((s) => ({ ...s, nP: n, nG: s.nG + n < 1 ? 1 : s.nG }))} /></Campo>
        <Dica>Resultado: {fmt(finalLen(S.larg, S.nG, S.nP))} m.</Dica>
        <Proximo />
      </>);
      case 2: return (<>
        <Dica>Ordem das peças: do sleeve (grau) para a cumeeira; nas ligações, de uma tesoura para a outra. Qualquer conta que feche a medida serve.</Dica>
        <Pecas titulo="Meia tesoura (cada lado)" alvo={meiaTesoura(S.larg)} pecas={S.meia} ordem="asc" mudar={(p) => setS((s) => ({ ...s, meia: p }))} />
        <Pecas titulo={`Ligação do vão ${big}`} alvo={vaoGrande(S.larg)} pecas={S.ligG} ordem="desc" mudar={(p) => setS((s) => ({ ...s, ligG: p }))} />
        {S.nP > 0 && <Pecas titulo={`Ligação do vão ${sm}`} alvo={5} pecas={S.ligP} ordem="desc" mudar={(p) => setS((s) => ({ ...s, ligP: p }))} />}
        <Proximo desligado={!(conf.meia && conf.ligG && conf.ligP)} />
      </>);
      case 3: return (<>
        <Campo rotulo="Altura da coluna">
          <select className="campo w-24" value={S.colH} onChange={(e) => { const h = +e.target.value; setS((s) => ({ ...s, colH: h, colComp: colPadrao(h) })); }}>
            {Array.from({ length: 10 }, (_, k) => k + 3).map((h) => <option key={h} value={h}>{h} m</option>)}
          </select>
        </Campo>
        <Pecas titulo="Peças da coluna (da sapata para o pau de carga)" alvo={S.colH} pecas={S.colComp} ordem="desc" mudar={(p) => setS((s) => ({ ...s, colComp: p }))} />
        <Dica>Talha: {S.colH > 5 ? "G de 10 m (coluna maior que 5 m)" : "P de 5 m"}. Tubo da amarração: {tuboComp(S.colH).map(fmt).join(" m + ")} m (mesmo tamanho da coluna).{S.colH > 10 ? " Coluna acima de 10 m: confira a talha." : ""}</Dica>
        <Proximo desligado={!conf.coluna} />
      </>);
      case 4: return (<>
        <h3 className="mb-1 mt-1 text-sm font-bold">Fechamentos (quantidade)</h3>
        {FECH.map((f) => <Campo key={f} rotulo={`Fechamento ${f}`}><Numero valor={S.fech[f]} mi={0} ma={200} mudar={(n) => setS((s) => ({ ...s, fech: { ...s.fech, [f]: n } }))} /></Campo>)}
        <Dica>10x3 leva 2 tubos de 6 m e 6x3 leva 1; presilha: 1 pacote a cada 4 fechamentos 10x3. Os outros tamanhos ainda não têm regra de tubo.</Dica>
        <h3 className="mb-1 mt-3 text-sm font-bold">Testeira</h3>
        <Campo rotulo={`Pares de testeira ${S.larg} m (fêmea c/ aba + macho s/ aba)`}><Numero valor={S.test} mi={0} ma={4} mudar={(n) => setS((s) => ({ ...s, test: n }))} /></Campo>
        <Dica>Padrão: 1 par por galpão.</Dica>
        <Proximo />
      </>);
      case 5: {
        const cc = calcular(S), tc = tuboComp(S.colH).map(fmt).join(" m + ") + " m";
        return (<>
          <Campo rotulo={`Tubos por coluna da ponta (${cc.cP} colunas)`}><Numero valor={S.am.tP} mi={0} ma={6} mudar={(n) => setS((s) => ({ ...s, am: { ...s.am, tP: n } }))} /></Campo>
          <Campo rotulo={`Tubos por coluna do meio (${cc.cM} colunas)`}><Numero valor={S.am.tM} mi={0} ma={6} mudar={(n) => setS((s) => ({ ...s, am: { ...s.am, tM: n } }))} /></Campo>
          <Dica>Cada tubo: {tc}.</Dica>
          {([["c5", "01 cinta de 5 m nas colunas do meio"], ["calha", "Calhas de sleeve (1 por sleeve)"]] as const).map(([k, n]) => (
            <Campo key={k} rotulo={n}><input type="checkbox" className="h-5 w-5" checked={S.am[k]} onChange={(e) => setS((s) => ({ ...s, am: { ...s.am, [k]: e.target.checked } }))} /></Campo>
          ))}
          <Campo rotulo="Aterramento"><Numero valor={S.am.aterr} mi={0} ma={4} mudar={(n) => setS((s) => ({ ...s, am: { ...s.am, aterr: n } }))} /></Campo>
          <ul className="list-disc pl-5 text-[13px] text-gray-600">
            {["02 fincos por sapata", "01 cinta de 16 m ligando sleeve a sleeve", "01 cinta de 16 m em cada aba das lonas"].concat(S.larg === 10 && S.nG ? ["04 tubos de 6 m de tirante em cada vão de 10x10"] : []).map((t) => <li key={t}>{t}</li>)}
          </ul>
          {!conf.tudo && <Dica><span className="font-semibold text-red-700">Alguma soma de peças não fecha: volte aos passos 3 e 4.</span></Dica>}
          <Proximo texto="OK, gerar relação e 3D" desligado={!conf.tudo} extra={{ gerado: true }} />
        </>);
      }
      default: return (<>
        <Dica>O projeto está encaminhado. Em qual caminhão vai essa carga? Escolha aqui ou no quadro dos caminhões para ver se cabe e quanto sobra.</Dica>
        <div className="flex flex-wrap gap-2">{CAMINHOES.map((k) => <button key={k.id} type="button" className="chip" aria-pressed={S.cam === k.id} onClick={() => setS((s) => ({ ...s, cam: k.id }))}>{k.n}</button>)}</div>
      </>);
    }
  }

  return (
    <div>
      {TITULOS.map((t, i) => {
        const ativo = i === d.passo, feito = i < d.passo || (i === 5 && d.gerado);
        const mostrarResumo = i < d.passo || (d.gerado && i <= 6);
        return (
          <div key={t} className="border-t border-[#e4e9f2] py-2.5 first:border-t-0">
            <button type="button" className="flex min-h-9 w-full items-center gap-2.5 text-left font-bold text-tci-azul disabled:cursor-default disabled:opacity-60"
              aria-expanded={ativo} disabled={i > maxPasso} onClick={() => abrir(i)}>
              <span className={`grid h-[26px] w-[26px] flex-none place-items-center rounded-full text-[13px] ${ativo ? "bg-tci-azul text-white" : feito ? "bg-green-700 text-white" : "bg-[#e4e9f2] text-gray-700"}`}>{i + 1}</span>
              <span>{t}</span>
              {mostrarResumo && <span className="ml-auto text-right text-[13px] font-normal text-gray-600">{resumo(i, d)}</span>}
            </button>
            {ativo && <div className="pb-1 pl-0 pt-1.5 sm:pl-9">{corpo(i)}</div>}
          </div>
        );
      })}
    </div>
  );
}
