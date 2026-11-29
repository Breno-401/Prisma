// Leva os dados da loja fictícia para o formato da Consulta tributária (src/tributacao).

import type { DadosLoja } from '@/tributacao/simulador';
import type { NotaCompra, ProdutoLoja } from '@/tributacao/notas';
import { custoItem, type EstadoDemo } from './motor.ts';

export function dadosLojaParaConsulta(estado: EstadoDemo): DadosLoja {
  const produtos = new Map(estado.produtos.map((p) => [p.id, p]));
  const notas: NotaCompra[] = estado.notas.map((nota) => {
    const f = estado.fornecedores.find((x) => x.id === nota.fornecedorId);
    return {
      id: nota.id,
      emitidaEm: nota.emitidaEm,
      aliquotaCreditoCbsSimples: nota.aliquotaCreditoCbsSimples,
      fornecedor: { id: nota.fornecedorId, nome: f?.nomeFantasia ?? 'Fornecedor não identificado', simples: f?.crt === 1 },
      itens: nota.itens.map((item) => {
        const p = produtos.get(item.produtoId);
        return { produtoId: item.produtoId, descricao: p?.descricao ?? item.codigoFornecedor, ncm: p?.ncm ?? '', quantidade: item.quantidade, valorTotal: custoItem(item).custoTotal };
      }),
    };
  });
  const lojaProdutos: ProdutoLoja[] = estado.produtos.map((p) => ({
    id: p.id, descricao: p.descricao, ncm: p.ncm, precoVenda: p.id in estado.precos ? estado.precos[p.id] : p.precoVenda,
  }));
  return {
    nome: estado.loja.nome,
    optanteSimples: estado.loja.regime === 'SIMPLES_NACIONAL',
    faturamentoMensal: estado.parametros.faturamentoMensal ?? undefined,
    notas,
    notasVenda: estado.notasVenda,
    produtos: lojaProdutos,
  };
}
