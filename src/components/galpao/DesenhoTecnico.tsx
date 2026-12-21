// Desenho técnico 2D do galpão (estilo projeto de montagem): treliças Q30 com diagonais, conexões e cotas.
// Usa as mesmas medidas do 3D (motor3d.ts: montar3D), mas desenhado em linhas, em escala, sem perspectiva.
import type { ReactNode } from "react";
import type { Galpao } from "@/domain/galpao";

type P = [number, number];
const A15 = (15 * Math.PI) / 180, CA = Math.cos(A15), SA = Math.sin(A15);
const somaM = (a: number[]) => Math.round(a.reduce((s, v) => s + v, 0) * 100) / 100;
/** 7 → "7,0"; 2.7 → "2,70"; 14.94 → "14,94" (como nos projetos de montagem). */
export const cotaTxt = (m: number) => { const r = Math.round(m * 100) / 100; return (Number.isInteger(r) ? r.toFixed(1) : r.toFixed(2)).replace(".", ","); };

/** Medidas do galpão, iguais às do 3D. */
export function geometria(S: Galpao) {
  const gv = S.larg === 15 ? 7 : 10, Lh = somaM(S.meia), Xs = 0.45 + Lh * CA + 0.26, colL = somaM(S.colComp);
  const Hc = 0.05 + colL, yS = Hc - 0.25, yCum = yS + Lh * SA - 0.15;
  const vaos = [...Array(S.nG).fill(gv), ...Array(S.nP).fill(5)] as number[];
  const zT = [0];
  vaos.forEach((v) => zT.push(zT[zT.length - 1] + v + 0.5));
  const lig = (i: number) => (vaos[i] === 5 && S.nP && i >= S.nG ? S.ligP : S.ligG);
  return { Lh, Xs, colL, Hc, yS, yCum, topo: yCum + 0.15, vaos, zT, L: zT[zT.length - 1], lig };
}

const COR = { trelica: "#4b5563", diag: "#7b8594", conexao: "#20365F", conexaoFundo: "#dde5f3", cota: "#111827", num: "#F5B800" };

/** Monta os elementos de um desenho em metros (y para cima) e devolve o SVG já enquadrado. */
class Prancha {
  itens: ReactNode[] = [];
  min: P = [Infinity, Infinity]; max: P = [-Infinity, -Infinity];
  k = 0;
  constructor(public fs: number, public sw: number) {}
  /** metros → unidades do SVG (cm, y para baixo) */
  v = ([x, y]: P): P => [x * 100, -y * 100];
  marca(...ps: P[]) { ps.forEach(([x, y]) => { this.min = [Math.min(this.min[0], x), Math.min(this.min[1], y)]; this.max = [Math.max(this.max[0], x), Math.max(this.max[1], y)]; }); }
  add(n: ReactNode, ...ps: P[]) { this.itens.push(n); this.marca(...ps); }
  id() { return this.k++; }

