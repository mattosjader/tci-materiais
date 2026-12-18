# TCI Materiais

Projeto de galpão Q30 (10 m ou 15 m de largura) e relação de materiais, no padrão dos sistemas TCI
(mesmo visual, login e forma de publicar do TCI Operações e do TCI Presença).

- **Passos**: largura → comprimento e lonas → tesoura e ligações → coluna → fechamentos e testeira → amarrações → caminhão.
- **Resultado**: relação de materiais, amarrações, observações, desenho 3D e estimativa "cabe ou não cabe" nos caminhões.
- **Projetos salvos na nuvem**: a equipe toda vê, reabre, duplica e arquiva. Se duas pessoas salvam o mesmo projeto,
  a segunda recebe aviso em vez de apagar o que a primeira fez.
- **Perfis**: Administrador (tudo), Projetos (cria e edita), Consulta (só vê, copia e imprime).

## Onde está cada coisa

| Arquivo | O que tem |
| --- | --- |
| `src/domain/galpao.ts` | Todas as regras e contas (relação, amarrações, caminhões). Sem banco e sem tela. |
| `tests/galpao.test.ts` + `tests/galpao.referencia.json` | Confere que as contas dão o mesmo resultado do arquivo original `projeto-galpao-tci2.html`. |
| `src/components/galpao/motor3d.ts` | Desenho 3D (three.js 0.128), copiado do arquivo original. |
| `src/components/galpao/*.tsx` | Telas: passos, 3D, relação e caminhões. |
| `src/app/(app)/projetos/acoes.ts` | Salvar, duplicar e arquivar projetos. |
| `prisma/sql/*.sql` | Tabelas do banco, criadas sozinhas quando o sistema sobe. |
| `docs/DECISOES.md` | Decisões tomadas e o que ainda falta confirmar. |

## Rodar no computador

```
npm install
set TCI_ADMIN_SENHA=UmaSenhaProvisoria1
npm run dev            (abre em http://localhost:3400)
npm test               (contas do galpão)
```

O banco local fica na pasta `dados` (PGlite, sem instalar nada). Na nuvem usa o Neon (`DATABASE_URL`).

## Publicar

Igual aos outros sistemas: o Render publica sozinho cada envio para o ramo `main` do GitHub (`render.yaml`).
Antes de enviar: `npm run typecheck`, `npm run lint` e `npm test`. Ao mudar a versão, suba o `version`
do `package.json` e acrescente o item no topo de `src/novidades.ts`.
