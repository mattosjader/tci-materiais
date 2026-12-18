"use client";
import { useActionState } from "react";
import { acaoTrocarSenha } from "./acoes";

export default function FormTrocarSenha() {
  const [erro, enviar, pendente] = useActionState(acaoTrocarSenha, null);
  return (
    <form action={enviar} className="space-y-3">
      <label className="block">
        <span className="rotulo">Senha atual</span>
        <input name="atual" type="password" required autoComplete="current-password" className="campo mt-1 w-full" />
      </label>
      <label className="block">
        <span className="rotulo">Nova senha (mín. 10 caracteres, letras e números)</span>
        <input name="nova" type="password" required minLength={10} autoComplete="new-password" className="campo mt-1 w-full" />
      </label>
      <label className="block">
        <span className="rotulo">Confirme a nova senha</span>
        <input name="confirma" type="password" required autoComplete="new-password" className="campo mt-1 w-full" />
      </label>
      {erro && <p role="alert" className="rounded bg-red-50 p-2 text-sm text-red-800">{erro}</p>}
      <button className="btn btn-primario w-full justify-center" disabled={pendente}>
        Salvar nova senha
      </button>
    </form>
  );
}