  /** Treliça Q30 de a até b (eixo), face de 0,30 m: banzos de tubo 50 mm, diagonais de 25 mm em zigue-zague
   * e chapa de conexão em cada ponta (as peças ficam separadas por uma emenda, como na montagem). */
  trelica(a: P, b: P, w = 0.3) {
    const A = this.v(a), B = this.v(b), dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy);
    if (L < 1) return;
    const u = [dx / L, dy / L], n = [-u[1], u[0]], h = (w * 100) / 2, tb = 5, g = 1.2, t0 = g, t1 = L - g;
    const q = (t: number, s: number): P => [A[0] + u[0] * t + n[0] * s, A[1] + u[1] * t + n[1] * s];
    const s = (p: P[]) => p.map((x) => x.join(",")).join(" ");
    const ln = Math.max(0.5, this.sw * 0.3);
    const passo = Math.max(1, Math.round((t1 - t0 - 4) / (w * 100)));
    const zig: P[] = []; for (let i = 0; i <= passo; i++) zig.push(q(t0 + 2 + ((t1 - t0 - 4) * i) / passo, i % 2 ? h - tb : -(h - tb)));
    const chapa = (t: number, d: number) => s([q(t, h + 1), q(t + d, h + 1), q(t + d, -h - 1), q(t, -h - 1)]);
    this.add(
      <g key={this.id()}>
        <polyline points={s(zig)} fill="none" stroke="#8a94a2" strokeWidth={2.6} strokeLinejoin="round" />
        <polygon points={s([q(t0, h), q(t1, h), q(t1, h - tb), q(t0, h - tb)])} fill="#cfd5dd" stroke="#374151" strokeWidth={ln} />
        <polygon points={s([q(t0, -h), q(t1, -h), q(t1, -h + tb), q(t0, -h + tb)])} fill="#cfd5dd" stroke="#374151" strokeWidth={ln} />
        <polygon points={chapa(t0, 2)} fill="#374151" />
        <polygon points={chapa(t1 - 2, 2)} fill="#374151" />
      </g>,
      q(0, h), q(L, h), q(L, -h), q(0, -h),
    );
  }
  /** Polígono (metros) com contorno azul TCI; com "x" desenha o travamento em X das caixas de treliça. */
  poligono(ps: P[], fundo: string, x = false) {
    const V = ps.map(this.v), s = V.map((p) => p.join(",")).join(" "), ln = Math.max(0.6, this.sw * 0.45);
    this.add(<g key={this.id()}><polygon points={s} fill={fundo} stroke={COR.conexao} strokeWidth={ln} />
      {x && V.length === 4 && <><line x1={V[0][0]} y1={V[0][1]} x2={V[2][0]} y2={V[2][1]} stroke={COR.conexao} strokeWidth={ln * 0.7} /><line x1={V[1][0]} y1={V[1][1]} x2={V[3][0]} y2={V[3][1]} stroke={COR.conexao} strokeWidth={ln * 0.7} /></>}</g>, ...V);
  }
  /** Caixa de conexão com travamento em X (sleeve, cumeeira vista de lado). */
  caixaX(c: P, w: number, h: number) { const [x, y] = c; this.poligono([[x - w / 2, y - h / 2], [x + w / 2, y - h / 2], [x + w / 2, y + h / 2], [x - w / 2, y + h / 2]], COR.conexaoFundo, true); }
  /** Sapata: chapa de 0,75 m no chão e dois fincos cravados. */
  sapata(x: number) {
    this.poligono([[x - 0.375, 0], [x + 0.375, 0], [x + 0.375, 0.05], [x - 0.375, 0.05]], COR.conexao);
    [-0.28, 0.28].forEach((d) => this.poligono([[x + d - 0.02, 0], [x + d + 0.02, 0], [x + d + 0.02, -0.4], [x + d, -0.48], [x + d - 0.02, -0.4]], "#6b7280"));
  }
  /** Linha do chão com hachura, como em desenho técnico. */
  chao(x1: number, x2: number) {
    const A = this.v([x1, 0]), B = this.v([x2, 0]), p = this.fs * 0.9, ln = Math.max(0.6, this.sw * 0.5), riscos: ReactNode[] = [];
    for (let x = A[0]; x <= B[0]; x += p) riscos.push(<line key={x} x1={x} y1={A[1]} x2={x - p * 0.6} y2={A[1] + p * 0.6} stroke="#9aa3ae" strokeWidth={ln * 0.7} />);
    this.add(<g key={this.id()}><line x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke="#4b5563" strokeWidth={ln * 1.4} />{riscos}</g>, A, [B[0], B[1] + p * 0.6]);
  }
  /** Peça de conexão (sapata, sleeve, cumeeira, pau de carga): retângulo azul claro. */
  caixa(c: P, w: number, h: number, escuro = false) {
    const [x, y] = this.v(c);
    this.add(<rect key={this.id()} x={x - w * 50} y={y - h * 50} width={w * 100} height={h * 100} fill={escuro ? COR.conexao : COR.conexaoFundo} stroke={COR.conexao} strokeWidth={this.sw} />,
      [x - w * 50, y - h * 50], [x + w * 50, y + h * 50]);
  }
  linha(a: P, b: P, tracejada = false) {
    const A = this.v(a), B = this.v(b);
    this.add(<line key={this.id()} x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke="#9aa3ae" strokeWidth={this.sw * 0.8} strokeDasharray={tracejada ? `${this.fs * 0.5} ${this.fs * 0.3}` : undefined} />, A, B);
  }
  /** Cota: linha de medida entre A e B (metros), com chamadas saindo dos pontos fa e fb da peça. */
  cota(A: P, B: P, fa: P, fb: P, txt: string) {
    const a = this.v(A), b = this.v(B), pa = this.v(fa), pb = this.v(fb), f = this.fs;
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy); if (L < 1) return;
    const u = [dx / L, dy / L];
    let ang = (Math.atan2(dy, dx) * 180) / Math.PI; if (ang > 90.5 || ang < -89.5) ang += 180;
    const r = (ang * Math.PI) / 180, nrm = [Math.sin(r), -Math.cos(r)];
    const mx = (a[0] + b[0]) / 2 + nrm[0] * f * 0.55, my = (a[1] + b[1]) / 2 + nrm[1] * f * 0.55;
    const ext = (p: P, q: P) => { const ex = q[0] - p[0], ey = q[1] - p[1], el = Math.hypot(ex, ey); if (el < 1) return null; const e = [ex / el, ey / el];
      return <line x1={p[0] + e[0] * f * 0.25} y1={p[1] + e[1] * f * 0.25} x2={q[0] + e[0] * f * 0.35} y2={q[1] + e[1] * f * 0.35} stroke="#6b7280" strokeWidth={this.sw * 0.45} />; };
    const tick = (p: P) => { const t = f * 0.32, d = [(u[0] + -u[1]) * t, (u[1] + u[0]) * t];
      return <line x1={p[0] - d[0]} y1={p[1] - d[1]} x2={p[0] + d[0]} y2={p[1] + d[1]} stroke={COR.cota} strokeWidth={this.sw * 1.3} />; };
    this.add(
      <g key={this.id()}>
        {ext(pa, a)}{ext(pb, b)}
        <line x1={a[0] - u[0] * f * 0.3} y1={a[1] - u[1] * f * 0.3} x2={b[0] + u[0] * f * 0.3} y2={b[1] + u[1] * f * 0.3} stroke={COR.cota} strokeWidth={this.sw * 0.7} />
        {tick(a)}{tick(b)}
        <text x={mx} y={my} fontSize={f} textAnchor="middle" dominantBaseline="middle" fill={COR.cota} fontFamily="Verdana, Arial, sans-serif" transform={`rotate(${ang} ${mx} ${my})`}>{txt}</text>
      </g>,
      a, b, [mx - f * 2, my - f], [mx + f * 2, my + f],
    );
  }
  hcota(x1: number, x2: number, y: number, f1: number, f2: number, txt?: string) { this.cota([x1, y], [x2, y], [x1, f1], [x2, f2], txt ?? cotaTxt(Math.abs(x2 - x1))); }
  vcota(y1: number, y2: number, x: number, f1: number, f2: number, txt?: string) { this.cota([x, y1], [x, y2], [f1, y1], [f2, y2], txt ?? cotaTxt(Math.abs(y2 - y1))); }
  /** Nome de peça com linha de chamada (texto azul TCI). */
  nota(p: P, t: P, txt: string, lado: "start" | "end" | "middle" = "start") {
    const A = this.v(p), T = this.v(t), f = this.fs * 0.85;
    const w = txt.length * f * 0.6, x0 = lado === "start" ? T[0] : lado === "end" ? T[0] - w : T[0] - w / 2;
    this.add(
      <g key={this.id()}>
        <line x1={A[0]} y1={A[1]} x2={T[0]} y2={T[1]} stroke={COR.conexao} strokeWidth={this.sw * 0.6} />
        <circle cx={A[0]} cy={A[1]} r={f * 0.18} fill={COR.conexao} />
        <text x={T[0] + (lado === "start" ? f * 0.25 : lado === "end" ? -f * 0.25 : 0)} y={T[1]} fontSize={f} fontWeight={700} textAnchor={lado} dominantBaseline="middle" fill={COR.conexao} fontFamily="Verdana, Arial, sans-serif">{txt}</text>
      </g>,
      A, [x0 - f * 0.4, T[1] - f], [x0 + w + f * 0.4, T[1] + f],
    );
  }
  /** Número da tesoura (T1 = frente) em círculo amarelo. */
  numero(c: P, txt: string) {
    const [x, y] = this.v(c), r = this.fs * 0.95;
    this.add(<g key={this.id()}><circle cx={x} cy={y} r={r} fill={COR.num} stroke={COR.conexao} strokeWidth={this.sw} />
      <text x={x} y={y} fontSize={this.fs * 0.85} fontWeight={700} textAnchor="middle" dominantBaseline="central" fill={COR.conexao} fontFamily="Verdana, Arial, sans-serif">{txt}</text></g>,
    [x - r, y - r], [x + r, y + r]);
  }
  svg(titulo: string) {
    const m = this.fs * 0.8, [x0, y0] = this.min, [x1, y1] = this.max;
    return (
      <svg viewBox={`${x0 - m} ${y0 - m} ${x1 - x0 + 2 * m} ${y1 - y0 + 2 * m}`} preserveAspectRatio="xMidYMid meet" className="h-full w-full" role="img" aria-label={titulo}>
        <rect x={x0 - m} y={y0 - m} width={x1 - x0 + 2 * m} height={y1 - y0 + 2 * m} fill="#fff" />
        {this.itens}
      </svg>
    );
  }
}

