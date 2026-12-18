"use client";
import { useActionState, useState } from "react";
import { redefinirSenha, salvarUsuario, type Estado } from "../acoes";
import { NOME_PERFIL, PERFIS, type Perfil } from "@/domain/permissoes";

function Msg({ e }: { e: Estado }) {
  if (!e) return null;
  return <span className={`text-xs ${e.erro ? "text-red-800" : "text-green-800"}`}>{e.erro ?? e.ok}</span>;
}

function CamposPerfil({ perfil }: { perfil?: string }) {
  return (
    <select name="perfil" defaultValue={perfil ?? "PROJETOS"} className="campo">
      {PERFIS.map((p) => <option key={p} value={p}>{NOME_PERFIL[p]}</option>)}
    </select>
  );
}

export interface UsuarioLinha {
  id: number; nome: string; email: string; perfil: string; ativo: boolean;
  ultimoLogin: string; bloqueado: boolean; trocarSenha: boolean;
}

export function LinhaUsuario({ usuario: x, eu }: { usuario: UsuarioLinha; eu: boolean }) {
  const [editando, setEditando] = useState(false);
  const [est, salvar, p1] = useActionState(salvarUsuario, null);
  const [estS, redefinir, p2] = useActionState(redefinirSenha, null);
  if (!editando) {
    return (
      <tr className={x.ativo ? "" : "text-gray-400"}>
        <td className="principal">{x.nome}{eu && " (você)"}</td><td data-rotulo="Usuário">{x.email}</td><td data-rotulo="Perfil">{NOME_PERFIL[x.perfil as Perfil] ?? x.perfil}</td>
        <td data-rotulo="Ativo">{x.ativo ? "Sim" : "Não"}{x.bloqueado && " · bloqueado"}{x.trocarSenha && " · troca de senha pendente"}</td>
        <td className="text-xs" data-rotulo="Último login">{x.ultimoLogin}</td>
        <td><button className="btn" onClick={() => setEditando(true)}>Editar</button></td>
      </tr>
    );
  }
  return (
    <tr>
      <td colSpan={6}>
        <form action={salvar} className="flex flex-wrap items-center gap-2">
          <input type="hidden" name="id" value={x.id} />
          <input name="nome" defaultValue={x.nome} className="campo" required />
          <input name="email" defaultValue={x.email} className="campo" required />
          <CamposPerfil perfil={x.perfil} />
          <label className="text-sm"><input type="checkbox" name="ativo" defaultChecked={x.ativo} /> Ativo</label>
          <button className="btn btn-primario" disabled={p1}>Salvar</button>
          <button type="button" className="btn" onClick={() => setEditando(false)}>Fechar</button>
          <Msg e={est} />
        </form>
        <form action={redefinir} className="mt-2 flex flex-wrap items-center gap-2">
          <input type="hidden" name="id" value={x.id} />
          <input name="senha" type="password" minLength={10} placeholder="Nova senha provisória (mín. 10)" className="campo" required autoComplete="new-password" />
          <button className="btn" disabled={p2}>Redefinir senha</button>
          <Msg e={estS} />
        </form>
      </td>
    </tr>
  );
}

export function FormNovoUsuario() {
  const [est, salvar, pend] = useActionState(salvarUsuario, null);
  return (
    <form action={salvar} className="cartao flex flex-wrap items-end gap-2">
      <div className="w-full font-semibold">Novo usuário</div>
      <input name="nome" placeholder="Nome" className="campo" required />
      <input name="email" autoCapitalize="none" placeholder="Usuário ou e-mail" className="campo" required />
      <CamposPerfil />
      <input name="senha" type="password" minLength={10} placeholder="Senha provisória (mín. 10)" className="campo" required autoComplete="new-password" />
      <input type="hidden" name="ativo" value="on" />
      <button className="btn btn-primario" disabled={pend}>Criar</button>
      <Msg e={est} />
    </form>
  );
}
