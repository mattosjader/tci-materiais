// Regras do galpão Q30 (10 m ou 15 m de largura): composição, relação de materiais, amarrações e caminhões.
// Transcrito do arquivo projeto-galpao-tci2.html, sem mudar as contas (ver docs/DECISOES.md).
// Regra pura: não acessa banco nem tela, por isso roda igual no navegador, no servidor e nos testes.

/** Peças Q30 disponíveis (m) e tubos de amarração disponíveis (m). */
export const PQ = [6, 5, 4, 3, 2, 1.5, 1];
export const PT = [6, 5, 4, 3, 2, 1.5];
export const FECH = ["10x3", "8x2,5", "6x3", "5x3", "4x2,5"] as const;
export type Fechamento = (typeof FECH)[number];

export interface Amarracao { tP: number; tM: number; c5: boolean; calha: boolean; aterr: number }
export interface Galpao {
  larg: 10 | 15;
  /** Comprimento pedido pelo cliente (m). */
  comp: number;
  /** Vãos grandes (15x7 ou 10x10) e pequenos (15x5 ou 10x5). */
  nG: number;
  nP: number;
  /** Peças da meia tesoura (do sleeve para a cumeeira) e das ligações dos vãos. */
  meia: number[];
  ligG: number[];
  ligP: number[];
  colH: number;
  colComp: number[];
  fech: Record<Fechamento, number>;
  /** Pares de testeira. */
  test: number;
  am: Amarracao;
  cam: string | null;
}

/** O que fica guardado no banco: as respostas e até onde a pessoa chegou nos passos. */
export interface DadosProjeto { S: Galpao; passo: number; alcancado: number; gerado: boolean }

export const fmt = (n: number) => String(Math.round(n * 100) / 100).replace(".", ",");
export const d2 = (n: number) => (n < 10 ? "0" + n : String(n));
export const soma = (a: number[]) => Math.round(a.reduce((s, v) => s + v, 0) * 100) / 100;

/** Comprimento do vão grande: 7 m (15x7) ou 10 m (10x10). */
export const vaoGrande = (larg: number) => (larg === 15 ? 7 : 10);
/** Meia tesoura: 7 m no galpão de 15 m e 5 m no de 10 m. */
export const meiaTesoura = (larg: number) => (larg === 15 ? 7 : 5);
export const nomeVao = (larg: number, grande: boolean) => (larg === 15 ? (grande ? "15x7" : "15x5") : grande ? "10x10" : "10x5");

/** Cada tesoura (sleeve) soma 0,5 m no comprimento final. */
export const finalLen = (larg: number, nG: number, nP: number) => nG * vaoGrande(larg) + nP * 5 + (nG + nP + 1) * 0.5;

export interface OpcaoComp { a: number; b: number; f: number; d: number }
/** Até 4 composições de lonas que chegam mais perto do comprimento pedido (no máximo 6 m de diferença). */
export function opcoesComp(L: number, larg: number): OpcaoComp[] {
  const o: OpcaoComp[] = [];
  for (let a = 0; a <= 40; a++) for (let b = 0; b <= 3; b++) {
    if (a + b < 1) continue;
    const f = finalLen(larg, a, b);
    o.push({ a, b, f, d: Math.abs(f - L) });
  }
  o.sort((x, y) => x.d - y.d || x.b - y.b);
  const r: OpcaoComp[] = [];
  for (const x of o) { if (r.length >= 4) break; if (x.d > 6) break; r.push(x); }
  return r;
}

/** Contas de peças que fecham a medida `t`, com no máximo `max` peças. */
export function combos(t: number, max: number, pecas: number[]): number[][] {
  const T = Math.round(t * 10), P = pecas.map((p) => Math.round(p * 10)), out: number[][] = [];
  (function rec(rest: number, start: number, cur: number[]) {
    if (rest === 0) { out.push(cur.map((v) => v / 10)); return; }
    if (cur.length >= max) return;
    for (let i = start; i < P.length; i++) if (P[i] <= rest) rec(rest - P[i], i, [...cur, P[i]]);
  })(T, 0, []);
  out.sort((a, b) => a.length - b.length || Math.max(...b) - Math.max(...a) || 0);
  return out;
}

export function colPadrao(H: number): number[] {
  if (H <= 6) return [H];
  const c = combos(H, 2, PQ.filter((p) => p >= 1)).filter((x) => x.length === 2).sort((a, b) => Math.min(...b) - Math.min(...a));
  return c[0] || [H];
}

