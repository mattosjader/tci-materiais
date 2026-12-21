"use client";
// Tela de um projeto de galpão: dados do projeto, passos, 3D, relação e caminhões. Salva na nuvem.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { calcular, conferir, lerDados, type DadosProjeto } from "@/domain/galpao";
import { marcarNaoSalvo, marcarTroca } from "@/domain/navegacao";
import { salvarProjeto } from "@/app/(app)/projetos/acoes";
import Passos from "./Passos";
import Galpao3D from "./Galpao3D";
import { Caminhoes, Relacao } from "./Resultado";
import FolhaImpressao, { TAMANHO_FOTOS } from "./FolhaImpressao";
import type { Cena3D, Fotos } from "./motor3d";

export interface ProjetoTela {
  id?: number; versao?: number; nome: string; local: string; dataEvento: string; observacao: string; dados: string;
}

type Info = Pick<ProjetoTela, "nome" | "local" | "dataEvento" | "observacao">;

export default function EditorProjeto({ projeto, podeEditar }: { projeto: ProjetoTela; podeEditar: boolean }) {
  const router = useRouter();
  const [d, setD] = useState<DadosProjeto>(() => lerDados(projeto.dados));
  const [info, setInfo] = useState<Info>({ nome: projeto.nome, local: projeto.local, dataEvento: projeto.dataEvento, observacao: projeto.observacao });
  const [id, setId] = useState(projeto.id);
  const [versao, setVersao] = useState(projeto.versao);
  const [salvoComo, setSalvoComo] = useState(() => JSON.stringify([info, lerDados(projeto.dados)]));
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");
  const [aviso, setAviso] = useState("");
  const tempo = useRef(0);
  const chaveSujo = useRef(Symbol("projeto"));
  const cena = useRef<Cena3D | null>(null);
  const [folha, setFolha] = useState<{ fotos: Fotos | null } | null>(null);
  const [gerandoPdf, setGerandoPdf] = useState(false);

  const avisar = useCallback((m: string) => { setAviso(m); window.clearTimeout(tempo.current); tempo.current = window.setTimeout(() => setAviso(""), 2200); }, []);
  const sujo = podeEditar && JSON.stringify([info, d]) !== salvoComo;
  useEffect(() => { const k = chaveSujo.current; marcarNaoSalvo(k, sujo); return () => marcarNaoSalvo(k, false); }, [sujo]);
  useEffect(() => {
    if (!sujo) return;
    const sair = (e: BeforeUnloadEvent) => { e.preventDefault(); };
    window.addEventListener("beforeunload", sair);
    return () => window.removeEventListener("beforeunload", sair);
  }, [sujo]);

  const S = d.S;
  const pronto = d.gerado && conferir(S).tudo;
  const c = useMemo(() => (pronto ? calcular(S) : null), [pronto, S]);
  const mudar = (f: (d: DadosProjeto) => DadosProjeto) => setD(f);

  const nomeArquivo = () => `Relação - ${info.nome.trim() || "galpão"}`;
  const quadro = () => new Promise((r) => { let ok = false; const fim = () => { if (!ok) { ok = true; r(null); } }; requestAnimationFrame(() => requestAnimationFrame(fim)); setTimeout(fim, 150); });

  /** Monta a folha (relação + desenho de montagem) e espera as imagens ficarem prontas. */
  async function montarFolha() {
    let fotos: Fotos | null = null;
    try { fotos = cena.current?.fotos(TAMANHO_FOTOS as unknown as Record<string, [number, number]>) ?? null; } catch (e) { console.error(e); }
    setFolha({ fotos });
    await quadro();
    await Promise.all([...document.querySelectorAll<HTMLImageElement>(".folha-impressao img")].map((i) => i.decode().catch(() => undefined)));
  }

  /** Gera o arquivo PDF no próprio navegador: sai sempre colorido, sem depender da impressora. */
  async function baixarPdf() {
    if (gerandoPdf) return;
    setGerandoPdf(true);
    try {
      await montarFolha();
      document.body.classList.add("capturando");
      await quadro();
      const [{ toJpeg }, { jsPDF }] = await Promise.all([import("html-to-image"), import("jspdf")]);
      const paginas = [...document.querySelectorAll<HTMLElement>(".folha-impressao section")];
      const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4", compress: true });
      for (let i = 0; i < paginas.length; i++) {
        const p = paginas[i], deitada = p.classList.contains("pagina-desenho");
        if (i > 0) pdf.addPage("a4", deitada ? "landscape" : "portrait");
        const img = await toJpeg(p, { pixelRatio: deitada ? 3 : 2.5, quality: 0.93, backgroundColor: "#ffffff" });
        const pw = deitada ? 297 : 210, ph = deitada ? 210 : 297, r = p.offsetHeight / p.offsetWidth;
        let w = pw, h = pw * r;
        if (h > ph) { h = ph; w = ph / r; }
        pdf.addImage(img, "JPEG", (pw - w) / 2, 0, w, h, undefined, "FAST");
      }
      pdf.setProperties({ title: nomeArquivo(), creator: "TCI Materiais" });
      pdf.save(`${nomeArquivo().replace(/[\\/:*?"<>|]/g, "-")}.pdf`);
      avisar("PDF baixado");
    } catch (e) {
      console.error(e);
      setErro("Não deu para gerar o PDF. Tente de novo ou use o botão Imprimir.");
    } finally {
      document.body.classList.remove("capturando");
      setGerandoPdf(false);
    }
  }

  /** Abre a impressão do navegador com a mesma folha. */
  async function imprimir() {
    await montarFolha();
    const titulo = document.title;
    document.title = nomeArquivo();
    document.body.classList.add("imprimindo");
    const fim = () => { document.body.classList.remove("imprimindo"); document.title = titulo; window.removeEventListener("afterprint", fim); };
    window.addEventListener("afterprint", fim);
    window.print();
  }

  async function salvar() {
    setErro("");
    if (info.nome.trim().length < 2) { setErro("Dê um nome ao projeto (cliente ou evento)."); return; }
    setSalvando(true);
    try {
      const r = await salvarProjeto({ id, versao, ...info, dados: JSON.stringify(d) });
      if (!r.ok) { setErro(r.erro); return; }
      setSalvoComo(JSON.stringify([info, d]));
      setVersao(r.versao);
      avisar("Projeto salvo");
      if (!id) { setId(r.id); marcarTroca(); router.replace(`/projetos/${r.id}`); }
      else router.refresh();
    } catch { setErro("Não foi possível salvar agora. Confira a internet e tente de novo."); }
    finally { setSalvando(false); }
  }

  const campo = (k: keyof Info) => ({ value: info[k], disabled: !podeEditar, onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setInfo((x) => ({ ...x, [k]: e.target.value })) });

  return (
    <div className="space-y-4">
      <section className="cartao">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-[2fr_2fr_1fr]">
          <label className="text-sm"><span className="rotulo">Projeto (cliente / evento)</span><input className="campo w-full" maxLength={120} placeholder="Ex.: Feira de Agosto - Pavilhão 2" {...campo("nome")} /></label>
          <label className="text-sm"><span className="rotulo">Local</span><input className="campo w-full" maxLength={160} {...campo("local")} /></label>
          <label className="text-sm"><span className="rotulo">Data do evento</span><input type="date" className="campo w-full" {...campo("dataEvento")} /></label>
          <label className="text-sm sm:col-span-2 lg:col-span-3"><span className="rotulo">Observação</span><textarea className="campo min-h-[2.65rem] w-full" rows={1} maxLength={2000} {...campo("observacao")} /></label>
        </div>
        {podeEditar && (
          <div className="nao-imprimir mt-3 flex flex-wrap items-center gap-3">
            <button type="button" className="btn btn-amarelo" disabled={salvando || (!sujo && !!id)} onClick={salvar}>{salvando ? "Salvando…" : id ? "Salvar alterações" : "Salvar projeto"}</button>
            <span className="text-xs text-gray-600">{!id ? "Ainda não salvo: só fica guardado depois de salvar." : sujo ? "Há alterações não salvas." : "Tudo salvo na nuvem."}</span>
          </div>
        )}
        {erro && <p role="alert" className="mt-2 rounded border border-red-200 bg-red-50 p-2 text-sm text-red-900">{erro}</p>}
      </section>

      <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[380px_minmax(0,1fr)]">
        {podeEditar && (
          <aside className="cartao nao-imprimir xl:sticky xl:top-[4.5rem] xl:max-h-[calc(100dvh-5.5rem)] xl:overflow-auto">
            <h2 className="mb-1 text-base font-bold text-tci-azul">Montar o galpão</h2>
            <p className="mb-2 text-[13px] text-gray-600">Galpões Q30 de 10 m ou 15 m de largura. A relação e o 3D saem quando você der o OK nas amarrações.</p>
            <Passos d={d} mudar={mudar} />
          </aside>
        )}
        <div className={`grid min-w-0 gap-4 ${podeEditar ? "" : "xl:col-span-2"}`}>
          <div className="nao-imprimir"><Galpao3D S={S} pronto={pronto} cenaRef={cena} /></div>
          {c ? (<>
            <Relacao S={S} c={c} avisar={avisar} imprimir={imprimir} baixarPdf={baixarPdf} gerandoPdf={gerandoPdf} />
            <div className="nao-imprimir"><Caminhoes S={S} c={c} escolher={podeEditar ? (k) => setD((x) => ({ ...x, S: { ...x.S, cam: k } })) : undefined} /></div>
          </>) : !podeEditar && <p className="cartao text-sm text-gray-600">Este projeto ainda está em montagem: a relação aparece quando quem monta der o OK nas amarrações.</p>}
        </div>
      </div>

      {folha && c && <FolhaImpressao info={info} S={S} c={c} fotos={folha.fotos} />}
      <div role="status" aria-live="polite" className={`pointer-events-none fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-xl bg-tci-azul px-4 py-2.5 text-sm text-white shadow-lg transition-opacity motion-reduce:transition-none ${aviso ? "opacity-100" : "opacity-0"}`}>{aviso}</div>
    </div>
  );
}