/** Tamanho do texto proporcional ao desenho, para ficar legível no papel. */
const escala = (ext: number) => { const fs = Math.min(120, Math.max(16, ext * 100 * 0.017)); return { fs, sw: fs * 0.07 }; };

const Lh2 = (L: number) => L * 0.55;

export function VistaFrente({ S }: { S: Galpao }) {
  const g = geometria(S), { Xs, Hc, yS, yCum, topo } = g, { fs, sw } = escala(2 * Xs + 2);
  const p = new Prancha(fs, sw), d = fs / 100;
  p.chao(-Xs - 0.9, Xs + 0.9);
  [-1, 1].forEach((sd) => {
    const x = sd * Xs;
    p.sapata(x);
    let y = 0.05; S.colComp.forEach((c) => { p.trelica([x, y], [x, y + c]); y += c; });
    // sleeve na cabeça da coluna e grau (peça inclinada a 15° que recebe a meia tesoura)
    p.caixaX([x, Hc - 0.3], 0.42, 0.5);
    const xi = x - sd * 0.21, xg = sd * (Xs - 0.45), dg = Math.abs(xg - xi) * Math.tan(A15);
    p.poligono([[xi, yS - dg - 0.15], [xg, yS - 0.15], [xg, yS + 0.15], [xi, yS - dg + 0.15]], COR.conexaoFundo);
    p.caixa([x, Hc + 0.04], 0.5, 0.08, true);
    let acc = 0; const x0 = sd * (Xs - 0.45);
    S.meia.forEach((m) => { p.trelica([x0 - sd * acc * CA, yS + acc * SA], [x0 - sd * (acc + m) * CA, yS + (acc + m) * SA]); acc += m; });
  });
  // cumeeira BH: recebe as duas meias tesouras no alto
  p.poligono([[-0.3, yCum - 0.15], [0.3, yCum - 0.15], [0.3, yCum + 0.2], [0, yCum + 0.2 + 0.3 * Math.tan(A15)], [-0.3, yCum + 0.2]], COR.conexaoFundo);
  // cotas
  p.hcota(-Xs, Xs, -4 * d, 0, 0, `${cotaTxt(2 * Xs)} (eixo das colunas)`);
  let y = 0.05; S.colComp.forEach((c) => { p.vcota(y, y + c, -Xs - 3 * d, -Xs - 0.15, -Xs - 0.15); y += c; });
  p.vcota(0, Hc, -Xs - 6.5 * d, -Xs - 0.4, -Xs - 0.4, `${cotaTxt(Hc)} (altura da coluna)`);
  p.vcota(0, topo, Xs + 4 * d, Xs + 0.4, 0, `${cotaTxt(topo)} (cumeeira)`);
  [-1, 1].forEach((sd) => {
    let acc = 0; const x0 = sd * (Xs - 0.45), off = 2.6 * d;
    S.meia.forEach((m) => {
      const a: P = [x0 - sd * acc * CA, yS + acc * SA], b: P = [x0 - sd * (acc + m) * CA, yS + (acc + m) * SA];
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
      let nn: P = [-u[1], u[0]]; if (nn[1] < 0) nn = [-nn[0], -nn[1]];
      p.cota([a[0] + nn[0] * off, a[1] + nn[1] * off], [b[0] + nn[0] * off, b[1] + nn[1] * off], a, b, cotaTxt(m)); acc += m;
    });
  });
  // nomes das peças, por dentro do galpão (esquerda: topo da coluna; direita: coluna e sapata)
  p.nota([-Xs, Hc + 0.08], [-Xs + 1.5, Hc - 0.5], "Pau de carga");
  p.nota([-Xs + 0.22, Hc - 0.3], [-Xs + 1.5, Hc - 1.3], "Sleeve + grau");
  p.nota([Xs - 0.15, Hc * 0.5], [Xs - 1.5, Hc * 0.5], "Coluna Q30", "end");
  p.nota([Xs - 0.3, 0.05], [Xs - 1.5, 0.55], "Sapata", "end");
  p.nota([0, yCum - 0.15], [0, yCum - 1.2], "Cumeeira BH", "middle");
  const mt = Lh2(g.Lh);
  p.nota([(Xs - 0.45) - mt * CA, yS + mt * SA - 0.15], [Xs * 0.42, yS - 1.0], "Meia tesoura", "middle");
  return p.svg("Vista de frente");
}