/** Tubo(s) da amarração: mesmo tamanho da coluna. */
export function tuboComp(H: number): number[] {
  if (PT.includes(H)) return [H];
  const c = combos(H, 2, PT).filter((x) => x.length === 2).sort((a, b) => Math.min(...b) - Math.min(...a));
  return c[0] || combos(H, 3, PT)[0] || [H];
}

export function padrao(): Galpao {
  return {
    larg: 15, comp: 30, nG: 4, nP: 0, meia: [2, 5], ligG: [5, 2], ligP: [5], colH: 5, colComp: [5],
    fech: { "10x3": 0, "8x2,5": 0, "6x3": 0, "5x3": 0, "4x2,5": 0 }, test: 1,
    am: { tP: 3, tM: 2, c5: true, calha: true, aterr: 1 }, cam: null,
  };
}

/** Projeto novo: já com a composição de lonas que mais se aproxima dos 30 m padrão. */
export function projetoNovo(): DadosProjeto {
  const S = padrao();
  const o = opcoesComp(S.comp, S.larg)[0];
  S.nG = o.a; S.nP = o.b;
  return { S, passo: 0, alcancado: 0, gerado: false };
}

/** Troca a largura e ajusta o que depende dela (como no arquivo original). */
export function trocarLargura(S: Galpao, w: 10 | 15): Galpao {
  if (S.larg === w) return S;
  const o = opcoesComp(S.comp, w)[0];
  return { ...S, larg: w, meia: w === 15 ? [2, 5] : [5], ligG: w === 15 ? [5, 2] : [5, 5], nG: o.a, nP: o.b };
}

export const somaCerta = (pecas: number[], alvo: number) => Math.abs(soma(pecas) - alvo) < 0.01;

/** As peças de tesoura, ligações e coluna fecham as medidas? */
export function conferir(S: Galpao) {
  const meia = somaCerta(S.meia, meiaTesoura(S.larg));
  const ligG = somaCerta(S.ligG, vaoGrande(S.larg));
  const ligP = !S.nP || somaCerta(S.ligP, 5);
  const coluna = somaCerta(S.colComp, S.colH);
  return { meia, ligG, ligP, coluna, tudo: meia && ligG && ligP && coluna };
}

// ------------------------------------------------------------------ Relação de materiais
export interface Calculo {
  nT: number; nV: number; cols: number; cP: number; cM: number;
  Q: Record<string, number>; TB: Record<string, number>; tc: number[]; nAm: number; tir: number;
  tuboAlg: number; algema: number; c5: number; c16: number; cat: number; fincos: number; paraf: number; em: number;
  talhas: number; talG: boolean; cord: number; pres: number; calha: number;
  q20: number; cum: number; grau: number; sap: number; sl: number; pau: number; desc: number; baldes: number;
}

export function calcular(S: Galpao): Calculo {
  const nT = S.nG + S.nP + 1, nV = S.nG + S.nP, cols = 2 * nT, cP = Math.min(4, cols), cM = cols - cP;
  const Q: Record<string, number> = {};
  const addQ = (arr: number[], n: number) => arr.forEach((p) => { Q[p] = (Q[p] || 0) + n; });
  addQ(S.colComp, cols); addQ(S.meia, 2 * nT); addQ(S.ligG, 3 * S.nG); if (S.nP) addQ(S.ligP, 3 * S.nP);
  const tc = tuboComp(S.colH), nAm = cP * S.am.tP + cM * S.am.tM, TB: Record<string, number> = {};
  tc.forEach((t) => { TB[t] = (TB[t] || 0) + nAm; });
  const tir = S.larg === 10 ? 4 * S.nG : 0;
  TB[6] = (TB[6] || 0) + tir + 2 * S.fech["10x3"] + S.fech["6x3"];
  const tuboAlg = nAm * tc.length + 4, algema = tuboAlg + 2 * tir, c5 = S.am.c5 ? cM : 0;
  const c16 = 2 * nT + (S.larg === 15 ? 6 * S.nG : 9 * S.nG) + 4 * S.nP;
  const em = cols * (S.colComp.length + 1) + 2 * nT * (S.meia.length + 2) + 3 * S.nG * (S.ligG.length + 1) + 3 * S.nP * (S.ligP.length + 1) + nV;
  const paraf = Math.ceil((em * 4) / 50) * 50;
  const lonas = nV, talG = S.colH > 5;
  return {
    nT, nV, cols, cP, cM, Q, TB, tc, nAm, tir, tuboAlg, algema, c5, c16, cat: c16 + c5 + 5, fincos: 2 * cols + c5, paraf, em,
    talhas: cols + 2, talG, cord: 15 * lonas, pres: S.test + Math.ceil(S.fech["10x3"] / 4), calha: S.am.calha ? cols : 0,
    q20: nV, cum: nT, grau: 2 * nT, sap: cols, sl: cols, pau: cols, desc: cols, baldes: Math.ceil(paraf / 200),
  };
}

