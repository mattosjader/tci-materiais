import Link from "next/link";
import { exigirUsuario } from "@/server/auth";
import { Titulo } from "@/components/ui";

const SECOES = [
  { href: "/admin/usuarios", titulo: "Usuários e acessos", desc: "Criar usuários, definir perfil, ativar/desativar, redefinir senha." },
  { href: "/admin/auditoria", titulo: "Log de auditoria", desc: "Quem alterou o quê, quando e por quê." },
  { href: "/trocar-senha", titulo: "Minha senha", desc: "Alterar a sua senha." },
];

export default async function Admin() {
  await exigirUsuario("admin");
  return (
    <div>
      <Titulo>Configurações</Titulo>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {SECOES.map((s) => (
          <Link key={s.href} href={s.href} className="cartao hover:border-[#1E3259]">
            <div className="font-semibold">{s.titulo}</div>
            <div className="text-sm text-gray-600">{s.desc}</div>
          </Link>
        ))}
      </div>
    </div>
  );
}
