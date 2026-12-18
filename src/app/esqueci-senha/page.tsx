import Link from "next/link";

export default function EsqueciSenha() {
  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <div className="cartao max-w-sm text-sm">
        <h1 className="mb-2 text-lg font-semibold">Esqueci a senha</h1>
        <p>
          Procure o administrador (Gerente de Operações): ele redefine em
          <strong> Configurações → Usuários</strong> e entrega uma senha provisória.
        </p>
        <p className="mt-2">Depois de 5 senhas erradas, o acesso fica travado por 15 minutos.
        </p>
        <Link href="/login" className="btn mt-4">
          Voltar ao login
        </Link>
      </div>
    </main>
  );
}