export type LinhaRelacao = [nome: string, qtd: number | string];

export function linhas(S: Galpao, c: Calculo): LinhaRelacao[] {
  const L15 = S.larg === 15, r: LinhaRelacao[] = [];
  const q = (k: number) => c.Q[k] || 0;
  ([["6M", 6], ["5M", 5], ["4M", 4], ["3M", 3], ["2M", 2], ["1,5M", 1.5], ["1M", 1]] as [string, number][]).forEach(([n, k]) => r.push([n, q(k)]));
  r.push(
    ["20CM", c.q20], ["Cumeeira BH", c.cum], ["Grau BH", c.grau], ["Sapata", c.sap], ["Sleeve", c.sl], ["Pau de Carga", c.pau],
    ["LONAS 10X10 Q30 (DUAS ÁGUAS)", L15 ? 0 : S.nG], ["LONAS 10X5 Q30 (DUAS ÁGUAS)", L15 ? 0 : S.nP],
    ["TESTEIRA FÊMEA - C/ ABA 10M", L15 ? 0 : S.test], ["TESTEIRA MACHO - S/ ABA 10M", L15 ? 0 : S.test],
    ["LONAS 15X7 Q30 (DUAS ÁGUAS)", L15 ? S.nG : 0], ["LONAS 15X5 Q30 (DUAS ÁGUAS)", L15 ? S.nP : 0],
    ["TESTEIRA FÊMEA - C/ ABA 15M", L15 ? S.test : 0], ["TESTEIRA MACHO - S/ ABA 15M", L15 ? S.test : 0],
  );
  [6, 5, 4, 3, 2, 1.5].forEach((t) => { if (c.TB[t] || t === 6 || t === 4) r.push(["Tubo " + fmt(t) + "m", c.TB[t] || 0]); });
  r.push(
    ["Tubo c/Algema", c.tuboAlg], ["Descanso", c.desc], [c.talG ? "Talhas G (10 m)" : "Talhas P (5 m)", c.talhas], ["Fincos", c.fincos],
    ["Parafusos", c.paraf], ["Cordinha", c.cord + "m"], ["Presilha", d2(c.pres) + " pct"], ["Cinta 16m", c.c16], ["Cinta 5m", c.c5],
    ["Catraca", c.cat], ["Algema", c.algema], ["Marreta", 2], ["Bengala c/PTA", 2], ["Aterramento", S.am.aterr], ["Clawper", "-"],
  );
  FECH.forEach((f) => r.push(["Fechamentos " + f, S.fech[f]]));
  r.push(["Calha sleeve", c.calha]);
  return r;
}

/** Linha sem quantidade (aparece apagada na tabela e fica fora do texto copiado). */
export const linhaVazia = (q: number | string) => q === 0 || q === "-" || q === "00 pct";
export const qtdTexto = (q: number | string) => (q === 0 ? "" : typeof q === "number" ? d2(q) : q);

export function amarracoes(S: Galpao, c: Calculo): string[] {
  const tc = c.tc.map(fmt).join(" m + ") + " m", um = c.tc.length > 1 ? " (cada um com " + tc + ")" : " de " + tc, a: string[] = [];
  a.push(d2(S.am.tP) + " tubos" + um + " para as colunas da ponta");
  if (c.cM) a.push(d2(S.am.tM) + " tubos" + um + " para as colunas do meio");
  if (S.am.c5 && c.cM) a.push("01 cinta de 5 m nas colunas do meio");
  a.push("02 fincos por sapata", "01 cinta de 16 m ligando sleeve a sleeve", "01 cinta de 16 m em cada aba das lonas para evitar que solte");
  if (S.larg === 10 && S.nG) a.push("Tubos em forma de tirante nos vãos de 10x10 (04 tubos de 6 m por vão)");
  if (S.am.calha) a.push("Calhas de sleeve (1 por sleeve)");
  const nf = FECH.reduce((s, f) => s + S.fech[f], 0);
  if (nf) a.push("Fechamentos conforme pedido (" + nf + ")");
  a.push(d2(S.am.aterr) + " aterramento");
  return a;
}

