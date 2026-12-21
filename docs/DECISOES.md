# Decisões — TCI Materiais

1. **Origem (18/12/2026).** O sistema nasceu do arquivo `projeto-galpao-tci2.html` (uma página só, que guardava o projeto
   apenas no navegador). Foi refeito no padrão do TCI Presença: Next.js, login, banco PostgreSQL (Neon na nuvem, PGlite no
   computador), visual e ícone TCI, celular e aplicativo instalável. Nome escolhido pelo gestor: **TCI Materiais**.
2. **Contas sem mudança.** As regras foram transcritas para `src/domain/galpao.ts` sem mudar nenhum número. O teste
   `tests/galpao.test.ts` compara 5 cenários com o resultado do arquivo original (valores gerados rodando aquele arquivo).
3. **3D sem mudança.** O desenho foi copiado do arquivo original para `motor3d.ts`; só mudou a ligação com a tela.
   O three.js passou a vir do próprio sistema (pacote 0.128.0), não de site externo.
4. **Correção — meia tesoura do galpão de 10 m (A CONFIRMAR COM O GESTOR).** No arquivo original, o passo "Tesoura e
   ligações" do galpão de 10 m pedia meia tesoura de **10 m**, mas a dica do próprio arquivo diz "meia tesoura de 5 m",
   o padrão já vinha com uma peça de 5 m e o 3D com 10 m ficaria com 20 m de largura. O sistema agora pede **5 m**
   (15 m continua pedindo 7 m). As contas da relação não mudam com isso.
5. **Projetos na nuvem.** Cada projeto guarda as respostas dos passos (JSON) e a relação é recalculada ao abrir. Assim,
   se uma regra for corrigida, os projetos antigos mostram a relação corrigida ao reabrir.
6. **Relação atualiza na hora.** No arquivo original, depois do OK nas amarrações, mudar um passo não atualizava a
   relação até dar OK de novo. Agora a relação e o 3D acompanham as mudanças, desde que todas as somas de peças fechem.
7. **Duas pessoas no mesmo projeto.** Cada gravação aumenta a "versão" do projeto. Quem tenta salvar uma versão velha
   recebe aviso e nada é apagado.
8. **Perfis.** Administrador (tudo, inclusive usuários), Projetos (cria, edita, duplica e arquiva), Consulta (só abre,
   copia e imprime). Projeto arquivado fica só para consulta até ser desarquivado.
9. **Coluna "OK" da relação.** Continua como no original: serve para conferir na hora e não é salva.
10. **Fonte.** O arquivo original usava a fonte Archivo do Google; o sistema usa a mesma fonte dos outros sistemas TCI.
11. **Folha impressa (1.1.0).** Pedido do gestor: imprimir pela própria relação, com o logo da TCI, em páginas separadas.
    Página 1 (em pé): relação, amarrações e observações; só entram as linhas com quantidade (igual ao "Copiar relação").
    Página 2 (deitada): topo, frente e lateral em projeção ortogonal (sem perspectiva) e uma vista 3D, sem lona e sem chão;
    na foto o alumínio sai escuro para aparecer no papel. Página 3 (deitada, só com caminhão escolhido): desenho da carga.
12. **Desenho da carga.** Usa exatamente a regra da estimativa "cabe ou não cabe" (posições de 0,30 m na traseira, torres
    maiores primeiro na posição menos carregada; depois o volume das peças menores). Não é um plano de carga: o texto avisa.
13. **Sem vista 3D na impressão (1.1.1).** Pedido do gestor: a folha de desenho fica só com topo, lateral e frente,
    nas cores do 3D da tela (alumínio e cubos coloridos), com a estrutura um pouco mais escura para aparecer no papel.
    O 3D continua na tela; ele roda no navegador e não usa o banco de dados.
14. **PDF em 2 páginas (1.1.2).** Pedido do gestor: a carga no caminhão não sai no PDF (continua na tela).
    As vistas saem iguais ao 3D da tela (mesmas cores, chão e luz), em resolução dobrada, com a exposição um pouco
    menor para o alumínio aparecer no papel.
15. **PDF gerado no navegador (1.2.0).** Botão "Baixar PDF" monta o arquivo com jsPDF a partir da própria folha
    (imagem de cada página), então sai colorido mesmo que a impressora padrão seja preto e branco. O botão "Imprimir" continua.
    Uma impressora preto e branco imprime o papel em cinza: isso é da impressora, o arquivo continua colorido.
16. **Legendas nas vistas.** Os pontos vêm das mesmas medidas que montam o 3D; tesouras numeradas a partir da frente (T1).
    Na lateral e no topo as ligações apontadas são as do primeiro vão (os outros vãos repetem).
17. **Desenho técnico 2D (1.3.0).** Pedido do gestor, com um desenho de referência: as vistas do PDF deixam de ser
    fotos do 3D e passam a ser desenho técnico em SVG (treliças com diagonais, cotas com traço e número, ex.: "7,50").
    As medidas vêm das mesmas contas do 3D (DesenhoTecnico.tsx: geometria). Cotas de eixo a eixo; o vão aparece como
    7,50 (ligação de 7 m + conexões). O 3D continua só na tela.
18. **Uma vista por folha (1.4.0).** Para ficar legível no papel, o PDF passa a ter 4 páginas: relação + frente,
    lateral e planta, cada uma em folha A4 deitada.
19. **Peças realistas no desenho (1.5.0).** Tubos e chapas em tamanho real (banzo 50 mm, diagonal 25 mm). Sleeve
    0,42 × 0,50 m, grau a 15° até o início da meia tesoura, cumeeira BH 0,60 m, sapata 0,75 m com 2 fincos.
    São medidas de desenho (iguais às do 3D), para orientar a montagem; não substituem o projeto do fabricante.
