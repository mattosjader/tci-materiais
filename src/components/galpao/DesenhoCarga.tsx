// Desenho da carga no caminhão: lateral (frente do caminhão à esquerda) e traseira.
// Usa a mesma estimativa da tela de caminhões: bloco de torres Q30 na frente, depois peças menores e lonas.
import { useId } from "react";
import { avaliar, fmt, posicoesTorres, type Calculo, type Caminhao, type Galpao } from "@/domain/galpao";

const CINZAS = ["#9aa5b3", "#b9c2cc"];
const m1 = (n: number) => fmt(Math.round(n * 10) / 10);

export default function DesenhoCarga({ S, c, k, impresso }: { S: Galpao; c: Calculo; k: Caminhao; impresso?: boolean }) {
  const idLivre = "livre" + useId().replace(/:/g, "");
  const a = avaliar(S, c, k);
  if (a.bloco == null) return <p className="text-sm font-semibold text-red-700">{a.msg}</p>;
  const { nW, nH, posicoes } = posicoesTorres(c, k);

  // ---------- Lateral
  const cab = 110, x0 = cab + 14, largura = 860, esc = largura / k.L, alt = k.H * esc, topo = 34, base = topo + alt;
  const linhas = Array.from({ length: nH }, (_, r) => {
    const da = posicoes.slice(r * nW, r * nW + nW);
    return da.reduce((m, p) => (p.total > m.total ? p : m), da[0]);
  });
  const hLinha = alt / nH;
  const fimBloco = x0 + a.bloco * esc;
  const fimResto = Math.min(x0 + largura, fimBloco + (a.resto ?? 0) * esc);
  const fimOcup = x0 + Math.min(k.L, a.ocup ?? 0) * esc;

  // ---------- Traseira
  const cel = 30, tw = nW * cel, th = nH * cel;

  return (
    <div className="grid gap-4">
      <figure>
        <figcaption className="mb-1 text-sm font-semibold text-tci-azul">Vista lateral: {k.n} ({m1(k.L)} m de comprimento × {m1(k.H)} m de altura)</figcaption>
        <svg viewBox={`0 0 ${x0 + largura + 20} ${base + 70}`} className={impresso ? "h-auto max-h-[100mm] w-full" : "h-auto w-full"} role="img"
          aria-label={`Carga no ${k.n}: torres até ${m1(a.bloco)} m, peças menores até ${m1(a.ocup ?? 0)} m, de ${m1(k.L)} m`}>
          <defs>
            <pattern id={idLivre} width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <line x1="0" y1="0" x2="0" y2="10" stroke="#d5dbe5" strokeWidth="3" />
            </pattern>
          </defs>
          {/* cabine */}
          <path d={`M${cab} ${base} V${base - Math.min(alt, 150)} H${cab - 60} L${cab - 100} ${base - Math.min(alt, 150) * 0.55} V${base} Z`} fill="#20365F" />
          <rect x={cab - 90} y={base - Math.min(alt, 150) * 0.85} width="40" height={Math.min(alt, 150) * 0.28} fill="#c9d6ee" rx="3" />
          {/* baú / carroceria */}
          <rect x={x0} y={topo} width={largura} height={alt} fill={`url(#${idLivre})`} stroke="#20365F" strokeWidth="3" />
          {/* torres Q30: uma faixa por camada, com as peças da posição mais comprida daquela camada */}
          {linhas.map((p, r) => {
            let x = x0;
            const y = base - (r + 1) * hLinha;
            return p.pecas.map((pc, i) => {
              const w = pc * esc, el = (
                <g key={`${r}-${i}`}>
                  <rect x={x} y={y + 1} width={w - 1.5} height={hLinha - 2} fill={CINZAS[i % 2]} stroke="#6b7685" strokeWidth="0.8" />
                  {w > 22 && hLinha > 13 && <text x={x + w / 2} y={y + hLinha / 2 + 4} fontSize={Math.min(12, hLinha - 4)} textAnchor="middle" fill="#1f2937">{fmt(pc)}</text>}
                </g>
              );
              x += w;
              return el;
            });
          })}
          {/* peças menores e lonas */}
          {fimResto > fimBloco + 1 && <rect x={fimBloco} y={topo} width={fimResto - fimBloco} height={alt} fill="#3D62AE" opacity="0.85" />}
          {/* cotas */}
          <g fontSize="14" fill="#20365F">
            <line x1={x0} y1={base + 18} x2={x0 + largura} y2={base + 18} stroke="#20365F" />
            <text x={x0 + largura / 2} y={base + 36} textAnchor="middle">Comprimento útil {m1(k.L)} m</text>
            <line x1={x0} y1={base + 46} x2={fimOcup} y2={base + 46} stroke={a.st === "no" ? "#b42318" : "#17864A"} strokeWidth="3" />
            <text x={x0} y={base + 64} fill={a.st === "no" ? "#b42318" : "#17864A"} fontWeight="700">Ocupado ≈ {m1(a.ocup ?? 0)} m</text>
            {a.sobra != null && a.sobra > 0 && <text x={x0 + largura} y={base + 64} textAnchor="end">Livre ≈ {m1(a.sobra)} m</text>}
            <text x={x0} y={22}>Frente (cabine)</text>
            <text x={x0 + largura} y={22} textAnchor="end">Traseira</text>
          </g>
        </svg>
      </figure>

      <div className="grid gap-4 sm:grid-cols-[auto_1fr] sm:items-start">
        <figure>
          <figcaption className="mb-1 text-sm font-semibold text-tci-azul">Vista da traseira: {nW} × {nH} posições de 0,30 m</figcaption>
          <svg viewBox={`0 0 ${tw + 4} ${th + 4}`} className={impresso ? "h-auto w-full max-w-[150px]" : "h-auto w-full max-w-[280px]"} role="img" aria-label={`${nW} torres na largura por ${nH} na altura`}>
            {posicoes.map((p, i) => {
              const col = i % nW, lin = Math.floor(i / nW);
              return <rect key={i} x={2 + col * cel} y={2 + (nH - 1 - lin) * cel} width={cel - 3} height={cel - 3} rx="3"
                fill={p.total ? "#9aa5b3" : "#fff"} stroke="#6b7685" strokeWidth="1" />;
            })}
          </svg>
        </figure>
        <ul className="list-disc space-y-1 pl-5 text-[13px] text-gray-700">
          <li><b>Cinza:</b> torres Q30 ({a.pcs} peças), as maiores primeiro, encostadas na frente. Cada faixa é uma camada; os números são o comprimento de cada peça (m).</li>
          <li><b>Azul:</b> sleeves, cumeeiras, sapatas, lonas, tubos e diversos: {(a.resto ?? 0) < 0.05 ? "cabem nos espaços atrás das torres mais curtas" : `cerca de ${m1(a.resto ?? 0)} m depois das torres`}.</li>
          <li><b>Riscado:</b> espaço livre.</li>
          <li className="text-gray-600">É uma estimativa para ter noção de espaço, não um plano de carga.</li>
        </ul>
      </div>
    </div>
  );
}
