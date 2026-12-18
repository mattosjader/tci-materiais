"use client";
import { useActionState, useEffect } from "react";
import { esquecerTelas } from "@/domain/navegacao";
import { acaoLogin } from "./acoes";

export default function FormLogin() {
  const [erro, enviar, pendente] = useActionState(acaoLogin, null);
  // Quem entra agora não herda o "Voltar" nem os filtros de quem usou este computador antes
  useEffect(() => esquecerTelas(), []);
  return (
    <form action={enviar} className="space-y-4">
      <label className="block">
        <span className="rotulo">Usuário ou e-mail</span>
        <input name="email" type="text" required autoFocus autoCapitalize="none" autoComplete="username" className="campo mt-1 w-full" />
      </label>
      <label className="block">
        <span className="rotulo">Senha</span>
        <input name="senha" type="password" required autoComplete="current-password" className="campo mt-1 w-full" />
      </label>
      {erro && (
        <p role="alert" className="rounded bg-red-50 p-2 text-sm text-red-800">
          {erro}
        </p>
      )}
      <button type="submit" className="btn btn-primario w-full justify-center" disabled={pendente}>
        {pendente ? "Entrando…" : "Entrar"}
      </button>
    </form>
  );
}
