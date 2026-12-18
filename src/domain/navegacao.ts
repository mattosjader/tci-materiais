// Navegação: de onde a pessoa veio (botão "Voltar") e o estado das telas para quando ela voltar.
// Tudo fica só nesta aba do navegador (sessionStorage); nada disso vai para o banco.

const NOMES: [RegExp, string][] = [
  [/^\/projetos\/novo/, "Novo projeto"],
  [/^\/projetos\/./, "Projeto"],
  [/^\/admin\/usuarios/, "Usuários"],
  [/^\/admin\/auditoria/, "Histórico de alterações"],
  [/^\/admin/, "Configurações"],
  [/^\/novidades/, "Novidades"],
  [/^\/$/, "Projetos"],
];

const partes = (url: string) => ({ caminho: url.split("?")[0] });

/** Nome da tela para o botão ("Voltar para Faltas do Dia"). */
export function nomeTela(url: string) {
  return NOMES.find(([r]) => r.test(partes(url).caminho))?.[1] ?? "tela anterior";
}

/** O que conta como "outra tela". Trocar só o mês ou o setor continua na mesma tela. */
export const chaveTela = (url: string) => partes(url).caminho;

/** Para onde ir quando não há tela anterior (a pessoa abriu o endereço direto). null = já está na tela principal. */
export function telaAcima(url: string): string | null {
  const { caminho } = partes(url);
  if (caminho === "/") return null;
  if (caminho.startsWith("/projetos")) return "/";
  return caminho.slice(0, caminho.lastIndexOf("/")) || "/";
}

/** Atualiza a pilha de telas visitadas. `modo`: "volta" = a pessoa voltou; "troca" = a tela atual foi substituída. */
export function registrar(pilha: string[], url: string, modo: "ida" | "volta" | "troca"): string[] {
  const k = chaveTela(url);
  if (modo === "troca") return [...pilha.slice(0, -1), url];
  if (pilha.length && chaveTela(pilha[pilha.length - 1]) === k) return [...pilha.slice(0, -1), url];
  if (modo === "volta") {
    for (let i = pilha.length - 2; i >= 0; i--) if (chaveTela(pilha[i]) === k) return [...pilha.slice(0, i), url];
  }
  return [...pilha, url].slice(-60);
}

// ------------------------------------------------------------------ Navegador
const PILHA = "tci-materiais-pilha";
const ler = <T,>(chave: string, padrao: T): T => { try { const v = sessionStorage.getItem(chave); return v === null ? padrao : (JSON.parse(v) as T); } catch { return padrao; } };
const gravar = (chave: string, v: unknown) => { try { sessionStorage.setItem(chave, JSON.stringify(v)); } catch { /* sem espaço ou bloqueado: só não lembra */ } };

let modo: "ida" | "volta" | "troca" = "ida";
let saindoDe: string | null = null;
let atual = "";

/** Verdadeiro enquanto a tela está abrindo por causa de um "voltar" (só aí filtros e posição são recuperados). */
export const estaVoltando = () => modo === "volta";
/** Chame antes de router.replace quando o endereço novo é de outra tela (ex.: "nova atividade" virou a atividade criada). */
export const marcarTroca = () => { modo = "troca"; };
export const lerEstado = <T,>(chave: string, padrao: T): T => ler(`tci-tela-${chave}`, padrao);
export const gravarEstado = (chave: string, v: unknown) => gravar(`tci-tela-${chave}`, v);

const aqui = () => window.location.pathname + window.location.search;

/** Liga os ouvintes do navegador; devolve a função que desliga. */
export function ligarNavegacao() {
  // O navegador pode redesenhar a tela antes de avisar "popstate"; por isso o botão marca a volta no clique e, no gesto
  // do celular, vale o aviso que chega antes (Navigation API). Se a tela já foi registrada, não marca de novo.
  const marcarVolta = () => { if (atual !== aqui()) modo = "volta"; };
  const pop = () => {
    marcarVolta();
    // Cliques repetidos na mesma tela deixam entradas iguais no navegador: continua até sair dela
    if (saindoDe && chaveTela(aqui()) === saindoDe) { modo = "volta"; window.history.back(); return; }
    saindoDe = null;
  };
  let espera = 0;
  const rolou = () => { window.clearTimeout(espera); const url = atual; espera = window.setTimeout(() => { if (url === atual) gravarEstado(`rolagem:${url}`, window.scrollY); }, 120); };
  // No clique que abre outra tela, guarda a posição exata
  const clicou = () => { if (atual) gravarEstado(`rolagem:${atual}`, window.scrollY); };
  window.addEventListener("click", clicou, true);
  const nav = (window as unknown as { navigation?: EventTarget }).navigation;
  const entrada = (e: Event) => { if ((e as Event & { navigationType?: string }).navigationType === "traverse") marcarVolta(); };
  nav?.addEventListener("currententrychange", entrada);
  window.addEventListener("popstate", pop, true);
  window.addEventListener("scroll", rolou, { passive: true });
  return () => { window.removeEventListener("click", clicou, true); nav?.removeEventListener("currententrychange", entrada); window.removeEventListener("popstate", pop, true); window.removeEventListener("scroll", rolou); window.clearTimeout(espera); };
}

/** A tela mudou: atualiza a pilha e devolve o endereço da tela anterior (ou null). */
export function telaAberta(url: string): string | null {
  const pilha = registrar(ler<string[]>(PILHA, []), url, modo);
  gravar(PILHA, pilha);
  const voltou = modo === "volta";
  modo = "ida";
  atual = url;
  if (voltou) {
    const y = lerEstado(`rolagem:${url}`, 0);
    if (y > 0) window.requestAnimationFrame(() => window.scrollTo(0, y));
  }
  return pilha.length > 1 ? pilha[pilha.length - 2] : null;
}
/** Apaga o que esta aba lembrava (telas visitadas, filtros e posições). Usado na tela de entrada. */
export function esquecerTelas() {
  modo = "ida"; saindoDe = null; atual = "";
  try { for (const k of Object.keys(sessionStorage)) if (k === PILHA || k.startsWith("tci-tela-")) sessionStorage.removeItem(k); } catch { /* bloqueado: nada foi guardado */ }
}

/** Volta de verdade no histórico do navegador (assim o gesto de voltar do celular continua combinando). */
export function voltarTela() { saindoDe = chaveTela(aqui()); modo = "volta"; window.history.back(); }

/** Volta para a tela anterior; sem tela anterior, sobe um nível. */
export function voltarOuSubir(irPara: (url: string) => void) {
  if (ler<string[]>(PILHA, []).length > 1) voltarTela();
  else { const acima = telaAcima(aqui()); if (acima) irPara(acima); }
}

// ------------------------------------------------------------------ Mudanças não salvas
const pendentes = new Set<symbol>();
export const marcarNaoSalvo = (id: symbol, sim: boolean) => { if (sim) pendentes.add(id); else pendentes.delete(id); };
/** Pergunta antes de perder o que foi digitado. Sem mudança pendente, libera direto. */
export const confirmarSaida = () => pendentes.size === 0 || window.confirm("Você mudou dados e ainda não salvou. Sair sem salvar?");
export const temNaoSalvo = () => pendentes.size > 0;
