import Link from "next/link";
import { exigirUsuario } from "@/server/auth";
import { prisma } from "@/server/db";
type Busca = Record<string, string | string[] | undefined>;
const texto = (sp: Busca, k: string) => { const v = sp[k]; return (Array.isArray(v) ? v[0] : v) ?? ""; };
import { ehDataISO } from "@/domain/datas";
import { Titulo } from "@/components/ui";

const POR_PAGINA = 100;

function resumoJson(s: string | null): string {
  if (!s) return "";
  return s.length > 160 ? s.slice(0, 160) + "…" : s;
}

export default async function Auditoria({ searchParams }: { searchParams: Promise<Busca> }) {
  await exigirUsuario("admin");
  const sp = await searchParams;
  const usuarioId = Number(texto(sp, "usuario")) || undefined;
  const entidade = texto(sp, "entidade");
  const de = texto(sp, "de");
  const ate = texto(sp, "ate");
  const pagina = Math.max(1, Number(texto(sp, "pagina")) || 1);
  const where = {
    ...(usuarioId ? { usuarioId } : {}),
    ...(entidade ? { entidade } : {}),
    ...(ehDataISO(de) || ehDataISO(ate)
      ? { em: { ...(ehDataISO(de) ? { gte: new Date(de + "T00:00:00-03:00") } : {}), ...(ehDataISO(ate) ? { lte: new Date(ate + "T23:59:59-03:00") } : {}) } }
      : {}),
  };
  const [logs, total, usuarios, entidades] = await Promise.all([
    prisma.logAuditoria.findMany({ where, include: { usuario: true }, orderBy: { em: "desc" }, take: POR_PAGINA, skip: (pagina - 1) * POR_PAGINA }),
    prisma.logAuditoria.count({ where }),
    prisma.usuario.findMany({ orderBy: { nome: "asc" } }),
    prisma.logAuditoria.findMany({ distinct: ["entidade"], select: { entidade: true }, orderBy: { entidade: "asc" } }),
  ]);
  const qs = (p: number) => new URLSearchParams({ ...(Object.fromEntries(Object.entries(sp).filter(([, v]) => typeof v === "string")) as Record<string, string>), pagina: String(p) }).toString();

  return (
    <div>
      <Titulo sub={`${total} registro(s)`}>Histórico de alterações</Titulo>
      <form action="/admin/auditoria" className="filtros mb-3 flex flex-wrap items-end gap-2">
        <label className="text-sm"><span className="rotulo block">Usuário</span>
          <select name="usuario" defaultValue={usuarioId ?? ""} className="campo"><option value="">Todos</option>{usuarios.map((u) => <option key={u.id} value={u.id}>{u.nome}</option>)}</select>
        </label>
        <label className="text-sm"><span className="rotulo block">Entidade</span>
          <select name="entidade" defaultValue={entidade} className="campo"><option value="">Todas</option>{entidades.map((e) => <option key={e.entidade}>{e.entidade}</option>)}</select>
        </label>
        <label className="text-sm"><span className="rotulo block">De</span><input type="date" name="de" defaultValue={de} className="campo" /></label>
        <label className="text-sm"><span className="rotulo block">Até</span><input type="date" name="ate" defaultValue={ate} className="campo" /></label>
        <button className="btn btn-primario">Filtrar</button>
      </form>
      <div className="cartao overflow-x-auto p-0">
        <table className="tabela tabela-cartoes">
          <thead><tr><th>Quando</th><th>Usuário</th><th>Ação</th><th>Entidade</th><th>Registro</th><th>Antes</th><th>Depois</th><th>Motivo</th></tr></thead>
          <tbody>
            {logs.map((l) => (
              <tr key={l.id} className="align-top">
                <td className="whitespace-nowrap text-xs">{l.em.toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" })}</td>
                <td className="text-xs" data-rotulo="Por">{l.usuario?.nome ?? "—"}</td>
                <td className="principal text-xs font-semibold">{l.acao}</td>
                <td className="text-xs">{l.entidade}</td>
                <td className="text-xs" data-rotulo="Registro">{l.entidadeId}</td>
                <td className="max-w-56 break-all font-mono text-[10px]" data-rotulo="Antes" title={l.antes ?? ""}>{resumoJson(l.antes)}</td>
                <td className="max-w-56 break-all font-mono text-[10px]" data-rotulo="Depois" title={l.depois ?? ""}>{resumoJson(l.depois)}</td>
                <td className="text-xs" data-rotulo="Motivo">{l.motivo}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-2 flex gap-2">
        {pagina > 1 && <Link className="btn" href={`?${qs(pagina - 1)}`}>← Anteriores</Link>}
        {pagina * POR_PAGINA < total && <Link className="btn" href={`?${qs(pagina + 1)}`}>Próximos →</Link>}
      </div>
    </div>
  );
}