export function observacoes(S: Galpao, c: Calculo): string[] {
  return [
    S.larg === 15 ? S.nG + " vão(s) 15x7 + " + S.nP + " vão(s) 15x5" : S.nG + " vão(s) 10x10 + " + S.nP + " vão(s) 10x5",
    c.nT + " tesouras, " + c.cols + " colunas (" + S.colComp.map(fmt).join(" + ") + " m)",
    "Parafusos pela conta das emendas: " + c.em + " emendas x 4 = " + c.em * 4 + ", arredondado para " + c.paraf,
    "Tubo com algema = tubos das colunas (" + (c.tuboAlg - 4) + ") + 4 de folga",
    "Cordinha: 15 m por lona de cobertura (com muito fechamento, mandar mais)",
  ];
}

export const tituloGalpao = (S: Galpao) => "Galpão " + S.larg + " x " + fmt(finalLen(S.larg, S.nG, S.nP)) + " m, coluna " + S.colH + " m";

export function textoRelacao(S: Galpao, c: Calculo): string {
  let t = "GALPÃO " + S.larg + " x " + fmt(finalLen(S.larg, S.nG, S.nP)) + " m - coluna " + S.colH + " m\n";
  linhas(S, c).forEach(([n, q]) => { if (q && q !== "-") t += n + ": " + (typeof q === "number" ? d2(q) : q) + "\n"; });
  t += "\nAMARRAÇÕES\n" + amarracoes(S, c).map((a) => "- " + a).join("\n");
  return t;
}

export function textoPedidoChat(S: Galpao, c: Calculo): string {
  const k = S.cam ? (CAMINHOES.find((x) => x.id === S.cam)?.n ?? "(escolher caminhão)") : "(escolher caminhão)";
  return "Simula a carga do galpão " + S.larg + " x " + fmt(finalLen(S.larg, S.nG, S.nP)) + " (pedido " + S.larg + " x " + fmt(S.comp) + "), coluna " + S.colH + " m ("
    + S.colComp.map(fmt).join("+") + "), meia tesoura " + S.meia.map(fmt).join("+") + ", no " + k + ".\n\n" + textoRelacao(S, c);
}

// ------------------------------------------------------------------ Caminhões
export interface Caminhao { id: string; n: string; L: number; W: number; H: number; t: "baú" | "carroceria" }
export const CAMINHOES: Caminhao[] = [
  { id: "mbb", n: "MB baú", L: 11, W: 2.5, H: 2.8, t: "baú" },
  { id: "b17", n: "17.230 baú", L: 9, W: 2.45, H: 2.65, t: "baú" },
  { id: "ford", n: "FORD baú", L: 6, W: 2.4, H: 2.4, t: "baú" },
  { id: "mbv", n: "MB vermelho", L: 9.5, W: 2.25, H: 3, t: "carroceria" },
  { id: "mba", n: "MB amarelo", L: 7.9, W: 2.4, H: 3, t: "carroceria" },
];
/** Peso de cada torre Q30 (kg) pelo comprimento. */
const PESO: Record<string, number> = { 6: 51, 5: 41.6, 4: 36.7, 3: 29.1, 2: 21.8, 1.5: 18.3, 1: 14.7 };

export type Situacao = "ok" | "ap" | "no";
export interface Avaliacao {
  st: Situacao; msg: string;
  bloco?: number; resto?: number; ocup?: number; sobra?: number; nW?: number; nH?: number; ns?: number; pcs?: number; peso?: number; vol?: number;
}

