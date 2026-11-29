export type Modulo = {
  chave: string;
  titulo: string;
  href: string;
  fase: number;
  /** Já funcional; os demais mostram a tela "em construção". */
  disponivel: boolean;
  resumo: string;
};

// Ordem da navegação e da visão geral. A fase indica quando o módulo fica funcional (docs/plataforma.md).
export const MODULOS: Modulo[] = [
  { chave: 'notas', titulo: 'Notas de compra', href: '/plataforma/notas', fase: 1, disponivel: true, resumo: 'Envie os XMLs das NF-e de compra para calcular o custo completo de cada produto.' },
  { chave: 'produtos', titulo: 'Produtos', href: '/plataforma/produtos', fase: 1, disponivel: true, resumo: 'Catálogo criado a partir das notas, com custo, preço de venda e margem bruta.' },
  { chave: 'fornecedores', titulo: 'Fornecedores', href: '/plataforma/fornecedores', fase: 1, disponivel: true, resumo: 'Quem fornece para a loja e quanto você compra de cada um.' },
  { chave: 'precificacao', titulo: 'Precificação', href: '/plataforma/precificacao', fase: 2, disponivel: true, resumo: 'Despesas, margem desejada, preço sugerido e simulação de preços e descontos.' },
  { chave: 'tributario', titulo: 'Tributário', href: '/plataforma/tributario', fase: 3, disponivel: true, resumo: 'Consulta tributária de 2027 (Simples tradicional ou híbrido), créditos das compras e comparação de fornecedores.' },
  { chave: 'oportunidades', titulo: 'Oportunidades', href: '/plataforma/oportunidades', fase: 4, disponivel: true, resumo: 'Onde a loja deixa dinheiro na mesa: margem abaixo da meta, prejuízo e compra mais barata.' },
];

export function moduloPorChave(chave: string): Modulo {
  const modulo = MODULOS.find((item) => item.chave === chave);
  if (!modulo) throw new Error(`Módulo desconhecido: ${chave}`);
  return modulo;
}