export function VistaLateral({ S }: { S: Galpao }) {
  const g = geometria(S), { Hc, yS, yCum, topo, zT, L } = g, { fs, sw } = escala(L + 2);
  const p = new Prancha(fs, sw), d = fs / 100;
  p.chao(-0.9, L + 0.9);
  zT.forEach((z, i) => {
    p.sapata(z);
    let y = 0.05; S.colComp.forEach((c) => { p.trelica([z, y], [z, y + c]); y += c; });
    p.trelica([z, yS], [z, topo]);
    p.caixaX([z, Hc - 0.3], 0.42, 0.5);
    p.caixaX([z, yCum], 0.3, 0.3);
    p.numero([z, topo + 3.2 * d], "T" + (i + 1));
    if (i < zT.length - 1) {
      let a = 0.25; g.lig(i).forEach((c) => { p.trelica([z + a, yS], [z + a + c, yS]); a += c; });
      let b = 0.39; g.lig(i).forEach((c) => { p.trelica([z + b, topo], [z + b + c, topo]); b += c; });
    }
  });
  // cotas: peças das ligações (embaixo do beiral), eixos dos vãos e comprimento total
  zT.slice(0, -1).forEach((z, i) => {
    let a = 0.25; g.lig(i).forEach((c) => { p.hcota(z + a, z + a + c, yS - 0.15 - 2.6 * d, yS - 0.15, yS - 0.15); a += c; });
    p.hcota(z, zT[i + 1], -3.5 * d, 0, 0);
  });
  p.hcota(0, L, -7 * d, 0, 0, `${cotaTxt(L)} (comprimento total)`);
  p.vcota(0, Hc, -3.5 * d, -0.4, -0.4);
  const zu = zT[zT.length - 2] ?? 0, xr = L + 2.2 * d;
  if (zT.length > 1) {
    p.nota([zu + 0.39 + 1.2, topo + 0.15], [xr, topo + 1.4 * d], "Ligação da cumeeira");
    p.nota([zu + 0.25 + 1.2, yS - 0.15], [xr, yS - 0.6 * d], "Ligação do beiral");
  }
  p.nota([L, (yS + topo) / 2], [xr, (yS + topo) / 2 + 0.4 * d], "Tesoura (de lado)");
  p.nota([L + 0.15, Hc * 0.45], [xr, Hc * 0.45], "Coluna Q30");
  p.nota([L + 0.3, 0.05], [xr, 0.9 * d], "Sapata");
  p.vcota(0, topo, -7 * d, -0.4, -0.15, `${cotaTxt(topo)} (cumeeira)`);
  return p.svg("Vista lateral");
}

