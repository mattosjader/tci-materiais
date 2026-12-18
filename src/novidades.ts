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
