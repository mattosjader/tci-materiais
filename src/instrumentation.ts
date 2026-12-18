// Executado uma vez quando o servidor sobe: prepara o banco (tenta de novo se o banco da nuvem estiver acordando).
export async function register() {
  // O "if" precisa envolver o import: assim o Next não leva o banco para a parte que roda no "edge"
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { prepararBanco } = await import("./server/inicio");
    for (let vez = 1; ; vez++) {
      try { await prepararBanco(); return; }
      catch (e) {
        if (vez === 5) throw e;
        console.warn(`[inicio] banco não respondeu (tentativa ${vez}):`, e instanceof Error ? e.message : e);
        await new Promise((r) => setTimeout(r, vez * 2000));
      }
    }
  }
}
