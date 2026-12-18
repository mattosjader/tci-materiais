import Link from "next/link";
import { redirect } from "next/navigation";
import { usuarioAtual } from "@/server/auth";
import FormLogin from "./FormLogin";
import Logo from "@/components/Logo";

export default async function LoginPage() {
  const u = await usuarioAtual();
  if (u) redirect("/");
  return (
    <main className="flex min-h-screen items-center justify-center barra-tci p-4">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex flex-col items-center gap-3 text-center">
          <Logo claro slogan />
        </div>
        <div className="cartao p-6 text-slate-700">
          <h1 className="mb-3 text-lg font-bold text-tci-azul">Entrar no TCI Materiais</h1>
          <FormLogin />
          <div className="mt-4 text-center text-sm">
            <Link href="/esqueci-senha" className="text-tci-azul underline">
              Esqueci a senha
            </Link>
          </div>
        </div>
        <p className="mt-6 text-center text-xs text-white/80">
          Acesso restrito à equipe TCI.
        </p>
      </div>
    </main>
  );
}
