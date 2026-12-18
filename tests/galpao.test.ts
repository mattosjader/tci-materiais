// A relação de materiais tem de sair igual à do arquivo original (projeto-galpao-tci2.html).
// tests/galpao.referencia.json foi gerado rodando as contas daquele arquivo em 18/12/2026.
import { describe, expect, it } from "vitest";
import ref from "./galpao.referencia.json";
import {
  CAMINHOES, amarracoes, avaliar, calcular, colPadrao, combos, conferir, finalLen, lerDados, linhas, opcoesComp,
  posicoesTorres, projetoNovo, textoRelacao, trocarLargura, tuboComp, type Galpao,
} from "@/domain/galpao";

describe("igual ao arquivo original", () => {
  ref.forEach((r, i) => {
    const S = r.S as unknown as Galpao;
    it(`cenário ${i + 1}: galpão ${S.larg} m, ${S.nG}+${S.nP} vãos, coluna ${S.colH} m`, () => {
      const c = calcular(S);
      expect(opcoesComp(S.comp, S.larg)).toEqual(r.opcoes);
      expect(c).toEqual(r.c);
      expect(linhas(S, c)).toEqual(r.linhas);
      expect(amarracoes(S, c)).toEqual(r.amar);
      expect(CAMINHOES.map((k) => avaliar(S, c, k))).toEqual(r.cams);
    });
  });
});

describe("regras", () => {
  it("cada tesoura soma 0,5 m no comprimento", () => {
    expect(finalLen(15, 4, 0)).toBe(30.5);
    expect(finalLen(10, 2, 1)).toBe(27);
  });
  it("coluna e tubo da amarração", () => {
    expect(colPadrao(5)).toEqual([5]);
    expect(colPadrao(9)).toEqual([5, 4]);
    expect(tuboComp(7)).toEqual([4, 3]);
    expect(combos(7, 2, [6, 5, 4, 3, 2, 1.5, 1])[0]).toEqual([6, 1]);
  });
  it("projeto novo começa em 15 x 30,5 m e com as medidas fechando", () => {
    const d = projetoNovo();
    expect([d.S.larg, d.S.nG, d.S.nP]).toEqual([15, 4, 0]);
    expect(conferir(d.S).tudo).toBe(true);
  });
  it("galpão de 10 m: meia tesoura de 5 m fecha a conta", () => {
    const S = trocarLargura(projetoNovo().S, 10);
    expect(S.meia).toEqual([5]);
    expect(conferir(S)).toMatchObject({ meia: true, ligG: true, tudo: true });
  });
  it("texto copiado leva só as linhas com quantidade", () => {
    const S = projetoNovo().S;
    const t = textoRelacao(S, calcular(S));
    expect(t.startsWith("GALPÃO 15 x 30,5 m - coluna 5 m\n")).toBe(true);
    expect(t).not.toContain("Clawper");
    expect(t).toContain("AMARRAÇÕES");
  });
  it("lê projeto salvo mesmo com campo faltando ou estragado", () => {
    expect(lerDados("{quebrado").S.larg).toBe(15);
    expect(lerDados(JSON.stringify({ S: { larg: 10, am: { tP: 5 } }, passo: 3 })).S.am).toEqual({ tP: 5, tM: 2, c5: true, calha: true, aterr: 1 });
  });
  it("desenho da carga bate com a estimativa dos caminhões", () => {
    ref.forEach((r) => {
      const S = r.S as unknown as Galpao, c = calcular(S);
      CAMINHOES.forEach((k) => {
        const a = avaliar(S, c, k);
        if (a.bloco == null) return;
        const p = posicoesTorres(c, k);
        expect(p.posicoes.length).toBe(a.ns);
        expect(Math.max(...p.posicoes.map((x) => x.total))).toBeCloseTo(a.bloco, 6);
        expect(p.posicoes.reduce((s, x) => s + x.pecas.length, 0)).toBe(a.pcs);
      });
    });
  });
});
