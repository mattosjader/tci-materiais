import Link from "next/link";

export default function SemPermissao() {
  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <div className="cartao max-w-sm text-center">
        <h1 className="mb-2 text-lg font-semibold">Acesso negado</h1>
        <p className="text-sm">Seu perfil não tem permissão para acessar esta página.</p>
        <Link href="/" className="btn mt-4">
          Voltar ao início
        </Link>
      </div>
    </main>
  );
}
