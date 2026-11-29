import type { Oportunidade, PainelOportunidades } from '../tipos-api';

/** Presentation selector only: never add price and purchase effects on the same product. */
export function resumirOportunidades(painel: PainelOportunidades) {
  const precos = painel.oportunidades.filter(o => o.tipo !== 'FORNECEDOR_MAIS_BARATO');
  const compras = painel.oportunidades.filter(o => o.tipo === 'FORNECEDOR_MAIS_BARATO');
  const ids = new Set(precos.map(o => o.produtoId));
  const sobreposicao = compras.some(o => ids.has(o.produtoId));
  const somar = (itens: Oportunidade[]) => itens.reduce((centavos, o) => centavos + Math.round((o.impactoLote ?? 0) * 100), 0) / 100;
  const potencialPrecos = somar(precos), potencialCompras = somar(compras);
  return { potencialPrecos, potencialCompras, sobreposicao, potencialTotal: sobreposicao ? null : Math.round((potencialPrecos + potencialCompras) * 100) / 100, quantidade: painel.oportunidades.length };
}

export function ordenarOportunidades(itens: Oportunidade[]) {
  const prioridade = { PREJUIZO: 0, MARGEM_ABAIXO_DA_META: 1, FORNECEDOR_MAIS_BARATO: 2 };
  return [...itens].sort((a,b) => prioridade[a.tipo] - prioridade[b.tipo] || (b.impactoLote ?? b.impactoUnitario) - (a.impactoLote ?? a.impactoUnitario));
}

export const destinoOportunidade = (o: Oportunidade) => o.tipo === 'FORNECEDOR_MAIS_BARATO'
  ? `/plataforma/tributario?aba=creditos&produto=${encodeURIComponent(o.produtoId)}#comparacao`
  : `/plataforma/precificacao?simular=${encodeURIComponent(o.produtoId)}#simulador`;

export function validarArquivosDemo(nomes: string[]) {
  if (!nomes.length) return 'Escolha pelo menos um arquivo XML ou ZIP, ou utilize a nota de exemplo.';
  const invalidos = nomes.filter(nome => !/\.(xml|zip)$/i.test(nome));
  return invalidos.length ? `Formato não aceito: ${invalidos.join(', ')}. Selecione arquivos XML ou ZIP.` : null;
}
