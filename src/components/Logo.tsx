// Logo oficial "tci Group", redesenhado em vetor a partir da imagem enviada pelo gestor (24/11/2026).
// Raios do sol: x1, y1, x2, y2, espessura.
const RAIOS = [
  [238, 147, 238, 188, 28], [276, 197, 300, 164, 26], [304, 229, 332, 213, 20], [303, 270, 330, 270, 18],
  [346, 271, 429, 271, 30], [337, 320, 396, 357, 31], [299, 355, 331, 412, 31], [247, 368, 247, 438, 32],
  [198, 355, 166, 411, 30], [165, 321, 110, 349, 30], [104, 271, 152, 271, 30], [125, 205, 164, 227, 26], [178, 162, 194, 198, 26],
];

/** `claro`: letras brancas para fundo azul. Sem ele, letras azuis para papel branco. */
export default function Logo({ claro = false, slogan = false, soSol = false, largura = 160 }: { claro?: boolean; slogan?: boolean; soSol?: boolean; largura?: number }) {
  const cor = claro ? "#FFFFFF" : "#20365F";
  const altura = slogan ? 405 : 305;
  const fonte = "'Segoe UI', system-ui, Arial, sans-serif";
  return (
    <svg role="img" aria-label="tci Group — Soluções para seu evento" width={largura} height={Math.round((largura * (soSol ? 305 : altura)) / (soSol ? 345 : 690))} viewBox={soSol ? "95 140 345 305" : `95 140 690 ${altura}`} style={{ display: "block", flexShrink: 0 }}>
      {RAIOS.map(([x1, y1, x2, y2, w]) => <line key={`${x1}-${y1}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#FFC30A" strokeWidth={w} />)}
      {!soSol && <g fill={cor}>
        <path d="M458 216H477V178H512V216H544V245H512V300Q512 324 530 324H545V354H522Q477 354 477 305V245H458Z" />
        <path d="M665.6 262A48 55 0 1 0 660 318" fill="none" stroke={cor} strokeWidth="35" />
        <path d="M715 162H747V194H715ZM699 216H737Q747 216 747 228V324H765V354H731Q714 354 714 338V245H699Z" />
        <text x="544" y="426" fontFamily={fonte} fontStyle="italic" fontSize="76" textLength="222" lengthAdjust="spacingAndGlyphs">Group</text>
        {slogan && <text x="106" y="530" fontFamily={fonte} fontWeight="700" fontSize="54" textLength="668" lengthAdjust="spacingAndGlyphs">Soluções para seu evento</text>}
      </g>}
    </svg>
  );
}
