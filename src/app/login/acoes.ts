"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { autenticar, encerrarSessao, MSG_LOGIN_INVALIDO } from "@/server/auth";

const esquema = z.object({
  email: z.string().trim().min(2).max(200),
  senha: z.string().min(1).max(200),
});

export async function acaoLogin(_prev: string | null, form: FormData): Promise<string | null> {
  const p = esquema.safeParse({ email: form.get("email"), senha: form.get("senha") });
  if (!p.success) return MSG_LOGIN_INVALIDO;
  const erro = await autenticar(p.data.email, p.data.senha);
  if (erro) return erro;
  redirect("/");
}

export async function acaoLogout() {
  await encerrarSessao();
  redirect("/login");
}
