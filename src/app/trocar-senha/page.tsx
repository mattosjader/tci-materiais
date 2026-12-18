import { redirect } from "next/navigation";
import { usuarioAtual } from "@/server/auth";
import FormTrocarSenha from "./FormTrocarSenha";

export default async function TrocarSenhaPage() {
  const u = await usuarioAtual();
  if (!u) redirect("/login");
  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <div className="cartao w-full max-w-sm">
        <h1 className="mb-1 text-lg font-semibold">Definir nova senha</h1>
        <p className="mb-4 text-sm text-gray-600">
          {u.trocarSenha ? "Por segurança, troque a senha provisória antes de continuar." : "Altere sua senha."}
        </p>
        <FormTrocarSenha />
      </div>
    </main>
  );
}