export function VistaPlanta({ S }: { S: Galpao }) {
  const g = geometria(S), { Xs, zT, L } = g, { fs, sw } = escala(L + 2);
  const p = new Prancha(fs, sw), d = fs / 100;
  // na planta: z (comprimento) na horizontal, x (largura) na vertical
  zT.forEach((z, i) => {
    [-1, 1].forEach((sd) => {
      p.caixa([z, sd * Xs], 0.36, 0.36, true);
      let acc = 0; const x0 = sd * (Xs - 0.45);
      p.trelica([z, sd * Xs], [z, x0]);
      S.meia.forEach((m) => { p.trelica([z, x0 - sd * acc * CA], [z, x0 - sd * (acc + m) * CA]); acc += m; });
    });
    p.caixa([z, 0], 0.3, 0.6);
    p.numero([z, Xs + 3.6 * d], "T" + (i + 1));
    if (i < zT.length - 1) {
      [-1, 1].forEach((sd) => { let a = 0.25; g.lig(i).forEach((c) => { p.trelica([z + a, sd * Xs], [z + a + c, sd * Xs]); a += c; }); });
      let b = 0.39; g.lig(i).forEach((c) => { p.trelica([z + b, 0], [z + b + c, 0]); b += c; });
    }
  });
  zT.slice(0, -1).forEach((z, i) => {
    p.hcota(z, zT[i + 1], -Xs - 3 * d, -Xs - 0.2, -Xs - 0.2);
    let a = 0.25; g.lig(i).forEach((c) => { p.hcota(z + a, z + a + c, Xs + 1.5 * d, Xs + 0.15, Xs + 0.15); a += c; });
  });
  p.hcota(0, L, -Xs - 6.3 * d, -Xs - 0.2, -Xs - 0.2, `${cotaTxt(L)} (comprimento total)`);
  p.vcota(-Xs, Xs, -3.5 * d, -0.2, -0.2, `${cotaTxt(2 * Xs)} (eixo)`);
  const zu = zT[zT.length - 2] ?? 0, xr = L + 2.2 * d, xm = (Xs - 0.45) - g.Lh * 0.6 * CA;
  if (zT.length > 1) {
    p.nota([zu + 0.25 + 1.2, Xs], [xr, Xs + 1.2 * d], "Ligação lateral");
    p.nota([zu + 0.39 + 1.2, 0], [xr, 0.9 * d], "Ligação da cumeeira");
  }
  p.nota([L, xm], [xr, xm], "Meia tesoura");
  p.nota([L, 0], [xr, -0.9 * d], "Cumeeira BH");
  p.nota([L + 0.18, -Xs], [xr, -Xs - 0.6 * d], "Coluna + sapata");
  return p.svg("Planta (vista de cima)");
}
