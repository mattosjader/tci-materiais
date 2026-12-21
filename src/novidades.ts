// Histórico de versões exibido em "Novidades". A versão atual vem do package.json.
// Ao publicar uma versão nova: suba o "version" do package.json e acrescente o item no TOPO desta lista.
export interface Versao {
  versao: string;
  data: string; // AAAA-MM-DD
  titulo: string;
  itens: string[];
}

export const NOVIDADES: Versao[] = [
  {
    versao: "1.5.0",
    data: "2026-12-21",
    titulo: "Peças desenhadas como são de verdade",
    itens: [
      "Treliça Q30 com os tubos (banzos de 50 mm), diagonais e chapas de conexão nas pontas; a emenda entre as peças aparece.",
      "Sleeve com travamento em X na cabeça da coluna e o grau inclinado que recebe a meia tesoura.",
      "Cumeeira BH no formato das duas águas, sapata com os fincos cravados e chão hachurado.",
    ],
  },
  {
    versao: "1.4.0",
    data: "2026-12-21",
    titulo: "Desenho de montagem em folha inteira",
    itens: [
      "Cada vista (frente, lateral e planta) agora ocupa uma folha inteira, para ler com folga.",
      "Nomes das peças também na lateral e na planta: ligação do beiral, ligação lateral, ligação da cumeeira, tesoura, coluna e sapata.",
      "Na planta entram as medidas das peças de cada ligação (ex.: 5,0 e 2,0).",
    ],
  },
  {
    versao: "1.3.0",
    data: "2026-12-21",
    titulo: "Desenho técnico de montagem",
    itens: [
      "A página do desenho virou um desenho técnico, no estilo dos projetos de montagem: treliças Q30 com as diagonais, em escala.",
      "Planta (vista de cima), frente e lateral com cotas em metros: vãos, eixo a eixo, comprimento total, peças das ligações e da meia tesoura, altura da coluna e da cumeeira.",
      "Tesouras numeradas a partir da frente e nomes das peças na vista de frente.",
    ],
  },
  {
    versao: "1.2.0",
    data: "2026-12-21",
    titulo: "PDF colorido e desenho com legendas",
    itens: [
      "Novo botão “Baixar PDF”: o arquivo é gerado no próprio sistema e sai sempre colorido, sem depender da impressora.",
      "As vistas de cima, frente e lateral agora têm o nome e o tamanho de cada peça apontados (coluna, sapata, sleeve, pau de carga, meia tesoura, cumeeira, ligações).",
      "Tesouras numeradas a partir da frente (T1, T2...) e medidas em vermelho: vãos, comprimento total, eixo das colunas, altura da coluna e da cumeeira.",
      "Legenda “Como ler” no rodapé da página do desenho.",
    ],
  },
  {
    versao: "1.1.2",
    data: "2026-12-18",
    titulo: "PDF em 2 páginas e vistas iguais ao 3D",
    itens: [
      "O PDF agora tem 2 páginas: relação e desenho de montagem. A carga no caminhão fica só na tela.",
      "As vistas de cima, lateral e frente saem iguais ao 3D da tela (cores, chão e luz), em alta resolução.",
    ],
  },
  {
    versao: "1.1.1",
    data: "2026-12-18",
    titulo: "Desenho de montagem mais limpo",
    itens: [
      "A folha de desenho agora traz só as vistas que ajudam na montagem: de cima, lateral e frente (a vista 3D saiu da impressão).",
      "Os desenhos saem nas mesmas cores do 3D da tela, com os cubos coloridos nas emendas.",
    ],
  },
  {
    versao: "1.1.0",
    data: "2026-12-18",
    titulo: "Impressão para os montadores e carga no caminhão",
    itens: [
      "Botão “Imprimir / PDF” na relação: sai uma folha com o logo da TCI, pronta para imprimir ou salvar em PDF.",
      "Página 1: relação de materiais (com quadrinho de OK para conferir), amarrações e observações gerais.",
      "Página 2: desenho de montagem sem lona, com vista de cima, frente, lateral e 3D, e as medidas principais.",
      "Página 3 (quando um caminhão é escolhido): desenho de como a carga fica dentro do caminhão. O mesmo desenho aparece na tela dos caminhões.",
    ],
  },
  {
    versao: "1.0.0",
    data: "2026-12-18",
    titulo: "Primeira versão do TCI Materiais",
    itens: [
      "O projeto de galpão Q30 (antes um arquivo solto) agora é um sistema com login, no padrão do TCI Operações e do TCI Presença.",
      "Projetos salvos na nuvem: a equipe toda vê, reabre e continua de qualquer computador ou celular.",
      "Os mesmos 7 passos, a mesma relação de materiais, as amarrações, o 3D e a estimativa dos caminhões.",
      "Lista de projetos com busca, duplicar e arquivar. Perfis Administrador, Projetos e Consulta.",
    ],
  },
];