/** Estimativa de carga: bloco de torres Q30 (maiores primeiro) + volume das peças menores. */
export function avaliar(S: Galpao, c: Calculo, k: Caminhao): Avaliacao {
  const nW = Math.floor(k.W / 0.3 + 1e-6), nH = Math.floor(k.H / 0.3 + 1e-6), slots = new Array(nW * nH).fill(0) as number[], pcs: number[] = [];
  Object.entries(c.Q).forEach(([l, n]) => { for (let i = 0; i < n; i++) pcs.push(+l); });
  pcs.sort((a, b) => b - a);
  const maior = pcs[0] || 0;
  if (maior > k.L + 1e-6) return { st: "no", msg: "Peça de " + fmt(maior) + " m não cabe no comprimento de " + fmt(k.L) + " m." };
  pcs.forEach((p) => { let i = 0; for (let j = 1; j < slots.length; j++) if (slots[j] < slots[i]) i = j; slots[i] += p; });
  const bloco = Math.max(...slots), usadoT = pcs.reduce((s, v) => s + v, 0), furo = Math.max(0, bloco * slots.length - usadoT) * 0.09;
  const sw = S.larg === 15 ? 0.147 : 0.227, sp = S.larg === 15 ? 0.192 : 0.162, tv = S.larg === 15 ? 0.032 : 0.0245;
  const fv: Record<Fechamento, number> = { "10x3": 0.045, "8x2,5": 0.045, "6x3": 0.027, "5x3": 0.027, "4x2,5": 0.027 };
  let vf = 0; FECH.forEach((f) => { vf += S.fech[f] * fv[f]; });
  const vol = c.sl * 0.19 + c.cum * 0.1 + c.sap * 0.028 + c.pau * 0.0074 + c.desc * 0.0003 + c.fincos * 0.0001 + (S.nG * sw + S.nP * sp) * 0.75 + S.test * 2 * tv
    + c.talhas * 0.004 + c.baldes * 0.03 + c.c16 * 0.0016 + c.c5 * 0.0004 + c.algema * 0.00075 + c.tuboAlg * 0.005
    + Object.entries(c.TB).reduce((s, [l, n]) => s + n * Number(l) * 0.0025, 0) + vf + c.calha * 0.0083;
  const efet = k.W * k.H * 0.55, resto = Math.max(0, vol - furo * 0.5) / efet, ocup = bloco + resto, sobra = k.L - ocup;
  const peso = Object.entries(c.Q).reduce((s, [l, n]) => s + n * (PESO[l] || 0), 0) + c.q20 * 5.5 + c.sl * 22.5 + c.grau * 7 + c.cum * 14.1 + c.sap * 9.2 + c.pau * 6 + (c.paraf / 100) * 20.7;
  const st: Situacao = sobra < 0 ? "no" : sobra < 0.6 ? "ap" : "ok";
  return {
    st, bloco, resto, ocup, sobra, nW, nH, ns: slots.length, pcs: pcs.length, peso, vol,
    msg: st === "no" ? "Não cabe: faltam cerca de " + fmt(Math.ceil(-sobra * 10) / 10) + " m."
      : st === "ap" ? "Cabe apertado: sobra só cerca de " + fmt(Math.max(0, Math.floor(sobra * 10) / 10)) + " m."
        : "Cabe: sobram cerca de " + fmt(Math.floor(sobra * 10) / 10) + " m de " + fmt(k.L) + " m.",
  };
}

/** Lê o JSON do banco com segurança: o que faltar volta ao padrão. */
export function lerDados(json: string | null | undefined): DadosProjeto {
  const novo = projetoNovo();
  try {
    const v = JSON.parse(json || "null") as Partial<DadosProjeto> | null;
    if (!v || typeof v !== "object" || !v.S) return novo;
    const S = { ...padrao(), ...v.S, fech: { ...padrao().fech, ...v.S.fech }, am: { ...padrao().am, ...v.S.am } };
    return { S, passo: Number(v.passo) || 0, alcancado: Number(v.alcancado) || 0, gerado: !!v.gerado };
  } catch { return novo; }
}

export interface Posicao { pecas: number[]; total: number }
/**
 * Como as torres Q30 ficam no caminhão, na mesma regra da estimativa de `avaliar`: a traseira tem posições de 0,30 m
 * (largura x altura) e cada torre, da maior para a menor, vai para a posição menos carregada.
 * Serve para desenhar a carga; não muda nenhuma conta.
 */
export function posicoesTorres(c: Calculo, k: Caminhao): { nW: number; nH: number; posicoes: Posicao[] } {
  const nW = Math.floor(k.W / 0.3 + 1e-6), nH = Math.floor(k.H / 0.3 + 1e-6);
  const posicoes: Posicao[] = Array.from({ length: nW * nH }, () => ({ pecas: [], total: 0 }));
  const pcs: number[] = [];
  Object.entries(c.Q).forEach(([l, n]) => { for (let i = 0; i < n; i++) pcs.push(+l); });
  pcs.sort((a, b) => b - a);
  pcs.forEach((p) => {
    let i = 0;
    for (let j = 1; j < posicoes.length; j++) if (posicoes[j].total < posicoes[i].total) i = j;
    posicoes[i].pecas.push(p); posicoes[i].total += p;
  });
  return { nW, nH, posicoes };
}
